import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private isConnected = false;

  onModuleInit() {
    const host = process.env.REDIS_HOST || 'redis';
    const port = parseInt(process.env.REDIS_PORT || '6379', 10);

    try {
      this.client = new Redis({
        host,
        port,
        maxRetriesPerRequest: 2,
        connectTimeout: 5000,
        retryStrategy: (times) => {
          if (times > 5) {
            this.logger.warn(`Redis retry limit reached (${times}). Tạm dùng PostgreSQL trực tiếp.`);
            return null;
          }
          return Math.min(times * 1000, 3000);
        },
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        this.logger.log(`⚡ Kết nối Redis thành công tại ${host}:${port}`);
      });

      this.client.on('error', (err) => {
        this.isConnected = false;
        this.logger.warn(`Redis warning: ${err.message}`);
      });

      this.client.on('close', () => {
        this.isConnected = false;
      });
    } catch (e: any) {
      this.logger.warn(`Không thể khởi tạo Redis client: ${e.message}`);
    }
  }

  onModuleDestroy() {
    if (this.client) {
      this.client.disconnect();
    }
  }

  isHealthy(): boolean {
    return this.isConnected && this.client !== null;
  }

  async syncVoucher(
    voucher: {
      id: string;
      usageLimit: number;
      usedCount: number;
      budgetLimit?: number | null;
      budgetUsed?: number;
      monthlyUserLimit?: number | null;
    },
    ttlSeconds: number = 600,
  ): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      const key = `voucher:state:${voucher.id}`;
      const remainingUses = Math.max(0, Math.floor(Number(voucher.usageLimit || 0) - Number(voucher.usedCount || 0)));
      const hasBudget = voucher.budgetLimit !== null && voucher.budgetLimit !== undefined && Number(voucher.budgetLimit) > 0;
      const remainingBudget = hasBudget
        ? Math.max(0, Math.round(Number(voucher.budgetLimit) - Number(voucher.budgetUsed || 0)))
        : 0;
      const monthlyLimit =
        voucher.monthlyUserLimit !== null && voucher.monthlyUserLimit !== undefined && Number(voucher.monthlyUserLimit) > 0
          ? Math.floor(Number(voucher.monthlyUserLimit))
          : 0;

      await this.client
        .multi()
        .hset(key, {
          remainingUses: String(remainingUses),
          hasBudget: hasBudget ? '1' : '0',
          remainingBudget: String(remainingBudget),
          monthlyUserLimit: String(monthlyLimit),
        })
        .expire(key, ttlSeconds)
        .exec();
    } catch (e: any) {
      this.logger.warn(`Lỗi syncVoucher "${voucher.id}": ${e.message}`);
    }
  }

  async invalidateVoucher(voucherId: string): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      await this.client.del(
        `voucher:state:${voucherId}`,
        `voucher:used_users:${voucherId}`,
        `voucher:claimed:${voucherId}`,
      );
    } catch (e: any) {
      this.logger.warn(`Lỗi invalidateVoucher "${voucherId}": ${e.message}`);
    }
  }

  async reserveVoucher(
    voucherId: string,
    amountToSpend: number,
    userId?: string,
  ): Promise<'OK' | 'EXHAUSTED_USES' | 'EXHAUSTED_BUDGET' | 'ALREADY_USED' | 'MISS'> {
    if (!this.isHealthy() || !this.client) return 'MISS';
    try {
      const luaScript = `
        if redis.call('EXISTS', KEYS[1]) == 0 then
          return -1
        end
        local uid = ARGV[2]
        local monthlyLimit = tonumber(redis.call('HGET', KEYS[1], 'monthlyUserLimit') or '0')
        if monthlyLimit == 0 and uid ~= '' and redis.call('SISMEMBER', KEYS[2], uid) == 1 then
          return -4
        end
        local remUses = tonumber(redis.call('HGET', KEYS[1], 'remainingUses') or '0')
        if remUses <= 0 then
          return -2
        end
        local hasBudget = redis.call('HGET', KEYS[1], 'hasBudget')
        local reqAmt = tonumber(ARGV[1])
        if hasBudget == '1' then
          local remBudget = tonumber(redis.call('HGET', KEYS[1], 'remainingBudget') or '0')
          if remBudget <= 0 or (reqAmt > 0 and remBudget < reqAmt) then
            return -3
          end
          redis.call('HINCRBY', KEYS[1], 'remainingBudget', -reqAmt)
        end
        redis.call('HINCRBY', KEYS[1], 'remainingUses', -1)
        if monthlyLimit == 0 and uid ~= '' then
          redis.call('SADD', KEYS[2], uid)
          redis.call('EXPIRE', KEYS[2], 600)
        end
        return 1
      `;
      const res = await this.client.eval(
        luaScript,
        2,
        `voucher:state:${voucherId}`,
        `voucher:used_users:${voucherId}`,
        String(Math.max(0, Math.round(Number(amountToSpend) || 0))),
        userId ? String(userId) : '',
      );
      const code = Number(res);
      if (code === 1) return 'OK';
      if (code === -2) return 'EXHAUSTED_USES';
      if (code === -3) return 'EXHAUSTED_BUDGET';
      if (code === -4) return 'ALREADY_USED';
      return 'MISS';
    } catch (e: any) {
      this.logger.warn(`Lỗi reserveVoucher "${voucherId}": ${e.message}`);
      return 'MISS';
    }
  }

  async releaseVoucher(voucherId: string, amountToRefund: number, userId?: string): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      const luaScript = `
        if redis.call('EXISTS', KEYS[1]) == 1 then
          redis.call('HINCRBY', KEYS[1], 'remainingUses', 1)
          if redis.call('HGET', KEYS[1], 'hasBudget') == '1' then
            local refundAmt = tonumber(ARGV[1])
            if refundAmt > 0 then
              redis.call('HINCRBY', KEYS[1], 'remainingBudget', refundAmt)
            end
          end
        end
        local uid = ARGV[2]
        if uid ~= '' then
          redis.call('SREM', KEYS[2], uid)
        end
        return 1
      `;
      await this.client.eval(
        luaScript,
        2,
        `voucher:state:${voucherId}`,
        `voucher:used_users:${voucherId}`,
        String(Math.max(0, Math.round(Number(amountToRefund) || 0))),
        userId ? String(userId) : '',
      );
    } catch (e: any) {
      this.logger.warn(`Lỗi releaseVoucher "${voucherId}": ${e.message}`);
    }
  }

  async isUserClaimed(voucherId: string, userId: string): Promise<boolean> {
    if (!this.isHealthy() || !this.client || !userId) return false;
    try {
      const res = await this.client.sismember(`voucher:claimed:${voucherId}`, userId);
      return res === 1;
    } catch {
      return false;
    }
  }

  async markUserClaimed(voucherId: string, userId: string, ttlSeconds: number = 600): Promise<void> {
    if (!this.isHealthy() || !this.client || !userId) return;
    try {
      const key = `voucher:claimed:${voucherId}`;
      await this.client.multi().sadd(key, userId).expire(key, ttlSeconds).exec();
    } catch (e: any) {
      this.logger.warn(`Lỗi markUserClaimed "${voucherId}": ${e.message}`);
    }
  }
}
