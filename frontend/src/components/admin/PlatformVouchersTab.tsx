import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { API_BASE_URL } from '../../config/api.config'
import { CreatePlatformVoucherModal } from './CreatePlatformVoucherModal'
import { PlatformFundAllocationModal } from './vouchers/PlatformFundAllocationModal'
import { PlatformFundHistoryModal } from './vouchers/PlatformFundHistoryModal'
import { PlatformVoucherListModal } from './vouchers/PlatformVoucherListModal'
import { TopupSubsidyFundModal } from './vouchers/TopupSubsidyFundModal'
import {
  type FinanceSummary,
  type VoucherFilterType,
  computeVoucherRoiMetrics,
  computeVoucherStatusSummary,
} from './vouchers/voucherMetrics'

interface PlatformVouchersTabProps {
  platformVouchers: any[]
  fetchVouchers: () => void
  triggerAuditLog: (action: string) => Promise<void>
  commissionRate: number
}

export const PlatformVouchersTab: React.FC<PlatformVouchersTabProps> = ({
  platformVouchers,
  fetchVouchers,
  triggerAuditLog,
  commissionRate,
}) => {
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | null>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false)
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  const [isListModalOpen, setIsListModalOpen] = useState(false)
  const [listModalFilter, setListModalFilter] = useState<VoucherFilterType>('ALL')

  const refreshFinance = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payments/platform/finance-summary`)
      if (res.ok) {
        setFinanceSummary(await res.json())
      }
    } catch (err) {
      console.error('[PlatformVouchersTab] Failed to fetch finance summary:', err)
    }
  }, [])

  const refreshOrders = useCallback(async () => {
    setLoadingOrders(true)
    try {
      const res = await fetch(`${API_BASE_URL}/orders`)
      if (res.ok) {
        const data = await res.json()
        setOrders(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('[PlatformVouchersTab] Failed to fetch orders:', err)
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    refreshFinance()
  }, [refreshFinance])

  useEffect(() => {
    refreshOrders()
  }, [refreshOrders, platformVouchers.length])

  const statusSummary = useMemo(
    () => computeVoucherStatusSummary(platformVouchers),
    [platformVouchers],
  )

  const platformWalletBalance = financeSummary?.platformRevenue?.walletBalance ?? 0
  const fundBalance = financeSummary?.platformSubsidy?.walletBalance ?? 0
  const allocatedOnHold =
    financeSummary?.platformSubsidy?.allocatedOnHold ?? statusSummary.activeRemainingAllocated
  const totalWalletEquity =
    financeSummary?.platformSubsidy?.totalWalletEquity ?? fundBalance + allocatedOnHold
  const fundTopupTotal = financeSummary?.platformSubsidy?.fundTopupTotal ?? 0
  const fundLedgerSpent = financeSummary?.platformSubsidy?.totalSubsidy ?? 0
  const unallocatedFund = Math.max(0, fundBalance)

  const allocatedPct =
    totalWalletEquity > 0
      ? Math.min(100, Math.round((allocatedOnHold / totalWalletEquity) * 1000) / 10)
      : 0

  const roiMetrics = useMemo(
    () =>
      computeVoucherRoiMetrics(
        platformVouchers,
        orders,
        fundTopupTotal,
        fundBalance,
        fundLedgerSpent,
      ),
    [platformVouchers, orders, fundTopupTotal, fundBalance, fundLedgerSpent],
  )

  const effectiveAllocatedTotal = Math.max(
    statusSummary.platformAllocated,
    allocatedOnHold,
    roiMetrics.totals.totalSpent,
  )
  const spentOnAllocatedPct =
    effectiveAllocatedTotal > 0
      ? Math.min(100, (roiMetrics.totals.totalSpent / effectiveAllocatedTotal) * 100)
      : 0

  const zmxFreeshipFee = financeSummary?.zmxLogistics?.freeshipXtraFee ?? 0
  const zmxFreeshipSubsidy = financeSummary?.zmxLogistics?.freeshipXtraSubsidy ?? 0

  const handleOpenVoucherList = (filter: VoucherFilterType = 'ALL') => {
    setListModalFilter(filter)
    setIsListModalOpen(true)
  }

  const handleDeleteVoucher = async (v: any) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa voucher toàn sàn "${v.code}"?`)) {
      return
    }
    try {
      const res = await fetch(`${API_BASE_URL}/discounts/${v.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        await triggerAuditLog(`Admin xóa voucher toàn sàn "${v.code}"`)
        fetchVouchers()
        refreshFinance()
        refreshOrders()
        alert('Đã xóa voucher và thu hồi phần ngân sách chưa sử dụng về Quỹ Sàn!')
      } else {
        alert('Không thể xóa voucher.')
      }
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    }
  }

  return (
    <div className="space-y-4">
      {/* HEADER BAR + 2 NÚT HÀNH ĐỘNG */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-3xs">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2 flex-wrap">
            <span>🎟️</span> Quản Lý Voucher &amp; Quỹ Khuyến Mãi Sàn
            {statusSummary.lowAlertCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-black">
                🚨 {statusSummary.lowAlertCount} mã sắp hết
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi nhanh các chỉ số cốt lõi về Quỹ Voucher Sàn, hiệu quả phân bổ và bấm vào từng thẻ để xem chi tiết
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsTopupModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-black transition cursor-pointer flex items-center gap-1.5"
          >
            <span>💰</span> + Nạp Quỹ Sàn
          </button>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-3xs transition cursor-pointer flex items-center gap-1.5"
          >
            <span>+</span> Tạo Voucher
          </button>
        </div>
      </div>

      {/* HÀNG 1: 2 THẺ QUỸ TỔNG QUAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Thẻ 1: Quỹ Voucher Sàn (PLATFORM_SUBSIDY) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider">
                💰 Quỹ Voucher Sàn Khả Dụng (Chưa Cấp Mã)
              </span>
              <p className={`text-2xl font-black mt-1 ${fundBalance >= 0 ? 'text-slate-900' : 'text-amber-600'}`}>
                {fundBalance.toLocaleString('vi-VN')}đ
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsHistoryModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold transition cursor-pointer shrink-0"
            >
              📜 Lịch sử dòng tiền
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
              <span>
                Đã trích cấp: <strong className="text-sky-700">{allocatedOnHold.toLocaleString('vi-VN')}đ</strong>
              </span>
              <span>
                Đã chi trên mã: <strong className="text-amber-700">{statusSummary.platformUsed.toLocaleString('vi-VN')}đ</strong>
              </span>
              <span>
                Tổng két quỹ: <strong className="text-slate-800">{totalWalletEquity.toLocaleString('vi-VN')}đ</strong>
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${allocatedPct >= 90 ? 'bg-amber-500' : 'bg-sky-500'}`}
                style={{ width: `${allocatedPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Thẻ 2: Quỹ Freeship Xtra (ZMX Express) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-black text-teal-700 uppercase tracking-wider">
                🚚 Phí 7% Freeship Xtra Thu Từ Shop (ZMX Express)
              </span>
              <p className="text-2xl font-black text-teal-700 mt-1">
                +{zmxFreeshipFee.toLocaleString('vi-VN')}đ
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-bold">
              {statusSummary.xtraCount} mã Xtra
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>
                Đã tài trợ mã Freeship Xtra:{' '}
                <strong className="text-slate-800">{zmxFreeshipSubsidy.toLocaleString('vi-VN')}đ</strong>
              </span>
              <span className="text-teal-700 font-bold">Không trừ Quỹ Sàn</span>
            </div>
            <p className="text-[10px] text-slate-400">
              Shop đăng ký gói Freeship Xtra đóng phí 7% (tối đa 30.000đ/SP) về ví ZMX_LOGISTICS khi đơn hoàn tất.
            </p>
          </div>
        </div>
      </div>

      {/* HÀNG 2: 2 THẺ TÓM TẮT TƯƠNG TÁC MỞ MODAL CHI TIẾT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Thẻ A: Ngân Sách Đã Cấp & Hiệu Quả (ROI) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-black text-slate-900">
                📊 Ngân Sách Đã Cấp &amp; Hiệu Quả (ROI)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Tiến độ sử dụng ngân sách {effectiveAllocatedTotal.toLocaleString('vi-VN')}đ đang cấp cho {roiMetrics.fundVouchers.length} mã
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold shrink-0">
              {roiMetrics.fundVouchers.length} mã quỹ sàn
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs">
            <div>
              <span className="text-[10px] font-bold text-sky-600 uppercase">Đã cấp cho mã</span>
              <p className="text-sm font-black text-slate-900 mt-0.5">
                {effectiveAllocatedTotal.toLocaleString('vi-VN')}đ
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-600 uppercase">Đã dùng thực tế</span>
              <p className="text-sm font-black text-amber-700 mt-0.5">
                {Math.round(roiMetrics.totals.totalSpent).toLocaleString('vi-VN')}đ
              </p>
              <span className="text-[10px] text-slate-500">
                {spentOnAllocatedPct.toFixed(1)}% • {roiMetrics.totals.totalOrders} đơn
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-indigo-600 uppercase">Doanh số (GMV)</span>
              <p className="text-sm font-black text-indigo-700 mt-0.5">
                {Math.round(roiMetrics.totals.totalGmv).toLocaleString('vi-VN')}đ
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Hoa hồng &amp; ROI</span>
              <p className="text-sm font-black text-emerald-700 mt-0.5">
                +{Math.round(roiMetrics.totals.totalCommission).toLocaleString('vi-VN')}đ{' '}
                <span className="text-xs font-extrabold text-slate-600">
                  • {roiMetrics.totals.avgRoi > 0 ? `${roiMetrics.totals.avgRoi.toFixed(1)}x` : '—'}
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all"
                style={{ width: `${spentOnAllocatedPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                {loadingOrders ? 'Đang đồng bộ đơn hàng...' : `Còn lại trên mã: ${allocatedOnHold.toLocaleString('vi-VN')}đ`}
              </span>
              <button
                type="button"
                onClick={() => setIsAllocationModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer shrink-0"
              >
                Xem hiệu quả từng mã →
              </button>
            </div>
          </div>
        </div>

        {/* Thẻ B: Danh Sách Voucher Sàn */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-black text-slate-900">🎟️ Danh Sách Voucher Sàn</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Tổng quan trạng thái phát hành và phân loại nhanh các mã hiện có
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
              {statusSummary.totalCount} mã
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs">
            <div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Đang hiệu lực</span>
              <p className="text-lg font-black text-emerald-700 mt-0.5">{statusSummary.activeCount}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-600 uppercase">Sắp hết quỹ</span>
              <p className="text-lg font-black text-amber-600 mt-0.5">{statusSummary.lowAlertCount}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Hết hạn / hết</span>
              <p className="text-lg font-black text-slate-700 mt-0.5">{statusSummary.expiredOrExhaustedCount}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenVoucherList('FREESHIP')}
                className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-[11px] font-bold cursor-pointer transition"
              >
                🚚 Freeship ({statusSummary.freeshipCount})
              </button>
              <button
                type="button"
                onClick={() => handleOpenVoucherList('DISCOUNT')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer transition"
              >
                🏷️ Giảm giá ({statusSummary.discountCount})
              </button>
              <button
                type="button"
                onClick={() => handleOpenVoucherList('GOLDEN_HOUR')}
                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-[11px] font-bold cursor-pointer transition"
              >
                ⚡ Giờ vàng ({statusSummary.goldenHourCount})
              </button>
              <button
                type="button"
                onClick={() => handleOpenVoucherList('GOODWILL')}
                className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-bold cursor-pointer transition"
              >
                🎁 Đền bù ({statusSummary.goodwillCount})
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleOpenVoucherList('ALL')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer shrink-0 ml-auto"
            >
              Mở danh sách mã →
            </button>
          </div>
        </div>
      </div>

      {/* CÁC MODAL CHUYÊN BIỆT */}
      <CreatePlatformVoucherModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={() => {
          fetchVouchers()
          refreshFinance()
          refreshOrders()
        }}
        triggerAuditLog={triggerAuditLog}
        platformFundBalance={fundBalance}
        unallocatedFund={unallocatedFund}
        commissionRate={commissionRate}
      />

      <TopupSubsidyFundModal
        isOpen={isTopupModalOpen}
        onClose={() => setIsTopupModalOpen(false)}
        platformWalletBalance={platformWalletBalance}
        fundBalance={fundBalance}
        onTopupSuccess={refreshFinance}
        triggerAuditLog={triggerAuditLog}
      />

      <PlatformFundAllocationModal
        isOpen={isAllocationModalOpen}
        onClose={() => setIsAllocationModalOpen(false)}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        rows={roiMetrics.rows}
        totals={roiMetrics.totals}
        loadingOrders={loadingOrders}
        fundVouchersCount={roiMetrics.fundVouchers.length}
        fundTopupTotal={fundTopupTotal}
        activeRemainingAllocated={allocatedOnHold}
        unallocatedFund={unallocatedFund}
        effectiveAllocatedTotal={effectiveAllocatedTotal}
      />

      <PlatformVoucherListModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
        platformVouchers={platformVouchers}
        statusSummary={statusSummary}
        initialFilter={listModalFilter}
        onDeleteVoucher={handleDeleteVoucher}
        onOpenCreateVoucher={() => setIsCreateModalOpen(true)}
        commissionRate={commissionRate}
      />

      <PlatformFundHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        fundBalance={fundBalance}
        allocatedOnHold={allocatedOnHold}
        totalWalletEquity={totalWalletEquity}
      />
    </div>
  )
}
