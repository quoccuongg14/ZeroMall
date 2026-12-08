import React, { useEffect, useMemo, useState } from 'react'
import {
  type VoucherFilterType,
  type VoucherStatusSummary,
  filterPlatformVouchers,
} from './voucherMetrics'
import { computeVoucherMinSpendMargin } from './VoucherBreakEvenCard'

interface PlatformVoucherListModalProps {
  isOpen: boolean
  onClose: () => void
  platformVouchers: any[]
  statusSummary: VoucherStatusSummary
  initialFilter?: VoucherFilterType
  onDeleteVoucher: (v: any) => Promise<void>
  onOpenCreateVoucher: () => void
  commissionRate?: number
}

export const PlatformVoucherListModal: React.FC<PlatformVoucherListModalProps> = ({
  isOpen,
  onClose,
  platformVouchers,
  statusSummary,
  initialFilter = 'ALL',
  onDeleteVoucher,
  onOpenCreateVoucher,
  commissionRate = 0,
}) => {
  const [filterType, setFilterType] = useState<VoucherFilterType>(initialFilter)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (isOpen) {
      setFilterType(initialFilter)
      setSearchQuery('')
    }
  }, [isOpen, initialFilter])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const filteredVouchers = useMemo(
    () => filterPlatformVouchers(platformVouchers, filterType, searchQuery),
    [platformVouchers, filterType, searchQuery],
  )

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full max-h-[88vh] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
              🎟️ Danh Sách Voucher Sàn
            </h4>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200/70 text-slate-700">
              {filteredVouchers.length} mã
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenCreateVoucher()
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition cursor-pointer flex items-center gap-1"
            >
              <span>+</span> Tạo Voucher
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

        <div className="px-5 py-3 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white">
          <div className="flex flex-wrap items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'ALL' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tất Cả ({statusSummary.totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('FREESHIP')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'FREESHIP' ? 'bg-white text-teal-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🚚 Freeship ({statusSummary.freeshipCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('DISCOUNT')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'DISCOUNT' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎁 Giảm Giá ({statusSummary.discountCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('GOLDEN_HOUR')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'GOLDEN_HOUR' ? 'bg-white text-amber-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              ⚡ Giờ Vàng ({statusSummary.goldenHourCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('GOODWILL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'GOODWILL' ? 'bg-white text-purple-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎁 Đền Bù ({statusSummary.goodwillCount})
            </button>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo mã hoặc tên voucher..."
            className="w-full lg:w-64 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200/80 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-5">Mã Voucher &amp; Tên</th>
                <th className="py-3.5 px-4">Phân Loại &amp; Nguồn Quỹ</th>
                <th className="py-3.5 px-5 text-right">Mức Giảm &amp; Điều Kiện</th>
                <th className="py-3.5 px-5 min-w-[200px]">Tiến Độ Ngân Sách &amp; Lượt</th>
                <th className="py-3.5 px-5 text-center min-w-[120px]">Hạn Sử Dụng</th>
                <th className="py-3.5 px-5 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    Không tìm thấy voucher phù hợp.
                  </td>
                </tr>
              ) : (
                filteredVouchers.map((v) => {
                  const isExpired = new Date(v.endDate).getTime() < Date.now()
                  const usedCount = Number(v.usedCount || 0)
                  const usageLimitNum = Math.max(1, Number(v.usageLimit || 1))
                  const usagePercent = Math.min(Math.round((usedCount / usageLimitNum) * 100), 100)

                  const hasBudget =
                    v.budgetLimit !== null && v.budgetLimit !== undefined && Number(v.budgetLimit) > 0
                  const budgetCap = hasBudget ? Number(v.budgetLimit) : 0
                  const budgetSpent = Number(v.budgetUsed || 0)
                  const budgetLeft = hasBudget ? Math.max(0, budgetCap - budgetSpent) : null
                  const budgetPct = hasBudget
                    ? Math.min(100, Math.round((budgetSpent / budgetCap) * 100))
                    : usagePercent

                  const displayPct = hasBudget ? Math.max(budgetPct, usagePercent) : usagePercent
                  const isExhausted = usedCount >= usageLimitNum || (hasBudget && budgetSpent >= budgetCap)
                  const isLow = !isExhausted && displayPct >= 90

                  const isFreeship = v.category === 'FREESHIP'
                  const isXtraOnly = v.applyScope === 'FREESHIP_XTRA_ONLY'
                  const marginAtMin =
                    !isXtraOnly && commissionRate > 0
                      ? computeVoucherMinSpendMargin(
                          commissionRate,
                          v.type === 'percentage' ? 'percentage' : 'fixed',
                          Number(v.value || 0),
                          v.maxDiscount ? Number(v.maxDiscount) : null,
                          Number(v.minSpend || 0),
                        )
                      : null

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3.5 px-5">
                        <div className="font-mono font-black text-slate-900 text-xs tracking-wider flex items-center gap-1.5">
                          <span
                            className={
                              isFreeship ? 'text-teal-600' : v.isClaimable ? 'text-amber-500' : 'text-emerald-600'
                            }
                          >
                            {isFreeship ? '🚚' : v.isClaimable ? '⚡' : '🎟️'}
                          </span>
                          <span>{v.code}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                          {v.name || 'Voucher toàn sàn'}
                        </div>
                        {v.monthlyUserLimit > 0 && (
                          <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-bold">
                            🔁 {v.monthlyUserLimit} lượt/khách/tháng
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {isFreeship ? (
                          isXtraOnly ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 font-bold text-[10px]">
                              🚚 Freeship Xtra · Quỹ ZMX
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                              🌐 Freeship Toàn Sàn · Quỹ Sàn
                            </span>
                          )
                        ) : v.targetUserId ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200/60 font-bold text-[10px]">
                            🎁 CSKH Đền Bù
                          </span>
                        ) : v.isClaimable ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 font-bold text-[10px]">
                            ⚡ Giờ Vàng · Quỹ Sàn
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-bold text-[10px]">
                            🏷️ Giảm Giá Sàn · Quỹ Sàn
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="font-black text-emerald-600 text-sm">
                          -{v.type === 'percentage' ? `${v.value}%` : `${Number(v.value).toLocaleString('vi-VN')}₫`}
                        </div>
                        {v.maxDiscount && Number(v.maxDiscount) > 0 && (
                          <div className="text-[10px] text-slate-500 font-semibold">
                            Tối đa: {Number(v.maxDiscount).toLocaleString('vi-VN')}₫
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                          Đơn từ: {Number(v.minSpend || 0).toLocaleString('vi-VN')}₫
                        </div>
                        {marginAtMin && (
                          <div
                            className={`text-[10px] font-bold mt-0.5 ${
                              marginAtMin.netMargin >= 0 ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {marginAtMin.netMargin >= 0
                              ? `✅ Biên tối thiểu: +${marginAtMin.netMargin.toLocaleString('vi-VN')}đ`
                              : `⚠️ Lỗ ${marginAtMin.netMargin.toLocaleString('vi-VN')}đ tại mức tối thiểu`}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-5">
                        {hasBudget ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={isExhausted ? 'text-rose-600 font-black' : 'text-slate-800'}>
                                {budgetSpent.toLocaleString('vi-VN')}đ / {budgetCap.toLocaleString('vi-VN')}đ
                              </span>
                              <span
                                className={`text-[10px] font-black ${
                                  isExhausted ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-700'
                                }`}
                              >
                                {displayPct}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isExhausted ? 'bg-rose-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${displayPct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                              <span>
                                Còn: <strong className="text-slate-700">{budgetLeft!.toLocaleString('vi-VN')}đ</strong>
                              </span>
                              <span>
                                {usedCount}/{usageLimitNum} lượt
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={isExhausted ? 'text-rose-600 font-black' : 'text-slate-800'}>
                                {usedCount} / {usageLimitNum} lượt
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">{usagePercent}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isExhausted ? 'bg-rose-500' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${usagePercent}%` }}
                              />
                            </div>
                            {budgetSpent > 0 && (
                              <div className="text-[10px] text-slate-500 font-semibold">
                                Đã chi: {budgetSpent.toLocaleString('vi-VN')}đ
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-center">
                        <div className="font-semibold text-slate-700 text-xs">
                          {new Date(v.endDate).toLocaleDateString('vi-VN')}
                        </div>
                        <div className="mt-1">
                          {isExpired ? (
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-rose-50 text-rose-600 border border-rose-200/60">
                              Hết hạn
                            </span>
                          ) : isExhausted ? (
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-600 border border-slate-200">
                              Đã hết quỹ
                            </span>
                          ) : isLow ? (
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-amber-50 text-amber-700 border border-amber-200">
                              🔥 Sắp hết
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                              Đang hiệu lực
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-center">
                        <button
                          type="button"
                          onClick={() => onDeleteVoucher(v)}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg font-bold text-xs cursor-pointer border border-slate-200 hover:border-rose-200 transition shadow-3xs"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
