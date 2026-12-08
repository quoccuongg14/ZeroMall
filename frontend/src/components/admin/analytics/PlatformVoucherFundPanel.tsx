import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../../../config/api.config'
import { type LiquidityReconciliationData, formatVnd, getOrderItemSubtotal } from './reportMetrics'

interface PlatformVoucherFundPanelProps {
  filteredOrders: any[]
  filterLabel: string
  reconciliation: LiquidityReconciliationData | null
  reconciliationLoading: boolean
  onOpenReconciliation: () => void
}

interface BudgetSummary {
  platformFund: {
    totalAllocated: number
    totalUsed: number
    totalRemaining: number
    usedPercent: number
    totalOrdersUsed: number
    voucherCount: number
  }
  lowBudgetAlerts: any[]
}

interface FinanceSummary {
  platformRevenue: {
    commission: number
    commissionCount: number
    walletBalance: number
  }
  platformSubsidy: {
    voucherSubsidy: number
    freeshipSubsidy: number
    totalSubsidy: number
    fundTopupTotal?: number
    subsidyCount: number
    walletBalance: number
    allocatedOnHold?: number
    totalWalletEquity?: number
  }
}

interface PlatformTx {
  id: string
  amount: number
  type: string
  description: string
  status: string
  createdAt: string
}

const PLATFORM_TX_META: Record<string, { label: string; isCredit: boolean; badge: string }> = {
  DEPOSIT: { label: 'Bơm vốn Cty', isCredit: true, badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  COMMISSION: { label: 'Hoa hồng sàn', isCredit: true, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  TRANSFER_TO_SUBSIDY_FUND: { label: 'Trích Quỹ Voucher', isCredit: false, badge: 'bg-amber-50 text-amber-700 border-amber-200' },
}

const RECON_BADGE_META: Record<
  LiquidityReconciliationData['status'],
  { label: string; badgeClass: string }
> = {
  BALANCED: { label: '✅ Khớp 100%', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  SURPLUS: { label: '📈 Ngân hàng dư', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
  DEFICIT: { label: '🚨 Thiếu quỹ', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
  PENDING_BANK_INPUT: { label: '📝 Chờ sao kê', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
}

export const PlatformVoucherFundPanel: React.FC<PlatformVoucherFundPanelProps> = ({
  filteredOrders,
  filterLabel,
  reconciliation,
  reconciliationLoading,
  onOpenReconciliation,
}) => {
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(null)
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [isStatementOpen, setIsStatementOpen] = useState(false)
  const [platformTxs, setPlatformTxs] = useState<PlatformTx[]>([])
  const [loadingTxs, setLoadingTxs] = useState(false)

  const openCompanyStatement = async () => {
    setIsStatementOpen(true)
    setLoadingTxs(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/wallet/PLATFORM/transactions`)
      if (res.ok) {
        const data = await res.json()
        setPlatformTxs(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('[PlatformVoucherFundPanel] Failed to fetch PLATFORM transactions:', err)
    } finally {
      setLoadingTxs(false)
    }
  }

  useEffect(() => {
    if (!isStatementOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsStatementOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isStatementOpen])

  useEffect(() => {
    let active = true
    const loadData = async () => {
      setLoading(true)
      try {
        const [budgetRes, financeRes] = await Promise.all([
          fetch(`${API_BASE_URL}/discounts/platform/budget-summary`),
          fetch(`${API_BASE_URL}/payments/platform/finance-summary`),
        ])
        if (active && budgetRes.ok) {
          setBudgetSummary(await budgetRes.json())
        }
        if (active && financeRes.ok) {
          setFinanceSummary(await financeRes.json())
        }
      } catch (err) {
        console.error('[PlatformVoucherFundPanel] Failed to fetch fund metrics:', err)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [])

  // Chỉ tính ROI trên những đơn COMPLETED thực sự có dùng voucher trợ giá Quỹ Sàn (không chia tổng GMV toàn sàn)
  const settledVoucherOrders = filteredOrders.filter((o) => {
    if (o.status !== 'COMPLETED') return false
    const pDisc = Number(o.platformDiscountAmount || 0)
    const pShip = !o.isFreeshipXtraVoucher ? Number(o.platformShippingDiscount || 0) : 0
    return pDisc + pShip > 0
  })

  const voucherMatchedSpend = settledVoucherOrders.reduce(
    (sum, o) =>
      sum +
      Number(o.platformDiscountAmount || 0) +
      (!o.isFreeshipXtraVoucher ? Number(o.platformShippingDiscount || 0) : 0),
    0,
  )
  const voucherMatchedGmv = settledVoucherOrders.reduce(
    (sum, o) => sum + getOrderItemSubtotal(o),
    0,
  )
  const gmvPerVoucherDong =
    voucherMatchedSpend > 0 ? voucherMatchedGmv / voucherMatchedSpend : 0

  const pf = budgetSummary?.platformFund
  const pr = financeSummary?.platformRevenue
  const ps = financeSummary?.platformSubsidy
  const lowAlerts = budgetSummary?.lowBudgetAlerts || []

  const fundTopup = ps?.fundTopupTotal || 0
  const fundSpent = ps?.totalSubsidy || 0
  const fundRemaining = ps?.walletBalance || 0
  const fundSubsidyCount = ps?.subsidyCount || 0
  const allocatedFund = fundTopup > 0 ? fundTopup : pf?.totalAllocated || 0
  const displaySpent = fundTopup > 0 ? fundSpent : Math.round(voucherMatchedSpend)
  const displayRemaining = fundTopup > 0 ? fundRemaining : pf?.totalRemaining || 0
  const usedPercent =
    allocatedFund > 0 ? Math.min(100, (displaySpent / allocatedFund) * 100) : 0

  const reconMeta = reconciliation
    ? RECON_BADGE_META[reconciliation.status]
    : RECON_BADGE_META.PENDING_BANK_INPUT

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* THẺ 1: VÍ CÔNG TY (PLATFORM) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-base">🏦</span>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                Ví Công Ty (PLATFORM)
              </h4>
            </div>
            <button
              type="button"
              onClick={openCompanyStatement}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-bold transition cursor-pointer shrink-0"
            >
              📜 Sao kê
            </button>
          </div>

          {loading && !financeSummary ? (
            <div className="py-6 text-center text-xs text-slate-400 font-medium">
              Đang tải dữ liệu...
            </div>
          ) : (
            <>
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5">
                <p className="text-[10px] font-bold text-indigo-700 uppercase">Số dư khả dụng</p>
                <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                  {formatVnd(pr?.walletBalance)}
                </p>
              </div>

              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs">
                <span className="text-slate-600 font-semibold">
                  Hoa hồng đã thu ({pr?.commissionCount || 0} đơn)
                </span>
                <span className="font-black text-indigo-700 tabular-nums">
                  +{formatVnd(pr?.commission)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* THẺ 2: QUỸ VOUCHER SÀN */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base">🎟️</span>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider truncate">
                Quỹ Voucher Sàn
              </h4>
              <span className="text-[10px] font-semibold text-slate-400 shrink-0">({filterLabel})</span>
            </div>
            {lowAlerts.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-bold shrink-0">
                {lowAlerts.length} sắp hết
              </span>
            )}
          </div>

          {loading && !budgetSummary ? (
            <div className="py-6 text-center text-xs text-slate-400 font-medium">
              Đang tải dữ liệu...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 min-w-0">
                  <p className="text-[9px] font-bold text-slate-500 uppercase truncate">Tổng quỹ nạp</p>
                  <p className="text-xs font-black text-slate-900 mt-1 tabular-nums truncate">
                    {formatVnd(allocatedFund)}
                  </p>
                </div>

                <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 min-w-0">
                  <p className="text-[9px] font-bold text-amber-700 uppercase truncate">Đã chi</p>
                  <p className="text-xs font-black text-amber-700 mt-1 tabular-nums truncate">
                    {formatVnd(displaySpent)}
                  </p>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 min-w-0">
                  <p className="text-[9px] font-bold text-emerald-700 uppercase truncate">Khả dụng</p>
                  <p className="text-xs font-black text-emerald-700 mt-1 tabular-nums truncate">
                    {formatVnd(displayRemaining)}
                  </p>
                  {(ps?.allocatedOnHold || 0) > 0 && (
                    <p className="text-[9px] text-sky-700 font-bold truncate mt-0.5">
                      Cấp mã: {formatVnd(ps?.allocatedOnHold)}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-slate-500">
                    Tiến độ chi ({fundSubsidyCount} đơn đã trừ)
                  </span>
                  <span className={usedPercent >= 90 ? 'text-rose-600 font-bold' : 'text-emerald-700 font-bold'}>
                    {usedPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usedPercent >= 90 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${usedPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs">
                <span className="text-slate-600 font-semibold">Hiệu quả (ROI thực)</span>
                <span className="font-black text-emerald-700">
                  {fundSpent > 0 && gmvPerVoucherDong > 0
                    ? `1đ voucher → ${gmvPerVoucherDong.toFixed(1)}đ GMV`
                    : 'Chưa phát sinh đơn quyết toán'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* THẺ 3: KIỂM TRA TIỀN NGÂN HÀNG VS HỆ THỐNG (BẤM ĐỂ MỞ MODAL CHI TIẾT) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-base">⚖️</span>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                Kiểm Tra Tiền Ngân Hàng
              </h4>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${reconMeta.badgeClass}`}>
              {reconMeta.label}
            </span>
          </div>

          {reconciliationLoading && !reconciliation ? (
            <div className="py-6 text-center text-xs text-slate-400 font-medium">
              Đang tổng hợp sổ cái...
            </div>
          ) : reconciliation ? (
            <>
              <div className="bg-slate-900 text-white rounded-xl p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-300">
                    Tổng tiền hệ thống ({reconciliation.totals.totalWalletsCount} ví)
                  </p>
                  <p className="text-lg font-black font-mono mt-0.5">
                    {formatVnd(reconciliation.totals.totalSystemLedger)}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-300 space-y-0.5">
                  <p>Tiền Sàn: <b className="text-emerald-400">{formatVnd(reconciliation.totals.companyEquityTotal)}</b></p>
                  <p>Giữ hộ/ZMX: <b className="text-amber-300">{formatVnd(reconciliation.totals.clientLiabilitiesTotal)}</b></p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] text-slate-500">
                  {reconciliation.assets.actualBankBalance !== null
                    ? `Chênh lệch: ${formatVnd(reconciliation.totals.ledgerVariance)}`
                    : `Ngân hàng cần khớp: ${formatVnd(reconciliation.assets.expectedBankBalance)}`}
                </span>
                <button
                  type="button"
                  onClick={onOpenReconciliation}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer shrink-0"
                >
                  ⚖️ Kiểm tra đối soát →
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Chưa tải được dữ liệu đối soát</span>
              <button
                type="button"
                onClick={onOpenReconciliation}
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Mở đối soát →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Sao Kê Ví Công Ty (PLATFORM) */}
      {isStatementOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsStatementOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[82vh] shadow-2xl overflow-hidden flex flex-col text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-slate-900">Sao Kê Ví Công Ty (PLATFORM)</h4>
                <p className="text-[11px] text-slate-500">
                  Số dư hiện tại:{' '}
                  <strong className="text-indigo-700">{formatVnd(pr?.walletBalance)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsStatementOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg px-2 cursor-pointer"
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              {loadingTxs ? (
                <p className="py-10 text-center text-xs text-slate-400">Đang tải sao kê Ví Công Ty...</p>
              ) : platformTxs.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">Chưa có giao dịch nào.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {platformTxs.map((tx) => {
                    const meta = PLATFORM_TX_META[tx.type] || {
                      label: tx.type,
                      isCredit: true,
                      badge: 'bg-slate-100 text-slate-700 border-slate-200',
                    }
                    return (
                      <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badge}`}>
                              {meta.label}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(tx.createdAt).toLocaleString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-slate-700 font-medium break-words">{tx.description}</p>
                        </div>
                        <span
                          className={`font-black shrink-0 ${
                            meta.isCredit ? 'text-emerald-600' : 'text-amber-700'
                          }`}
                        >
                          {meta.isCredit ? '+' : '-'}
                          {Math.abs(Number(tx.amount || 0)).toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
