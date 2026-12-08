export interface FinanceSummary {
  platformRevenue?: {
    commission: number
    commissionCount: number
    walletBalance: number
  }
  platformSubsidy: {
    voucherSubsidy: number
    freeshipSubsidy: number
    totalSubsidy: number
    fundTopupTotal?: number
    walletBalance: number
    allocatedOnHold?: number
    totalWalletEquity?: number
  }
  zmxLogistics: {
    shippingRevenue: number
    freeshipXtraFee: number
    freeshipXtraSubsidy: number
    totalRevenue: number
    walletBalance: number
  }
}

export type VoucherFilterType = 'ALL' | 'FREESHIP' | 'DISCOUNT' | 'GOLDEN_HOUR' | 'GOODWILL'

export interface VoucherRoiRow {
  id: string
  code: string
  name: string
  category: string
  budgetLimit: number
  budgetUsed: number
  allocSharePct: number
  ordersCount: number
  spentFromOrders: number
  gmvGenerated: number
  commissionEarned: number
  roi: number
  isExpired: boolean
}

export interface VoucherRoiTotals {
  totalGmv: number
  totalSpent: number
  totalCommission: number
  totalOrders: number
  avgRoi: number
}

export interface VoucherStatusSummary {
  totalCount: number
  activeCount: number
  lowAlertCount: number
  expiredOrExhaustedCount: number
  freeshipCount: number
  discountCount: number
  goldenHourCount: number
  goodwillCount: number
  platformAllocated: number
  platformUsed: number
  activeRemainingAllocated: number
  xtraCount: number
}

const EXCLUDED_ORDER_STATUSES = ['CANCELLED', 'REFUNDED', 'RETURNED', 'PENDING_PAYMENT', 'UNPAID']

export const isFreeshipXtraVoucher = (v: any): boolean =>
  v?.category === 'FREESHIP' && v?.applyScope === 'FREESHIP_XTRA_ONLY'

export const filterPlatformVouchers = (
  platformVouchers: any[],
  filterType: VoucherFilterType,
  searchQuery = '',
): any[] => {
  const q = searchQuery.trim().toLowerCase()
  return platformVouchers.filter((v) => {
    if (filterType === 'FREESHIP' && v.category !== 'FREESHIP') return false
    if (filterType === 'DISCOUNT' && !(v.category !== 'FREESHIP' && !v.targetUserId)) return false
    if (filterType === 'GOLDEN_HOUR' && !(v.isClaimable && !v.targetUserId)) return false
    if (filterType === 'GOODWILL' && !v.targetUserId) return false
    if (q) {
      const codeMatch = String(v.code || '').toLowerCase().includes(q)
      const nameMatch = String(v.name || '').toLowerCase().includes(q)
      return codeMatch || nameMatch
    }
    return true
  })
}

export const computeVoucherStatusSummary = (platformVouchers: any[]): VoucherStatusSummary => {
  const now = Date.now()
  const platformList = platformVouchers.filter((v) => !isFreeshipXtraVoucher(v))
  const xtraList = platformVouchers.filter((v) => isFreeshipXtraVoucher(v))

  const platformAllocated = platformList.reduce(
    (s, v) => s + (v.budgetLimit ? Number(v.budgetLimit) : 0),
    0,
  )
  const platformUsed = platformList.reduce((s, v) => s + Number(v.budgetUsed || 0), 0)
  const activeRemainingAllocated = platformList.reduce((s, v) => {
    if (new Date(v.endDate).getTime() < now) return s
    if (!v.budgetLimit || Number(v.budgetLimit) <= 0) return s
    return s + Math.max(0, Number(v.budgetLimit) - Number(v.budgetUsed || 0))
  }, 0)

  let activeCount = 0
  let lowAlertCount = 0
  let expiredOrExhaustedCount = 0

  for (const v of platformVouchers) {
    const isExpired = new Date(v.endDate).getTime() < now
    const usedCount = Number(v.usedCount || 0)
    const usageLimitNum = Math.max(1, Number(v.usageLimit || 1))
    const usagePercent = Math.min(Math.round((usedCount / usageLimitNum) * 100), 100)

    const hasBudget =
      v.budgetLimit !== null && v.budgetLimit !== undefined && Number(v.budgetLimit) > 0
    const budgetCap = hasBudget ? Number(v.budgetLimit) : 0
    const budgetSpent = Number(v.budgetUsed || 0)
    const budgetPct = hasBudget ? Math.min(100, Math.round((budgetSpent / budgetCap) * 100)) : usagePercent

    const isExhausted = usedCount >= usageLimitNum || (hasBudget && budgetSpent >= budgetCap)
    const isLow =
      !isExpired &&
      !isExhausted &&
      (hasBudget ? budgetSpent / budgetCap >= 0.9 : usedCount / usageLimitNum >= 0.9 || budgetPct >= 90)

    if (isExpired || isExhausted) {
      expiredOrExhaustedCount += 1
    } else {
      activeCount += 1
      if (isLow) lowAlertCount += 1
    }
  }

  return {
    totalCount: platformVouchers.length,
    activeCount,
    lowAlertCount,
    expiredOrExhaustedCount,
    freeshipCount: platformVouchers.filter((v) => v.category === 'FREESHIP').length,
    discountCount: platformVouchers.filter((v) => v.category !== 'FREESHIP' && !v.targetUserId).length,
    goldenHourCount: platformVouchers.filter((v) => v.isClaimable && !v.targetUserId).length,
    goodwillCount: platformVouchers.filter((v) => Boolean(v.targetUserId)).length,
    platformAllocated,
    platformUsed,
    activeRemainingAllocated,
    xtraCount: xtraList.length,
  }
}

export const computeVoucherRoiMetrics = (
  platformVouchers: any[],
  orders: any[],
  fundTopupTotal: number,
  fundBalance: number,
  fundLedgerSpent: number,
): {
  fundVouchers: any[]
  rows: VoucherRoiRow[]
  totals: VoucherRoiTotals
} => {
  const fundVouchers = platformVouchers.filter((v) => !isFreeshipXtraVoucher(v))
  const validOrders = orders.filter((o) => !EXCLUDED_ORDER_STATUSES.includes(o.status))
  const baseTotal = Math.max(fundTopupTotal, fundBalance + fundLedgerSpent, 1)

  const rows: VoucherRoiRow[] = fundVouchers.map((v) => {
    const codeUpper = String(v.code || '').toUpperCase()
    const matchedOrders = validOrders.filter((o) => {
      if (o.platformVoucherCode && String(o.platformVoucherCode).toUpperCase() === codeUpper) {
        return true
      }
      if (o.appliedVoucherIds) {
        try {
          const ids = JSON.parse(o.appliedVoucherIds)
          if (Array.isArray(ids) && ids.includes(v.id)) return true
        } catch {
          // ignore malformed JSON
        }
      }
      return false
    })

    const gmvGenerated = matchedOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0)
    const spentFromOrders = matchedOrders.reduce((s, o) => {
      if (v.category === 'FREESHIP') {
        return s + (!o.isFreeshipXtraVoucher ? Number(o.platformShippingDiscount || 0) : 0)
      }
      return s + Number(o.platformDiscountAmount || 0)
    }, 0)
    const commissionEarned = matchedOrders.reduce((s, o) => {
      const rate = Number(o.commissionRate ?? 5) / 100
      const goodsValue = Math.max(
        0,
        Number(o.totalAmount || 0) + Number(o.platformDiscountAmount || 0) - Number(o.shippingFee || 0),
      )
      return s + goodsValue * rate
    }, 0)

    const budgetLimit = v.budgetLimit ? Number(v.budgetLimit) : 0
    const budgetUsed = Math.max(Number(v.budgetUsed || 0), spentFromOrders)
    const roi = budgetUsed > 0 ? gmvGenerated / budgetUsed : 0
    const allocSharePct = budgetLimit > 0 ? Math.min(100, (budgetLimit / baseTotal) * 100) : 0
    const isExpired = new Date(v.endDate).getTime() < Date.now()

    return {
      id: v.id,
      code: v.code,
      name: v.name,
      category: v.category,
      budgetLimit,
      budgetUsed,
      allocSharePct,
      ordersCount: matchedOrders.length,
      spentFromOrders,
      gmvGenerated,
      commissionEarned,
      roi,
      isExpired,
    }
  })

  const totalGmv = rows.reduce((s, r) => s + r.gmvGenerated, 0)
  const totalSpent = rows.reduce((s, r) => s + r.budgetUsed, 0)
  const totalCommission = rows.reduce((s, r) => s + r.commissionEarned, 0)
  const totalOrders = rows.reduce((s, r) => s + r.ordersCount, 0)

  return {
    fundVouchers,
    rows,
    totals: {
      totalGmv,
      totalSpent,
      totalCommission,
      totalOrders,
      avgRoi: totalSpent > 0 ? totalGmv / totalSpent : 0,
    },
  }
}
