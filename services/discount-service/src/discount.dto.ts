export class CreateVoucherDto {
  name: string;
  code: string;
  type: 'percentage' | 'fixed';
  category?: 'DISCOUNT' | 'FREESHIP';
  applyScope?: 'ALL_SHOPS' | 'FREESHIP_XTRA_ONLY';
  value: number;
  minSpend: number;
  maxDiscount?: number | null;
  usageLimit: number;
  monthlyUserLimit?: number | null;
  budgetLimit?: number | null;
  targetUserId?: string | null;
  isClaimable?: boolean;
  startDate: string;
  endDate: string;
}

export class ClaimVoucherDto {
  userId: string;
  voucherId: string;
}

export class UseVouchersDto {
  voucherIds: string[];
  userId?: string;
  orderId?: string;
  voucherAmounts?: Record<string, number>;
}

export class RollbackVouchersDto {
  voucherIds: string[];
  userId?: string;
  orderId?: string;
}
