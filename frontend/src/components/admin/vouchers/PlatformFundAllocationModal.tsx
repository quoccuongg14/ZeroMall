import React, { useEffect } from 'react'
import type { VoucherRoiRow, VoucherRoiTotals } from './voucherMetrics'

interface PlatformFundAllocationModalProps {
  isOpen: boolean
  onClose: () => void
  onOpenHistory: () => void
  rows: VoucherRoiRow[]
  totals: VoucherRoiTotals
  loadingOrders: boolean
  fundVouchersCount: number
  fundTopupTotal: number
  activeRemainingAllocated: number
  unallocatedFund: number
  effectiveAllocatedTotal: number
}

export const PlatformFundAllocationModal: React.FC<PlatformFundAllocationModalProps> = ({
  isOpen,
  onClose,
  onOpenHistory,
  rows,
  totals,
  loadingOrders,
  fundVouchersCount,
  fundTopupTotal,
  activeRemainingAllocated,
  unallocatedFund,
  effectiveAllocatedTotal,
}) => {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const spentOnAllocatedPct =
    effectiveAllocatedTotal > 0 ? Math.min(100, (totals.totalSpent / effectiveAllocatedTotal) * 100) : 0
  const remainingOnAllocatedPct = Math.max(0, 100 - spentOnAllocatedPct)

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[88vh] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h4 className="text-sm font-black text-slate-900">
              📊 Ngân Sách Đã Cấp Cho Voucher ({effectiveAllocatedTotal.toLocaleString('vi-VN')}đ) &amp; Hiệu Quả Mang Lại
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Theo dõi phần tiền đã trích từ Quỹ Sàn sang từng mã đang chạy, mức đã sử dụng, doanh số (GMV) và hoa hồng thu về
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenHistory}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              📜 Lịch sử nạp / trừ quỹ
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 font-bold text-lg px-2 cursor-pointer"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-[10px] font-bold text-sky-600 uppercase flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-sky-500 inline-block" /> Đã cấp cho {fundVouchersCount} mã
                </p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {effectiveAllocatedTotal.toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-400">Đã trừ khỏi Quỹ Sàn</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-amber-600 uppercase flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Đã sử dụng thực tế
                </p>
                <p className="text-sm font-black text-amber-700 mt-0.5">
                  {totals.totalSpent.toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-500">
                  {spentOnAllocatedPct.toFixed(1)}% ngân sách mã • {totals.totalOrders} đơn
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Còn lại trên các mã
                </p>
                <p className="text-sm font-black text-emerald-700 mt-0.5">
                  {activeRemainingAllocated.toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-400">
                  Quỹ Sàn chưa phân bổ: {unallocatedFund.toLocaleString('vi-VN')}đ
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-indigo-600 uppercase flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" /> Giá trị mang lại (GMV)
                </p>
                <p className="text-sm font-black text-indigo-700 mt-0.5">
                  {totals.totalGmv.toLocaleString('vi-VN')}đ
                </p>
                <p className="text-[10px] text-slate-500">
                  Hoa hồng: +{Math.round(totals.totalCommission).toLocaleString('vi-VN')}đ • ROI:{' '}
                  {totals.avgRoi > 0 ? `${totals.avgRoi.toFixed(1)}x` : '—'}
                </p>
              </div>
            </div>

            <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden flex">
              {spentOnAllocatedPct > 0 && (
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${spentOnAllocatedPct}%` }}
                  title="Đã sử dụng trên các mã hiện hành"
                />
              )}
              {remainingOnAllocatedPct > 0 && effectiveAllocatedTotal > 0 && (
                <div
                  className="bg-sky-500 h-full"
                  style={{ width: `${remainingOnAllocatedPct}%` }}
                  title="Ngân sách còn lại trên các mã"
                />
              )}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-400">
                  <th className="py-3 px-4">Mã Voucher</th>
                  <th className="py-3 px-3 text-right">Hạn mức chia</th>
                  <th className="py-3 px-3 text-right">Đã chi</th>
                  <th className="py-3 px-3 text-right">Đơn kéo về</th>
                  <th className="py-3 px-3 text-right">Doanh số (GMV)</th>
                  <th className="py-3 px-3 text-right">Hoa hồng thu lại</th>
                  <th className="py-3 px-4 text-right">Hiệu quả (ROI)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingOrders && rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Đang tổng hợp hiệu quả voucher...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Chưa có mã Voucher Quỹ Sàn nào.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                            {r.code}
                          </span>
                          {r.isExpired && (
                            <span className="text-[10px] text-slate-400 font-semibold">(Hết hạn)</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate max-w-[220px] mt-0.5">{r.name}</p>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        {r.budgetLimit > 0 ? (
                          <div>
                            <span>{r.budgetLimit.toLocaleString('vi-VN')}đ</span>
                            {fundTopupTotal > 0 && (
                              <span className="block text-[10px] text-slate-400">
                                {r.allocSharePct.toFixed(1)}% quỹ
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">Không giới hạn</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-amber-700">
                        {Math.round(r.budgetUsed).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        {r.ordersCount} đơn
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        {Math.round(r.gmvGenerated).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-emerald-700">
                        +{Math.round(r.commissionEarned).toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3 px-4 text-right">
                        {r.roi > 0 ? (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-black text-[11px]">
                            {r.roi.toFixed(1)}x
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50/90 font-black text-slate-900">
                    <td className="py-3 px-4">Tổng cộng ({rows.length} mã)</td>
                    <td className="py-3 px-3 text-right">
                      {rows.reduce((s, r) => s + r.budgetLimit, 0).toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-3 text-right text-amber-700">
                      {Math.round(totals.totalSpent).toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-3 text-right">{totals.totalOrders} đơn</td>
                    <td className="py-3 px-3 text-right">
                      {Math.round(totals.totalGmv).toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-700">
                      +{Math.round(totals.totalCommission).toLocaleString('vi-VN')}đ
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-700">
                      {totals.avgRoi > 0 ? `${totals.avgRoi.toFixed(1)}x` : '—'}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
