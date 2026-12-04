import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../../../config/api.config'

interface PlatformVoucherFundPanelProps {
  totalGMV: number
  filteredOrders: any[]
  filterLabel: string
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
  freeshipXtraFund: {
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
  }
  zmxLogistics: {
    shippingRevenue: number
    freeshipXtraFee: number
    freeshipXtraSubsidy: number
    totalRevenue: number
    walletBalance: number
  }
}

export const PlatformVoucherFundPanel: React.FC<PlatformVoucherFundPanelProps> = ({
  totalGMV,
  filteredOrders,
  filterLabel,
}) => {
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(null)
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | null>(null)
  const [loading, setLoading] = useState(true)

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

  // Tổng trợ giá phát sinh trên tập đơn đang lọc (để tính hiệu quả kéo GMV theo kỳ lọc)
  const validOrders = filteredOrders.filter(
    (o) => !['CANCELLED', 'REFUNDED', 'RETURNED', 'PENDING_PAYMENT', 'UNPAID'].includes(o.status),
  )
  const periodOrderVoucherSpent = validOrders.reduce(
    (sum, o) => sum + Number(o.platformDiscountAmount || 0),
    0,
  )
  const periodPlatformShipSubsidy = validOrders.reduce(
    (sum, o) => sum + (!o.isFreeshipXtraVoucher ? Number(o.platformShippingDiscount || 0) : 0),
    0,
  )
  const periodTotalPlatformVoucher = periodOrderVoucherSpent + periodPlatformShipSubsidy
  const gmvPerVoucherDong =
    periodTotalPlatformVoucher > 0 ? totalGMV / periodTotalPlatformVoucher : 0

  const pf = budgetSummary?.platformFund
  const zmx = financeSummary?.zmxLogistics
  const ps = financeSummary?.platformSubsidy
  const lowAlerts = budgetSummary?.lowBudgetAlerts || []

  const remainingPct = pf ? Math.max(0, 100 - pf.usedPercent) : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* KHỐI 1: QUỸ NGÂN SÁCH VOUCHER SÀN */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base">🎟️</span>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                Quỹ Ngân Sách Voucher Sàn
              </h4>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Tách biệt với doanh thu chiết khấu • Theo dõi ngân sách cấp & hiệu quả kéo GMV ({filterLabel})
            </p>
          </div>
          {lowAlerts.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-black shrink-0">
              🚨 {lowAlerts.length} mã sắp hết
            </span>
          )}
        </div>

        {loading && !budgetSummary ? (
          <div className="py-6 text-center text-xs text-slate-400 font-medium">
            Đang tải dữ liệu Quỹ Voucher Sàn...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Ngân sách đã nạp</p>
                <p className="text-sm font-black text-slate-800 mt-1">
                  {Math.max(pf?.totalAllocated || 0, ps?.fundTopupTotal || 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Ví quỹ: {(ps?.walletBalance || 0).toLocaleString('vi-VN')}đ
                </p>
              </div>

              <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3">
                <p className="text-[10px] font-bold text-amber-700 uppercase">Đã chi (Kỳ lọc)</p>
                <p className="text-sm font-black text-amber-700 mt-1">
                  {Math.round(periodTotalPlatformVoucher).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-amber-700/80 mt-0.5">
                  Sổ cái: {(ps?.totalSubsidy || 0).toLocaleString('vi-VN')}đ
                </p>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3">
                <p className="text-[10px] font-bold text-emerald-700 uppercase">Còn lại trong quỹ</p>
                <p className="text-sm font-black text-emerald-700 mt-1">
                  {((ps?.walletBalance || 0) > 0 ? ps!.walletBalance : (pf?.totalRemaining || 0)).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-emerald-700/80 mt-0.5">
                  Còn {remainingPct.toFixed(1)}% hạn mức ({pf?.voucherCount || 0} mã)
                </p>
              </div>
            </div>

            {/* Thanh tiến độ ngân sách Quỹ Sàn */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-slate-600">
                  Tiến độ giải ngân quỹ voucher ({pf?.totalOrdersUsed || 0} lượt dùng)
                </span>
                <span className={pf && pf.usedPercent >= 90 ? 'text-rose-600 font-black' : 'text-emerald-700 font-black'}>
                  {(pf?.usedPercent || 0).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    pf && pf.usedPercent >= 90 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pf?.usedPercent || 0}%` }}
                />
              </div>
            </div>

            {/* Chỉ số hiệu quả marketing (tích cực, không ghi lỗ) */}
            <div className="flex items-center justify-between bg-slate-50/80 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs">
              <span className="text-slate-600 font-semibold">
                📈 Hiệu quả thúc đẩy doanh số (GMV / Tiền Voucher):
              </span>
              <span className="font-black text-emerald-700">
                {gmvPerVoucherDong > 0
                  ? `1đ voucher → ${gmvPerVoucherDong.toFixed(1)}đ GMV`
                  : 'Chưa phát sinh chi voucher trong kỳ'}
              </span>
            </div>
          </>
        )}
      </div>

      {/* KHỐI 2: DOANH THU & QUỸ FREESHIP XTRA CỦA ZMX EXPRESS */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base">🚚</span>
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                Doanh Thu ZMX Express &amp; Vòng Tiền Freeship Xtra
              </h4>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Phí % Freeship Xtra từ Shop đăng ký chảy về ZMX Express để bù chi phí mã Freeship Xtra
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-black shrink-0">
            Ví ZMX: {(zmx?.walletBalance || 0).toLocaleString('vi-VN')}đ
          </span>
        </div>

        {loading && !financeSummary ? (
          <div className="py-6 text-center text-xs text-slate-400 font-medium">
            Đang tải sổ cái ZMX Express...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-sky-50/60 border border-sky-100 rounded-xl p-3">
                <p className="text-[10px] font-bold text-sky-700 uppercase">Cước vận chuyển</p>
                <p className="text-sm font-black text-sky-700 mt-1">
                  {(zmx?.shippingRevenue || 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-sky-700/80 mt-0.5">Từ đơn hoàn tất</p>
              </div>

              <div className="bg-teal-50/70 border border-teal-200/70 rounded-xl p-3">
                <p className="text-[10px] font-bold text-teal-700 uppercase">Phí Xtra thu từ Shop</p>
                <p className="text-sm font-black text-teal-700 mt-1">
                  +{(zmx?.freeshipXtraFee || 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-teal-700/80 mt-0.5">Nguồn thu gói Xtra</p>
              </div>

              <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Đã tài trợ Freeship Xtra</p>
                <p className="text-sm font-black text-slate-800 mt-1">
                  {(zmx?.freeshipXtraSubsidy || 0).toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Quỹ mã Xtra: {(budgetSummary?.freeshipXtraFund.totalUsed || 0).toLocaleString('vi-VN')}đ
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between bg-teal-50/40 border border-teal-100 rounded-xl px-3.5 py-2.5 text-xs">
              <span className="text-slate-600 font-semibold">
                ✅ Tổng doanh thu ghi nhận về ZMX Express (Cước + Phí Xtra):
              </span>
              <span className="font-black text-teal-700">
                {(zmx?.totalRevenue || 0).toLocaleString('vi-VN')}đ
              </span>
            </div>

            <p className="text-[10px] text-slate-400 font-medium">
              * Shop chưa đăng ký Freeship Xtra nếu dùng mã Freeship Toàn Sàn thì Quỹ Sàn sẽ chi trả, ZMX Express vẫn nhận đủ 100% cước gốc.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
