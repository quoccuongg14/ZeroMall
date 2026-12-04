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
            this.logger.warn(`Redis retry limit reached (${times}). Bỏ qua đệm tạm thời.`);
            return null; // Stop retrying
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

  /**
   * Lấy dữ liệu từ Cache (tự parse JSON)
   */
  async get<T>(key: string): Promise<T | null> {
    if (!this.isHealthy() || !this.client) return null;
    try {
      const data = await this.client.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (e: any) {
      this.logger.warn(`Lỗi đọc cache key "${key}": ${e.message}`);
      return null;
    }
  }

  /**
   * Ghi dữ liệu vào Cache (tự stringify JSON) kèm thời gian sống (TTL tính bằng giây)
   */
  async set(key: string, value: any, ttlSeconds: number = 300): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      const stringified = JSON.stringify(value);
      if (ttlSeconds > 0) {
        await this.client.setex(key, ttlSeconds, stringified);
      } else {
        await this.client.set(key, stringified);
      }
    } catch (e: any) {
      this.logger.warn(`Lỗi ghi cache key "${key}": ${e.message}`);
    }
  }

  /**
   * Xóa 1 cache key
   */
  async del(key: string): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      await this.client.del(key);
    } catch (e: any) {
      this.logger.warn(`Lỗi xóa cache key "${key}": ${e.message}`);
    }
  }

  /**
   * Xóa nhiều cache keys theo mẫu (sử dụng SCAN non-blocking chuẩn Shopee)
   * Ví dụ: delByPattern('products:*')
   */
  async delByPattern(pattern: string): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await this.client.del(...keys);
        }
      } while (cursor !== '0');
    } catch (e: any) {
      this.logger.warn(`Lỗi xóa cache theo pattern "${pattern}": ${e.message}`);
    }
  }

  /**
   * Đồng bộ tồn kho hiện tại của sản phẩm lên Redis (key stock:avail:<id>)
   */
  async syncStock(productId: string, stock: number, ttlSeconds: number = 600): Promise<void> {
    if (!this.isHealthy() || !this.client) return;
    try {
      const safeStock = Math.max(0, Math.floor(Number(stock) || 0));
      await this.client.setex(`stock:avail:${productId}`, ttlSeconds, String(safeStock));
    } catch (e: any) {
      this.logger.warn(`Lỗi syncStock "${productId}": ${e.message}`);
    }
  }

  /**
   * Giữ chỗ tồn kho nguyên tử bằng Lua script (<1ms trên RAM)
   * Trả về 'OK' | 'INSUFFICIENT' | 'MISS' (fail-open về DB nếu Redis miss hoặc lỗi)
   */
  async reserveStock(productId: string, quantity: number): Promise<'OK' | 'INSUFFICIENT' | 'MISS'> {
    if (!this.isHealthy() || !this.client || quantity <= 0) return 'MISS';
    try {
      const luaScript = `
        local cur = redis.call('GET', KEYS[1])
        if not cur then return -1 end
        local n = tonumber(cur)
        local req = tonumber(ARGV[1])
        if n < req then return 0 end
        redis.call('DECRBY', KEYS[1], req)
        return 1
      `;
      const res = await this.client.eval(luaScript, 1, `stock:avail:${productId}`, String(Math.floor(quantity)));
      const code = Number(res);
      if (code === 1) return 'OK';
      if (code === 0) return 'INSUFFICIENT';
      return 'MISS';
    } catch (e: any) {
      this.logger.warn(`Lỗi reserveStock "${productId}": ${e.message}`);
      return 'MISS';
    }
  }

  /**
   * Hoàn trả tồn kho trên Redis bằng Lua script (chỉ cộng nếu key đang tồn tại)
   */
  async releaseStock(productId: string, quantity: number): Promise<void> {
    if (!this.isHealthy() || !this.client || quantity <= 0) return;
    try {
      const luaScript = `
        if redis.call('EXISTS', KEYS[1]) == 1 then
          redis.call('INCRBY', KEYS[1], tonumber(ARGV[1]))
        end
        return 1
      `;
      await this.client.eval(luaScript, 1, `stock:avail:${productId}`, String(Math.floor(quantity)));
    } catch (e: any) {
      this.logger.warn(`Lỗi releaseStock "${productId}": ${e.message}`);
    }
  }
}
