export interface LiquidityReconciliationData {
  generatedAt: string
  status: 'PENDING_BANK_INPUT' | 'BALANCED' | 'SURPLUS' | 'DEFICIT'
  assets: {
    actualBankBalance: number | null
    expectedBankBalance: number
    bankUpdatedAt: string | null
    bankNote: string
    cod: {
      driverHoldingCod: number
      driverHoldingCount: number
      hubHoldingCod: number
      hubHoldingCount: number
      unsettledCodTotal: number
      settledCodTotal: number
      settledCount: number
      pendingCodTotal: number
      pendingCount: number
    }
    totalLiquidAssets: number | null
  }
  companyEquity: {
    platformWallet: { available: number; onHold: number; total: number }
    subsidyFund: { available: number; onHold: number; total: number }
    total: number
  }
  clientLiabilities: {
    shopWallets: { available: number; onHold: number; total: number; count: number }
    buyerWallets: { available: number; onHold: number; total: number; count: number }
    zmxLogistics: { available: number; onHold: number; total: number }
    escrow: {
      held: number
      heldCount: number
      disputeFrozen: number
      disputeFrozenCount: number
      total: number
    }
    inTransitPrepaid?: { total: number; count: number }
    sponsorPool: { total: number; count: number }
    total: number
  }
  totals: {
    companyEquityTotal: number
    clientLiabilitiesTotal: number
    totalSystemLedger: number
    totalLiquidAssets: number | null
    ledgerVariance: number | null
    liquidityCoverageRatio: number | null
    bankCoversClientLiabilities: boolean | null
    totalWalletsCount: number
  }
  withdrawals: {
    pendingTotal: number
    pendingCount: number
    approvedTotal: number
    approvedCount: number
  }
  integrityChecks: {
    negativeWalletsCount: number
    onHoldWithdrawDelta: number
    onHoldMatchesPendingWithdraw: boolean
    authShopsSynced: boolean
    deliveryCodSynced: boolean
  }
  topShopWallets: Array<{
    shopId: string
    shopName: string
    balance: number
    onHoldBalance: number
    total: number
  }>
}

const INVALID_GMV_STATUSES = new Set([
  'CANCELLED',
  'EXPIRED',
  'REFUNDED',
  'RETURNED',
  'REFUND_PENDING',
  'RETURN_PENDING',
  'PENDING',
  'PENDING_PAYMENT',
  'UNPAID',
])

export const getOrderCommRate = (o: any): number => Number(o?.commissionRate ?? 5)

export const getOrderItemSubtotal = (o: any): number => {
  if (o?.items && Array.isArray(o.items) && o.items.length > 0) {
    return o.items.reduce(
      (sum: number, item: any) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0,
    )
  }
  return Math.max(0, (Number(o?.totalAmount) || 0) - (Number(o?.shippingFee) || 0))
}

export const isValidGmvOrder = (o: any): boolean => !INVALID_GMV_STATUSES.has(String(o?.status || ''))

export const getOrderCommAmount = (o: any): number => {
  const itemSubtotal = getOrderItemSubtotal(o)
  const shopDiscount = Number(o?.shopDiscountAmount) || 0
  const netSubtotal = Math.max(0, itemSubtotal - shopDiscount)
  return Math.round(netSubtotal * (getOrderCommRate(o) / 100))
}

export const formatVnd = (val: number | null | undefined): string =>
  `${Math.round(Number(val || 0)).toLocaleString('vi-VN')}đ`

export const formatCompactMoney = (val: number): string => {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}Tỷ`
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}Tr`
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`
  return `${Math.round(val)}đ`
}
