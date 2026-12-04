import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { API_BASE_URL } from '../../config/api.config'
import { CreatePlatformVoucherModal } from './CreatePlatformVoucherModal'

interface PlatformVouchersTabProps {
  platformVouchers: any[]
  fetchVouchers: () => void
  triggerAuditLog: (action: string) => Promise<void>
}

interface FinanceSummary {
  platformSubsidy: {
    voucherSubsidy: number
    freeshipSubsidy: number
    totalSubsidy: number
    fundTopupTotal?: number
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

export const PlatformVouchersTab: React.FC<PlatformVouchersTabProps> = ({
  platformVouchers,
  fetchVouchers,
  triggerAuditLog,
}) => {
  const [filterType, setFilterType] = useState<'ALL' | 'FREESHIP' | 'DISCOUNT' | 'GOLDEN_HOUR' | 'GOODWILL'>('ALL')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false)
  const [topupAmount, setTopupAmount] = useState<number | ''>(5000000)
  const [topupNote, setTopupNote] = useState('')
  const [isTopupSubmitting, setIsTopupSubmitting] = useState(false)
  const [financeSummary, setFinanceSummary] = useState<FinanceSummary | null>(null)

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

  useEffect(() => {
    refreshFinance()
  }, [refreshFinance])

  // Tổng hợp hạn mức đang phân bổ trên các mã
  const allocatedStats = useMemo(() => {
    const platformList = platformVouchers.filter(
      (v) => !(v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY'),
    )
    const xtraList = platformVouchers.filter(
      (v) => v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY',
    )
    const platformAllocated = platformList.reduce((s, v) => s + (v.budgetLimit ? Number(v.budgetLimit) : 0), 0)
    const platformUsed = platformList.reduce((s, v) => s + Number(v.budgetUsed || 0), 0)
    const lowAlerts = platformVouchers.filter((v) => {
      if (new Date(v.endDate).getTime() < Date.now()) return false
      if (v.budgetLimit && Number(v.budgetLimit) > 0) {
        return Number(v.budgetUsed || 0) / Number(v.budgetLimit) >= 0.9
      }
      return (v.usedCount || 0) / Math.max(1, v.usageLimit || 1) >= 0.9
    }).length

    return {
      platformAllocated,
      platformUsed,
      xtraCount: xtraList.length,
      lowAlerts,
    }
  }, [platformVouchers])

  const filteredVouchers = useMemo(() => {
    if (filterType === 'FREESHIP') {
      return platformVouchers.filter((v) => v.category === 'FREESHIP')
    }
    if (filterType === 'DISCOUNT') {
      return platformVouchers.filter((v) => v.category !== 'FREESHIP' && !v.targetUserId)
    }
    if (filterType === 'GOLDEN_HOUR') {
      return platformVouchers.filter((v) => v.isClaimable && !v.targetUserId)
    }
    if (filterType === 'GOODWILL') {
      return platformVouchers.filter((v) => Boolean(v.targetUserId))
    }
    return platformVouchers
  }, [platformVouchers, filterType])

  const handleTopupFund = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(topupAmount)
    if (!amount || amount <= 0) {
      alert('Vui lòng nhập số tiền nạp quỹ lớn hơn 0đ!')
      return
    }
    setIsTopupSubmitting(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/platform/subsidy-fund/topup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          note: topupNote.trim() || 'Admin nạp ngân sách Quỹ Voucher Sàn',
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Không thể nạp quỹ voucher')
      }
      await triggerAuditLog(`Admin nạp ${amount.toLocaleString('vi-VN')}đ vào Quỹ Voucher Sàn`)
      await refreshFinance()
      setIsTopupModalOpen(false)
      setTopupNote('')
      alert(`Đã nạp thành công ${amount.toLocaleString('vi-VN')}đ vào Quỹ Voucher Sàn!`)
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    } finally {
      setIsTopupSubmitting(false)
    }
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
        alert('Đã xóa voucher thành công!')
      } else {
        alert('Không thể xóa voucher.')
      }
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    }
  }

  const fundBalance = financeSummary?.platformSubsidy?.walletBalance ?? 0
  const fundTopupTotal = financeSummary?.platformSubsidy?.fundTopupTotal ?? 0
  const fundLedgerSpent = financeSummary?.platformSubsidy?.totalSubsidy ?? 0
  const fundUsedPct =
    fundTopupTotal > 0 ? Math.min(100, Math.round((fundLedgerSpent / fundTopupTotal) * 1000) / 10) : 0

  const zmxFreeshipFee = financeSummary?.zmxLogistics?.freeshipXtraFee ?? 0
  const zmxFreeshipSubsidy = financeSummary?.zmxLogistics?.freeshipXtraSubsidy ?? 0

  return (
    <div className="space-y-5">
      {/* HEADER BAR + 2 NÚT HÀNH ĐỘNG GỌN ĐẸP */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-3xs">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <span>🎟️</span> Quản Lý Voucher &amp; Quỹ Khuyến Mãi Sàn
            {allocatedStats.lowAlerts > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-black">
                🚨 {allocatedStats.lowAlerts} mã sắp hết
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tách riêng Quỹ Voucher Sàn và Quỹ Freeship Xtra (bù từ phí 7% Shop đóng cho ZMX Express)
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

      {/* 2 THẺ QUỸ TÀI CHÍNH GỌN GÀNG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Thẻ 1: Quỹ Voucher Sàn */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider">
                💰 Số Dư Quỹ Voucher Sàn (PLATFORM_SUBSIDY)
              </span>
              <p className={`text-2xl font-black mt-1 ${fundBalance >= 0 ? 'text-slate-900' : 'text-amber-600'}`}>
                {fundBalance.toLocaleString('vi-VN')}đ
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold">
              {platformVouchers.length - allocatedStats.xtraCount} mã quỹ sàn
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
              <span>Đã nạp quỹ: <strong className="text-slate-800">{fundTopupTotal.toLocaleString('vi-VN')}đ</strong></span>
              <span>Đã chi sổ cái: <strong className="text-amber-700">{fundLedgerSpent.toLocaleString('vi-VN')}đ</strong></span>
              <span>Phân bổ mã: <strong className="text-slate-800">{allocatedStats.platformAllocated.toLocaleString('vi-VN')}đ</strong></span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${fundUsedPct >= 90 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                style={{ width: `${fundUsedPct}%` }}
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
              {allocatedStats.xtraCount} mã Xtra
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Đã tài trợ mã Freeship Xtra: <strong className="text-slate-800">{zmxFreeshipSubsidy.toLocaleString('vi-VN')}đ</strong></span>
              <span className="text-teal-700 font-bold">Không trừ Quỹ Sàn</span>
            </div>
            <p className="text-[10px] text-slate-400">
              Shop đăng ký gói Freeship Xtra đóng phí 7% (tối đa 30.000đ/SP) về ví ZMX_LOGISTICS khi đơn hoàn tất.
            </p>
          </div>
        </div>
      </div>

      {/* BẢNG DANH SÁCH VOUCHER TOÀN SÀN */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-3xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Danh Sách Voucher Sàn
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
              {filteredVouchers.length} mã
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'ALL' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tất Cả ({platformVouchers.length})
            </button>
            <button
              onClick={() => setFilterType('FREESHIP')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'FREESHIP' ? 'bg-white text-teal-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🚚 Freeship ({platformVouchers.filter((v) => v.category === 'FREESHIP').length})
            </button>
            <button
              onClick={() => setFilterType('DISCOUNT')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'DISCOUNT' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎁 Giảm Giá ({platformVouchers.filter((v) => v.category !== 'FREESHIP' && !v.targetUserId).length})
            </button>
            <button
              onClick={() => setFilterType('GOLDEN_HOUR')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'GOLDEN_HOUR' ? 'bg-white text-amber-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              ⚡ Giờ Vàng ({platformVouchers.filter((v) => v.isClaimable && !v.targetUserId).length})
            </button>
            <button
              onClick={() => setFilterType('GOODWILL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'GOODWILL' ? 'bg-white text-purple-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎁 Đền Bù ({platformVouchers.filter((v) => Boolean(v.targetUserId)).length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/60 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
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
                    Chưa có voucher nào. Bấm &quot;+ Tạo Voucher&quot; để phát hành mã mới.
                  </td>
                </tr>
              ) : (
                filteredVouchers.map((v) => {
                  const isExpired = new Date(v.endDate).getTime() < Date.now()
                  const usedCount = Number(v.usedCount || 0)
                  const usageLimitNum = Math.max(1, Number(v.usageLimit || 1))
                  const usagePercent = Math.min(Math.round((usedCount / usageLimitNum) * 100), 100)

                  const hasBudget = v.budgetLimit !== null && v.budgetLimit !== undefined && Number(v.budgetLimit) > 0
                  const budgetCap = hasBudget ? Number(v.budgetLimit) : 0
                  const budgetSpent = Number(v.budgetUsed || 0)
                  const budgetLeft = hasBudget ? Math.max(0, budgetCap - budgetSpent) : null
                  const budgetPct = hasBudget ? Math.min(100, Math.round((budgetSpent / budgetCap) * 100)) : usagePercent

                  const displayPct = hasBudget ? Math.max(budgetPct, usagePercent) : usagePercent
                  const isExhausted = usedCount >= usageLimitNum || (hasBudget && budgetSpent >= budgetCap)
                  const isLow = !isExhausted && displayPct >= 90

                  const isFreeship = v.category === 'FREESHIP'
                  const isXtraOnly = v.applyScope === 'FREESHIP_XTRA_ONLY'

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3.5 px-5">
                        <div className="font-mono font-black text-slate-900 text-xs tracking-wider flex items-center gap-1.5">
                          <span className={isFreeship ? 'text-teal-600' : v.isClaimable ? 'text-amber-500' : 'text-emerald-600'}>
                            {isFreeship ? '🚚' : v.isClaimable ? '⚡' : '🎟️'}
                          </span>
                          <span>{v.code}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                          {v.name || 'Voucher toàn sàn'}
                        </div>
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
                      </td>

                      <td className="py-3.5 px-5">
                        {hasBudget ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={isExhausted ? 'text-rose-600 font-black' : 'text-slate-800'}>
                                {budgetSpent.toLocaleString('vi-VN')}đ / {budgetCap.toLocaleString('vi-VN')}đ
                              </span>
                              <span className={`text-[10px] font-black ${isExhausted ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-700'}`}>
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
                              <span>Còn: <strong className="text-slate-700">{budgetLeft!.toLocaleString('vi-VN')}đ</strong></span>
                              <span>{usedCount}/{usageLimitNum} lượt</span>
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
                                className={`h-full rounded-full transition-all ${isExhausted ? 'bg-rose-500' : 'bg-emerald-500'}`}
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
                          onClick={() => handleDeleteVoucher(v)}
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

      {/* MODAL TẠO VOUCHER MỚI */}
      <CreatePlatformVoucherModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={() => {
          fetchVouchers()
          refreshFinance()
        }}
        triggerAuditLog={triggerAuditLog}
        platformFundBalance={fundBalance}
      />

      {/* MODAL NẠP NGÂN SÁCH QUỸ VOUCHER SÀN */}
      {isTopupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs text-slate-800">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden text-left">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <span>💰</span> Nạp Ngân Sách Quỹ Voucher Sàn
              </h3>
              <button
                type="button"
                onClick={() => setIsTopupModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTopupFund} className="p-5 space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs flex justify-between items-center">
                <span className="text-emerald-800 font-semibold">Số dư Quỹ Voucher hiện tại:</span>
                <span className="font-black text-emerald-700 text-sm">
                  {fundBalance.toLocaleString('vi-VN')}đ
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Chọn nhanh mức nạp</label>
                <div className="grid grid-cols-4 gap-2">
                  {[1000000, 5000000, 10000000, 50000000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTopupAmount(val)}
                      className={`py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                        topupAmount === val
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      {val >= 1000000 ? `${val / 1000000}Tr` : val}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Số tiền nạp (VNĐ)</label>
                <input
                  type="number"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-emerald-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  placeholder="Nhập số tiền..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Ghi chú ngân sách (tùy chọn)</label>
                <input
                  type="text"
                  value={topupNote}
                  onChange={(e) => setTopupNote(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  placeholder="VD: Cấp ngân sách chiến dịch Sale Tháng 12..."
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTopupModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isTopupSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                >
                  {isTopupSubmitting ? 'Đang nạp...' : 'Xác nhận nạp quỹ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
