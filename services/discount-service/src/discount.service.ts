import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RedisService } from './redis/redis.service';
import { CreateVoucherDto } from './discount.dto';

@Injectable()
export class DiscountService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async createVoucher(shopId: string, dto: CreateVoucherDto) {
    const code = dto.code.toUpperCase().trim();

    // Validations
    if (!dto.name.trim()) {
      throw new BadRequestException('Tên chương trình không được để trống!');
    }
    if (!code || code.length < 3 || code.length > 20 || !/^[A-Z0-9_-]+$/.test(code)) {
      throw new BadRequestException('Mã giảm giá phải từ 3-20 ký tự viết hoa, số (hoặc _ / -)!');
    }
    if (dto.value <= 0) {
      throw new BadRequestException('Mức giảm giá phải lớn hơn 0!');
    }
    if (dto.type === 'percentage' && dto.value > 100) {
      throw new BadRequestException('Phần trăm giảm giá không được lớn hơn 100%!');
    }
    if (dto.minSpend < 0) {
      throw new BadRequestException('Giá trị đơn tối thiểu không được âm!');
    }
    if (dto.usageLimit <= 0) {
      throw new BadRequestException('Lượt sử dụng tối đa phải lớn hơn 0!');
    }
    if (dto.budgetLimit !== undefined && dto.budgetLimit !== null && Number(dto.budgetLimit) <= 0) {
      throw new BadRequestException('Ngân sách tối đa (VNĐ) phải lớn hơn 0!');
    }

    const category = dto.category === 'FREESHIP' ? 'FREESHIP' : 'DISCOUNT';
    const applyScope = dto.applyScope === 'FREESHIP_XTRA_ONLY' ? 'FREESHIP_XTRA_ONLY' : 'ALL_SHOPS';

    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    if (start >= end) {
      throw new BadRequestException('Thời gian kết thúc phải sau thời gian bắt đầu!');
    }

    // Check duplicate code for this shop
    const existing = await this.prisma.voucher.findUnique({
      where: {
        shopId_code: {
          shopId,
          code,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Mã giảm giá ${code} đã tồn tại trong cửa hàng của bạn!`);
    }

    const created = await this.prisma.voucher.create({
      data: {
        shopId,
        name: dto.name.trim(),
        code,
        type: dto.type,
        category,
        applyScope,
        value: Number(dto.value),
        minSpend: Number(dto.minSpend),
        maxDiscount:
          dto.maxDiscount !== undefined && dto.maxDiscount !== null && Number(dto.maxDiscount) > 0
            ? Number(dto.maxDiscount)
            : null,
        usageLimit: Number(dto.usageLimit),
        budgetLimit:
          dto.budgetLimit !== undefined && dto.budgetLimit !== null && Number(dto.budgetLimit) > 0
            ? Number(dto.budgetLimit)
            : null,
        targetUserId: dto.targetUserId ? dto.targetUserId.trim() : null,
        isClaimable: Boolean(dto.isClaimable),
        startDate: start,
        endDate: end,
      },
    });
    await this.redis.syncVoucher(created);
    return created;
  }

  async getShopVouchers(shopId: string) {
    if (!shopId) return [];
    return this.prisma.voucher.findMany({
      where: { shopId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveShopVouchers(shopId: string, userId?: string) {
    if (!shopId) return [];
    const now = new Date();
    const whereCondition: any = {
      shopId,
      startDate: { lte: now },
      endDate: { gte: now },
      usedCount: { lt: this.prisma.voucher.fields.usageLimit },
    };

    if (userId) {
      whereCondition.OR = [
        { targetUserId: null },
        { targetUserId: userId },
      ];
    } else {
      whereCondition.targetUserId = null;
    }

    return this.prisma.voucher.findMany({
      where: whereCondition,
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteVoucher(id: string) {
    try {
      const deleted = await this.prisma.voucher.delete({
        where: { id },
      });
      await this.redis.invalidateVoucher(id);
      return deleted;
    } catch (e) {
      throw new BadRequestException('Không tìm thấy mã giảm giá để xóa.');
    }
  }

  async useVouchers(
    voucherIds: string[],
    userId?: string,
    orderId?: string,
    voucherAmounts?: Record<string, number>,
  ) {
    if (!voucherIds || voucherIds.length === 0) return { success: true };

    // 1. Sắp xếp danh sách voucher ID tăng dần để triệt tiêu Deadlock (lock-deadlock-prevention.md)
    const uniqueIds = Array.from(new Set(voucherIds.filter(Boolean))).sort();
    if (uniqueIds.length === 0) return { success: true };

    // 1.5 Lá chắn Redis Lua (<1ms): kiểm tra & giữ lượt + ngân sách + chống trùng ngay trên RAM trước khi chạm DB
    const reservedInRedis: { id: string; amount: number }[] = [];
    const missIds = new Set<string>();
    if (this.redis.isHealthy()) {
      for (const id of uniqueIds) {
        const amountToSpend = Math.max(0, Number(voucherAmounts?.[id] || 0));
        const status = await this.redis.reserveVoucher(id, amountToSpend, userId);
        if (status === 'ALREADY_USED') {
          for (const prev of reservedInRedis) {
            await this.redis.releaseVoucher(prev.id, prev.amount, userId);
          }
          throw new BadRequestException('Bạn đã sử dụng mã giảm giá này trước đó!');
        }
        if (status === 'EXHAUSTED_USES') {
          for (const prev of reservedInRedis) {
            await this.redis.releaseVoucher(prev.id, prev.amount, userId);
          }
          throw new BadRequestException('Mã giảm giá đã đạt giới hạn tối đa và không thể áp dụng thêm!');
        }
        if (status === 'EXHAUSTED_BUDGET') {
          for (const prev of reservedInRedis) {
            await this.redis.releaseVoucher(prev.id, prev.amount, userId);
          }
          throw new BadRequestException('Mã giảm giá đã hết ngân sách khuyến mãi và không thể áp dụng!');
        }
        if (status === 'OK') {
          reservedInRedis.push({ id, amount: amountToSpend });
        } else {
          missIds.add(id);
        }
      }
    }

    const now = new Date();
    const postStates: Array<{
      id: string;
      usageLimit: number;
      usedCount: number;
      budgetLimit: number | null;
      budgetUsed: number;
    }> = [];

    let txResult: { success: boolean };
    try {
      txResult = await this.prisma.$transaction(async (tx) => {
        for (const id of uniqueIds) {
          // 2. Khóa dòng cấp CSDL (Pessimistic Row Lock: FOR UPDATE)
          const lockedRows: any[] = await tx.$queryRaw`
            SELECT id, name, code, "usageLimit", "usedCount", "budgetLimit", "budgetUsed", "startDate", "endDate", "targetUserId", "isClaimable"
            FROM discount."Voucher"
            WHERE id = ${id}
            FOR UPDATE
          `;

          if (!lockedRows || lockedRows.length === 0) {
            throw new BadRequestException(`Mã giảm giá không tồn tại (ID: ${id})`);
          }

          const voucher = lockedRows[0];

          // 3. Kiểm tra thời hạn hiệu lực
          if (new Date(voucher.startDate) > now) {
            throw new BadRequestException(`Mã giảm giá "${voucher.code}" chưa đến thời gian áp dụng!`);
          }
          if (new Date(voucher.endDate) < now) {
            throw new BadRequestException(`Mã giảm giá "${voucher.code}" đã hết hạn sử dụng!`);
          }

          // 4. Kiểm tra giới hạn số lượt sử dụng
          if (voucher.usedCount >= voucher.usageLimit) {
            throw new BadRequestException(
              `Mã giảm giá "${voucher.code}" đã đạt giới hạn tối đa (${voucher.usageLimit} lượt) và không thể áp dụng thêm!`,
            );
          }

          // 4.1 Kiểm tra giới hạn ngân sách tiền (VNĐ) — vượt quỹ thì báo hết ngay
          const amountToSpend = Math.max(0, Number(voucherAmounts?.[id] || 0));
          if (voucher.budgetLimit !== null && voucher.budgetLimit !== undefined && Number(voucher.budgetLimit) > 0) {
            const remainingBudget = Number(voucher.budgetLimit) - Number(voucher.budgetUsed || 0);
            if (remainingBudget <= 0 || (amountToSpend > 0 && remainingBudget < amountToSpend)) {
              throw new BadRequestException(
                `Mã giảm giá "${voucher.code}" đã hết ngân sách khuyến mãi và không thể áp dụng!`,
              );
            }
          }

          // 5. Kiểm tra người dùng đích (nếu là voucher cấp riêng)
          if (voucher.targetUserId && userId && voucher.targetUserId !== userId) {
            throw new BadRequestException(`Mã giảm giá "${voucher.code}" không áp dụng cho tài khoản của bạn!`);
          }

          // 5.1 Kiểm tra voucher giờ vàng (isClaimable): Bắt buộc người dùng phải bấm Lưu vào Ví trước
          if (voucher.isClaimable && userId) {
            const claimed = await tx.userVoucherWallet.findUnique({
              where: {
                userId_voucherId: {
                  userId,
                  voucherId: id,
                },
              },
            });
            if (!claimed) {
              throw new BadRequestException(
                `Mã giảm giá "${voucher.code}" là mã Khung Giờ Vàng FCFS. Bạn cần bấm "Lưu Vào Ví" trước khi thanh toán!`,
              );
            }
          }

          // 6. Kiểm tra xem người dùng đã từng sử dụng voucher này chưa (nếu có userId)
          if (userId) {
            const prevUsage = await tx.voucherUsage.findFirst({
              where: { voucherId: id, userId },
            });
            if (prevUsage) {
              throw new BadRequestException(`Bạn đã sử dụng mã giảm giá "${voucher.code}" trước đó!`);
            }
          }

          // 7. Cập nhật số lượt sử dụng & ngân sách đã chi nguyên tử
          await tx.$executeRaw`
            UPDATE discount."Voucher"
            SET "usedCount" = "usedCount" + 1,
                "budgetUsed" = "budgetUsed" + ${amountToSpend},
                "updatedAt" = NOW()
            WHERE id = ${id}
          `;

          postStates.push({
            id,
            usageLimit: Number(voucher.usageLimit),
            usedCount: Number(voucher.usedCount) + 1,
            budgetLimit: voucher.budgetLimit !== null && voucher.budgetLimit !== undefined ? Number(voucher.budgetLimit) : null,
            budgetUsed: Number(voucher.budgetUsed || 0) + amountToSpend,
          });

          // 8. Ghi nhận sổ kiểm toán VoucherUsage (Ledger Audit Record)
          if (userId) {
            await tx.voucherUsage.create({
              data: {
                voucherId: id,
                userId: userId,
                orderId: orderId || null,
                discountAmount: amountToSpend,
              },
            });
          }
        }

        return { success: true };
      });
    } catch (err) {
      for (const prev of reservedInRedis) {
        await this.redis.releaseVoucher(prev.id, prev.amount, userId);
      }
      throw err;
    }

    for (const state of postStates) {
      if (missIds.has(state.id) || !this.redis.isHealthy()) {
        await this.redis.syncVoucher(state);
      }
    }

    return txResult;
  }

  async rollbackVouchers(voucherIds: string[], userId?: string, orderId?: string) {
    if (!voucherIds || voucherIds.length === 0) return { success: true };

    const uniqueIds = Array.from(new Set(voucherIds.filter(Boolean))).sort();
    if (uniqueIds.length === 0) return { success: true };

    const refundedItems: { id: string; amount: number }[] = [];
    try {
      await this.prisma.$transaction(async (tx) => {
        for (const id of uniqueIds) {
          let amountToRefund = 0;

          if (orderId) {
            const usages = await tx.voucherUsage.findMany({
              where: { voucherId: id, orderId },
            });
            amountToRefund = usages.reduce((sum, u) => sum + Number(u.discountAmount || 0), 0);
            await tx.voucherUsage.deleteMany({
              where: { voucherId: id, orderId },
            });
          } else if (userId) {
            const lastUsage = await tx.voucherUsage.findFirst({
              where: { voucherId: id, userId },
              orderBy: { usedAt: 'desc' },
            });
            if (lastUsage) {
              amountToRefund = Number(lastUsage.discountAmount || 0);
              await tx.voucherUsage.delete({ where: { id: lastUsage.id } });
            }
          }

          await tx.$executeRaw`
            UPDATE discount."Voucher"
            SET "usedCount" = GREATEST(0, "usedCount" - 1),
                "budgetUsed" = GREATEST(0, "budgetUsed" - ${amountToRefund}),
                "updatedAt" = NOW()
            WHERE id = ${id}
          `;
          refundedItems.push({ id, amount: amountToRefund });
        }
      });

      for (const item of refundedItems) {
        if (userId) {
          await this.redis.releaseVoucher(item.id, item.amount, userId);
        } else {
          await this.redis.invalidateVoucher(item.id);
        }
      }
      return { success: true };
    } catch (e) {
      console.error('[DiscountService] Error rolling back vouchers:', e);
      return { success: false };
    }
  }

  async claimVoucher(userId: string, voucherId: string) {
    if (!userId || !voucherId) {
      throw new BadRequestException('userId và voucherId không được để trống!');
    }

    const voucher = await this.prisma.voucher.findUnique({
      where: { id: voucherId },
    });

    if (!voucher) {
      throw new NotFoundException('Không tìm thấy mã giảm giá!');
    }

    const now = new Date();
    if (new Date(voucher.endDate) < now) {
      throw new BadRequestException('Mã giảm giá này đã hết hạn hiệu lực!');
    }
    if (voucher.usedCount >= voucher.usageLimit) {
      throw new BadRequestException('Mã giảm giá này đã hết lượt sử dụng!');
    }
    if (voucher.budgetLimit !== null && voucher.budgetLimit > 0 && voucher.budgetUsed >= voucher.budgetLimit) {
      throw new BadRequestException('Mã giảm giá này đã hết ngân sách khuyến mãi!');
    }

    // Fast-path trên Redis Set để giảm tải DB khi nhiều user bấm Lưu Vào Ví liên tục
    if (await this.redis.isUserClaimed(voucherId, userId)) {
      return {
        success: true,
        message: 'Voucher này đã có trong ví của bạn!',
        alreadyClaimed: true,
        voucher,
      };
    }

    // Check if user already claimed
    const existingClaim = await this.prisma.userVoucherWallet.findUnique({
      where: {
        userId_voucherId: {
          userId,
          voucherId,
        },
      },
    });

    if (existingClaim) {
      await this.redis.markUserClaimed(voucherId, userId);
      return {
        success: true,
        message: 'Voucher này đã có trong ví của bạn!',
        alreadyClaimed: true,
        voucher,
      };
    }

    try {
      const claim = await this.prisma.userVoucherWallet.create({
        data: {
          userId,
          voucherId,
        },
        include: {
          voucher: true,
        },
      });
      await this.redis.markUserClaimed(voucherId, userId);

      return {
        success: true,
        message: 'Đã lưu voucher vào ví thành công!',
        alreadyClaimed: false,
        voucher: claim.voucher,
      };
    } catch (e: any) {
      if (e?.code === 'P2002') {
        await this.redis.markUserClaimed(voucherId, userId);
        return {
          success: true,
          message: 'Voucher này đã có trong ví của bạn!',
          alreadyClaimed: true,
          voucher,
        };
      }
      throw e;
    }
  }

  async getMyWallet(userId: string) {
    if (!userId) return [];

    const now = new Date();
    const claims = await this.prisma.userVoucherWallet.findMany({
      where: { userId },
      include: {
        voucher: true,
      },
      orderBy: { claimedAt: 'desc' },
    });

    return claims.map((c) => {
      const v = c.voucher;
      const isExpired = new Date(v.endDate) < now;
      const isBudgetExhausted = v.budgetLimit !== null && v.budgetLimit > 0 && v.budgetUsed >= v.budgetLimit;
      const isExhausted = v.usedCount >= v.usageLimit || isBudgetExhausted;
      const budgetRemaining = v.budgetLimit !== null ? Math.max(0, v.budgetLimit - v.budgetUsed) : null;
      const usagePercent = v.usageLimit > 0 ? Math.min(100, Math.round((v.usedCount / v.usageLimit) * 100)) : 0;
      const budgetPercentUsed =
        v.budgetLimit !== null && v.budgetLimit > 0
          ? Math.min(100, Math.round((v.budgetUsed / v.budgetLimit) * 100))
          : usagePercent;
      return {
        id: v.id,
        claimId: c.id,
        claimedAt: c.claimedAt,
        code: v.code,
        name: v.name,
        shopId: v.shopId,
        type: v.type,
        category: v.category,
        applyScope: v.applyScope,
        value: v.value,
        minSpend: v.minSpend,
        maxDiscount: v.maxDiscount,
        usageLimit: v.usageLimit,
        usedCount: v.usedCount,
        budgetLimit: v.budgetLimit,
        budgetUsed: v.budgetUsed,
        budgetRemaining,
        budgetPercentUsed,
        isClaimable: v.isClaimable,
        startDate: v.startDate,
        endDate: v.endDate,
        isExpired,
        isExhausted,
        isAvailable: !isExpired && !isExhausted,
      };
    });
  }

  private enrichVoucherStats(v: any, claimedSet?: Set<string>) {
    const isBudgetExhausted = v.budgetLimit !== null && v.budgetLimit > 0 && v.budgetUsed >= v.budgetLimit;
    const isExhausted = v.usedCount >= v.usageLimit || isBudgetExhausted;
    const budgetRemaining = v.budgetLimit !== null ? Math.max(0, v.budgetLimit - v.budgetUsed) : null;
    const usagePercent = v.usageLimit > 0 ? Math.min(100, Math.round((v.usedCount / v.usageLimit) * 100)) : 0;
    const budgetPercentUsed =
      v.budgetLimit !== null && v.budgetLimit > 0
        ? Math.min(100, Math.round((v.budgetUsed / v.budgetLimit) * 100))
        : usagePercent;
    const isLowBudget = !isExhausted && budgetPercentUsed >= 90;

    return {
      ...v,
      budgetRemaining,
      budgetPercentUsed,
      isExhausted,
      isLowBudget,
      claimedCount: v._count?.claims || 0,
      isClaimed: claimedSet ? claimedSet.has(v.id) : false,
    };
  }

  async getAllActiveVouchers(userId?: string) {
    const now = new Date();
    const whereCondition: any = {
      startDate: { lte: now },
      endDate: { gte: now },
    };

    if (userId) {
      whereCondition.OR = [
        { targetUserId: null },
        { targetUserId: userId },
      ];
    } else {
      whereCondition.targetUserId = null;
    }

    const vouchers = await this.prisma.voucher.findMany({
      where: whereCondition,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { claims: true },
        },
      },
    });

    if (!userId || vouchers.length === 0) {
      return vouchers.map((v: any) => this.enrichVoucherStats(v));
    }

    const claimedList = await this.prisma.userVoucherWallet.findMany({
      where: {
        userId,
        voucherId: { in: vouchers.map((v: any) => v.id) },
      },
      select: { voucherId: true },
    });

    const claimedSet = new Set(claimedList.map((c) => c.voucherId));

    return vouchers.map((v: any) => this.enrichVoucherStats(v, claimedSet));
  }

  async getPlatformBudgetSummary() {
    const now = new Date();
    const vouchers = await this.prisma.voucher.findMany({
      where: { shopId: 'PLATFORM' },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { usages: true, claims: true },
        },
      },
    });

    const enriched = vouchers.map((v) => {
      const stats = this.enrichVoucherStats(v);
      const isExpired = new Date(v.endDate) < now;
      const isUpcoming = new Date(v.startDate) > now;
      return {
        ...stats,
        usageRecordsCount: v._count?.usages || 0,
        isExpired,
        isUpcoming,
      };
    });

    // Phân tách Quỹ Voucher Sàn (giảm tiền hàng + freeship thường) vs Freeship Xtra (do ZMX Express chịu)
    const platformFunded = enriched.filter(
      (v) => !(v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY'),
    );
    const freeshipXtraFunded = enriched.filter(
      (v) => v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY',
    );

    const sumMetrics = (list: typeof enriched) => {
      const totalAllocated = list.reduce((s, v) => s + (v.budgetLimit ? Number(v.budgetLimit) : 0), 0);
      const totalUsed = list.reduce((s, v) => s + Number(v.budgetUsed || 0), 0);
      const totalRemaining = list.reduce(
        (s, v) => s + (v.budgetLimit ? Math.max(0, Number(v.budgetLimit) - Number(v.budgetUsed || 0)) : 0),
        0,
      );
      const usedPercent =
        totalAllocated > 0 ? Math.min(100, Math.round((totalUsed / totalAllocated) * 1000) / 10) : 0;
      const totalOrdersUsed = list.reduce((s, v) => s + Number(v.usedCount || 0), 0);
      return { totalAllocated, totalUsed, totalRemaining, usedPercent, totalOrdersUsed, voucherCount: list.length };
    };

    const platformFund = sumMetrics(platformFunded);
    const freeshipXtraFund = sumMetrics(freeshipXtraFunded);
    const lowBudgetAlerts = enriched.filter((v) => !v.isExpired && (v.isLowBudget || v.isExhausted));

    return {
      platformFund,
      freeshipXtraFund,
      lowBudgetAlerts,
      vouchers: enriched,
    };
  }
}
