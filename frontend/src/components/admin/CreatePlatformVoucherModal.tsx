import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../../config/api.config'
import { VoucherBreakEvenCard } from './vouchers/VoucherBreakEvenCard'

interface CreatePlatformVoucherModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
  triggerAuditLog: (action: string) => Promise<void>
  platformFundBalance: number
  unallocatedFund?: number
  commissionRate?: number
}

export const CreatePlatformVoucherModal: React.FC<CreatePlatformVoucherModalProps> = ({
  isOpen,
  onClose,
  onCreated,
  triggerAuditLog,
  platformFundBalance,
  unallocatedFund,
  commissionRate,
}) => {
  const [newVoucherCode, setNewVoucherCode] = useState('')
  const [newVoucherName, setNewVoucherName] = useState('')
  const [category, setCategory] = useState<'DISCOUNT' | 'FREESHIP'>('DISCOUNT')
  const [applyScope, setApplyScope] = useState<'ALL_SHOPS' | 'FREESHIP_XTRA_ONLY'>('ALL_SHOPS')
  const [discountType, setDiscountType] = useState<'fixed' | 'percentage'>('fixed')
  const [newVoucherDiscount, setNewVoucherDiscount] = useState<number | ''>('')
  const [maxDiscount, setMaxDiscount] = useState<number | ''>('')
  const [minSpend, setMinSpend] = useState<number | ''>(0)
  const [usageLimit, setUsageLimit] = useState<number | ''>(1000)
  const [monthlyUserLimit, setMonthlyUserLimit] = useState<number | ''>('')
  const [budgetLimit, setBudgetLimit] = useState<number | ''>('')
  const [validDays, setValidDays] = useState<number>(30)
  const [isClaimable, setIsClaimable] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fetchedRate, setFetchedRate] = useState<number>(0)

  useEffect(() => {
    if (!isOpen || (commissionRate !== undefined && commissionRate > 0)) return
    let active = true
    fetch(`${API_BASE_URL}/payments/commission-rate`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          const r = Number(data.rate ?? data.commissionRate ?? data.value ?? 0)
          if (r > 0) setFetchedRate(r)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOpen, commissionRate])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  const effectiveCommissionRate =
    commissionRate !== undefined && commissionRate > 0 ? commissionRate : fetchedRate

  const isXtraFreeship = category === 'FREESHIP' && applyScope === 'FREESHIP_XTRA_ONLY'
  const availableToAllocate = Math.max(0, unallocatedFund ?? platformFundBalance)
  const numericBudget = budgetLimit !== '' ? Number(budgetLimit) : 0
  const isExceedingFund = !isXtraFreeship && numericBudget > 0 && numericBudget > availableToAllocate

  const handleCategoryChange = (nextCategory: 'DISCOUNT' | 'FREESHIP') => {
    setCategory(nextCategory)
    if (nextCategory === 'FREESHIP') {
      setDiscountType('fixed')
      setApplyScope('ALL_SHOPS')
      setNewVoucherDiscount(15000)
      setMaxDiscount('')
      setMonthlyUserLimit('')
    } else {
      setApplyScope('ALL_SHOPS')
      setNewVoucherDiscount('')
      setMonthlyUserLimit('')
    }
  }

  const handleScopeChange = (nextScope: 'ALL_SHOPS' | 'FREESHIP_XTRA_ONLY') => {
    setApplyScope(nextScope)
    if (category === 'FREESHIP' && discountType === 'fixed') {
      setNewVoucherDiscount(nextScope === 'FREESHIP_XTRA_ONLY' ? 35000 : 15000)
    }
    setMonthlyUserLimit(nextScope === 'FREESHIP_XTRA_ONLY' ? 6 : '')
  }

  const resetForm = () => {
    setNewVoucherCode('')
    setNewVoucherName('')
    setCategory('DISCOUNT')
    setApplyScope('ALL_SHOPS')
    setDiscountType('fixed')
    setNewVoucherDiscount('')
    setMaxDiscount('')
    setMinSpend(0)
    setUsageLimit(1000)
    setMonthlyUserLimit('')
    setBudgetLimit('')
    setValidDays(30)
    setIsClaimable(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const code = newVoucherCode.trim().toUpperCase()
    const discountVal = Number(newVoucherDiscount)
    const minSpendVal = Number(minSpend) || 0
    const limitVal = Number(usageLimit) || 1
    const budgetVal = budgetLimit !== '' ? Number(budgetLimit) : null
    const maxDiscVal = discountType === 'percentage' && maxDiscount !== '' ? Number(maxDiscount) : null

    if (!code) {
      alert('Vui lòng nhập Mã Voucher!')
      return
    }
    if (discountVal <= 0) {
      alert('Mức giảm phải lớn hơn 0!')
      return
    }
    if (discountType === 'percentage' && discountVal > 100) {
      alert('Phần trăm giảm không được vượt quá 100%!')
      return
    }
    if (budgetVal !== null && budgetVal <= 0) {
      alert('Ngân sách tối đa (VNĐ) phải lớn hơn 0 hoặc để trống!')
      return
    }
    if (!isXtraFreeship && budgetVal !== null && budgetVal > availableToAllocate) {
      alert(
        `Ngân sách cấp cho mã (${budgetVal.toLocaleString('vi-VN')}đ) vượt quá số dư Quỹ Sàn chưa phân bổ (${availableToAllocate.toLocaleString('vi-VN')}đ). Vui lòng giảm hạn mức hoặc nạp thêm Quỹ Sàn trước!`,
      )
      return
    }

    setIsSubmitting(true)
    try {
      const defaultName =
        category === 'FREESHIP'
          ? applyScope === 'FREESHIP_XTRA_ONLY'
            ? `Freeship Xtra Giảm ${discountVal.toLocaleString('vi-VN')}đ`
            : `Freeship Toàn Sàn Giảm ${discountVal.toLocaleString('vi-VN')}đ`
          : isClaimable
            ? 'Voucher Săn Giờ Vàng ZeroMall'
            : 'Voucher Khuyến Mãi Toàn Sàn'

      const res = await fetch(`${API_BASE_URL}/discounts?shopId=PLATFORM`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newVoucherName.trim() || defaultName,
          code,
          type: discountType,
          category,
          applyScope: category === 'FREESHIP' ? applyScope : 'ALL_SHOPS',
          value: discountVal,
          maxDiscount: maxDiscVal,
          minSpend: minSpendVal,
          usageLimit: limitVal,
          monthlyUserLimit:
            monthlyUserLimit !== '' && Number(monthlyUserLimit) > 0
              ? Math.floor(Number(monthlyUserLimit))
              : null,
          budgetLimit: budgetVal,
          isClaimable: Boolean(isClaimable),
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 86400000 * validDays).toISOString(),
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.message || 'Không thể tạo voucher')
      }

      const scopeLabel =
        category === 'FREESHIP'
          ? applyScope === 'FREESHIP_XTRA_ONLY'
            ? 'Freeship Xtra (ZMX chịu)'
            : 'Freeship Toàn Sàn (Quỹ Sàn)'
          : 'Giảm giá đơn hàng (Quỹ Sàn)'
      const budgetText = budgetVal ? `, Ngân sách: ${budgetVal.toLocaleString('vi-VN')}đ` : ''
      await triggerAuditLog(
        `Admin tạo voucher "${code}" [${scopeLabel}] giảm ${
          discountType === 'percentage' ? `${discountVal}%` : `${discountVal.toLocaleString('vi-VN')}đ`
        } (${limitVal} lượt${budgetText})`,
      )
      resetForm()
      onCreated()
      onClose()
      alert('Tạo voucher thành công!')
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs text-slate-800"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <span>🎟️</span> Tạo Voucher Toàn Sàn Mới
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Đồng bộ trực tiếp xuống giỏ hàng &amp; sổ cái kiểm soát ngân sách
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold text-lg p-1 rounded-lg hover:bg-slate-200/60 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-left">
          {/* Bước 1: Chọn loại ưu đãi */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
              1. Chọn loại ưu đãi
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleCategoryChange('DISCOUNT')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  category === 'DISCOUNT'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <span>🎁</span> Giảm Giá Đơn Hàng
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Trừ vào Quỹ Voucher Sàn
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleCategoryChange('FREESHIP')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  category === 'FREESHIP'
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <span>🚚</span> Miễn Phí Vận Chuyển
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tùy chọn Toàn Sàn hoặc Freeship Xtra
                </p>
              </button>
            </div>
          </div>

          {/* Nếu là Freeship: Chọn phạm vi Shop áp dụng */}
          {category === 'FREESHIP' && (
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
                2. Phạm vi Shop được áp dụng Freeship
              </label>
              <div className="space-y-2">
                <label
                  onClick={() => handleScopeChange('ALL_SHOPS')}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    applyScope === 'ALL_SHOPS'
                      ? 'border-emerald-600 bg-emerald-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="freeshipScope"
                    checked={applyScope === 'ALL_SHOPS'}
                    onChange={() => handleScopeChange('ALL_SHOPS')}
                    className="mt-0.5 accent-emerald-600"
                  />
                  <div className="text-xs">
                    <div className="font-black text-slate-800">🌐 Toàn Sàn (Tất cả Shop)</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Áp dụng cho mọi shop (gợi ý giảm 15.000đ). Trừ vào Quỹ Voucher Sàn • ZMX vẫn nhận đủ 100% cước gốc.
                    </p>
                  </div>
                </label>

                <label
                  onClick={() => handleScopeChange('FREESHIP_XTRA_ONLY')}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    applyScope === 'FREESHIP_XTRA_ONLY'
                      ? 'border-teal-600 bg-teal-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="freeshipScope"
                    checked={applyScope === 'FREESHIP_XTRA_ONLY'}
                    onChange={() => handleScopeChange('FREESHIP_XTRA_ONLY')}
                    className="mt-0.5 accent-teal-600"
                  />
                  <div className="text-xs">
                    <div className="font-black text-slate-800">🚚 Freeship Xtra (Chỉ Shop đã đăng ký gói 7%)</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Gợi ý giảm tối đa 35.000đ. Bù từ phí dịch vụ 7% (tối đa 30k/SP) thu của Shop chảy về ZMX Express • Không trừ Quỹ Sàn.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Thông tin chi tiết (2 cột gọn gàng) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Mã Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder={category === 'FREESHIP' ? (isXtraFreeship ? 'FREESHIP35K' : 'FREESHIP15K') : 'ZEROMALL20K'}
                value={newVoucherCode}
                onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-black text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Tên hiển thị cho khách</label>
              <input
                type="text"
                placeholder={
                  category === 'FREESHIP'
                    ? isXtraFreeship
                      ? 'Freeship Xtra Giảm 35K'
                      : 'Freeship Toàn Sàn 15K'
                    : 'Voucher Khuyến Mãi Toàn Sàn'
                }
                value={newVoucherName}
                onChange={(e) => setNewVoucherName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Mức Giảm <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-1.5">
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'fixed' | 'percentage')}
                  className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <option value="fixed">VNĐ</option>
                  <option value="percentage">%</option>
                </select>
                <input
                  type="number"
                  placeholder={discountType === 'percentage' ? 'VD: 10' : 'VD: 20000'}
                  value={newVoucherDiscount}
                  onChange={(e) => setNewVoucherDiscount(e.target.value ? Number(e.target.value) : '')}
                  className="flex-1 min-w-0 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-emerald-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>

            {discountType === 'percentage' ? (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Giảm Tối Đa (VNĐ)</label>
                <input
                  type="number"
                  placeholder="VD: 50000"
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Đơn Tối Thiểu (VNĐ)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={minSpend}
                  onChange={(e) => setMinSpend(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            )}

            {discountType === 'percentage' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Đơn Tối Thiểu (VNĐ)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={minSpend}
                  onChange={(e) => setMinSpend(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <VoucherBreakEvenCard
                commissionRate={effectiveCommissionRate}
                category={category}
                isXtraFreeship={isXtraFreeship}
                discountType={discountType}
                discountValue={Number(newVoucherDiscount) || 0}
                maxDiscount={
                  discountType === 'percentage' && maxDiscount !== '' ? Number(maxDiscount) : null
                }
                minSpend={Number(minSpend) || 0}
                onApplyMinSpend={(val) => setMinSpend(val)}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-emerald-700">
                  {isXtraFreeship ? 'Hạn Mức Theo Dõi ZMX (VNĐ)' : 'Ngân Sách Cấp Từ Quỹ Sàn (VNĐ)'}
                </label>
                {!isXtraFreeship && availableToAllocate > 0 && (
                  <button
                    type="button"
                    onClick={() => setBudgetLimit(availableToAllocate)}
                    className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    Dùng tối đa ({availableToAllocate.toLocaleString('vi-VN')}đ)
                  </button>
                )}
              </div>
              <input
                type="number"
                placeholder="VD: 20000000"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value ? Number(e.target.value) : '')}
                className={`w-full px-3 py-2 border rounded-xl text-xs font-black focus:outline-none focus:bg-white ${
                  isExceedingFund
                    ? 'bg-rose-50 border-rose-400 text-rose-700 focus:border-rose-500'
                    : 'bg-emerald-50/40 border-emerald-200 text-emerald-800 focus:border-emerald-600'
                }`}
              />
              {isExceedingFund ? (
                <p className="text-[10px] text-rose-600 font-bold">
                  Vượt quỹ chưa phân bổ ({availableToAllocate.toLocaleString('vi-VN')}đ). Hãy giảm hạn mức hoặc nạp thêm Quỹ Sàn!
                </p>
              ) : (
                <p className="text-[10px] text-slate-500">
                  {isXtraFreeship
                    ? 'Không trừ vào Quỹ Sàn (bù từ phí 7% Shop).'
                    : `Quỹ chưa phân bổ: ${availableToAllocate.toLocaleString('vi-VN')}đ / Số dư két: ${platformFundBalance.toLocaleString('vi-VN')}đ`}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Số Lượt Dùng Tối Đa</label>
              <input
                type="number"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-teal-700">Số Lượt / Khách / Tháng</label>
              <input
                type="number"
                placeholder="VD: 6 (trống = 1 lần/khách)"
                value={monthlyUserLimit}
                onChange={(e) => setMonthlyUserLimit(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 bg-teal-50/40 border border-teal-200 rounded-xl text-xs font-bold text-teal-800 focus:outline-none focus:border-teal-600 focus:bg-white"
              />
              <p className="text-[10px] text-slate-500">
                Làm mới mỗi đầu tháng (chuẩn Freeship Xtra: 6 lượt/tháng).
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Thời Hạn Hiệu Lực</label>
              <select
                value={validDays}
                onChange={(e) => setValidDays(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white cursor-pointer"
              >
                <option value={7}>7 Ngày</option>
                <option value={14}>14 Ngày</option>
                <option value={30}>30 Ngày</option>
                <option value={90}>3 Tháng</option>
                <option value={365}>1 Năm</option>
              </select>
            </div>
          </div>

          {/* Tùy chọn Giờ Vàng FCFS */}
          <label className="flex items-center gap-2.5 p-3 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={isClaimable}
              onChange={(e) => setIsClaimable(e.target.checked)}
              className="accent-amber-600 w-4 h-4"
            />
            <div>
              <span className="font-black text-amber-900">⚡ Phát hành dạng Săn Giờ Vàng (FCFS)</span>
              <p className="text-[11px] text-amber-800/80">
                Hiện lên banner Giờ Vàng để khách bấm &quot;Lưu Vào Ví&quot; trước khi thanh toán.
              </p>
            </div>
          </label>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 rounded-xl text-white text-xs font-black cursor-pointer transition disabled:opacity-50 ${
                category === 'FREESHIP' && isXtraFreeship
                  ? 'bg-teal-600 hover:bg-teal-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isSubmitting
                ? 'Đang tạo...'
                : category === 'FREESHIP'
                  ? 'Tạo Mã Freeship'
                  : 'Tạo Voucher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
