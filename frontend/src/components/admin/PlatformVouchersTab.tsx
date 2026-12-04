import React, { useState, useMemo } from 'react'
import { API_BASE_URL } from '../../config/api.config'

interface PlatformVouchersTabProps {
  platformVouchers: any[]
  fetchVouchers: () => void
  triggerAuditLog: (action: string) => Promise<void>
}

export const PlatformVouchersTab: React.FC<PlatformVouchersTabProps> = ({
  platformVouchers,
  fetchVouchers,
  triggerAuditLog,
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
  const [budgetLimit, setBudgetLimit] = useState<number | ''>('')
  const [validDays, setValidDays] = useState<number>(30)
  const [isClaimable, setIsClaimable] = useState<boolean>(false)
  const [filterType, setFilterType] = useState<'ALL' | 'FREESHIP' | 'GOLDEN_HOUR' | 'PUBLIC' | 'GOODWILL'>('ALL')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Tổng hợp nhanh ngân sách Quỹ Voucher Sàn & Quỹ Freeship Xtra
  const budgetOverview = useMemo(() => {
    const platformList = platformVouchers.filter(
      (v) => !(v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY'),
    )
    const xtraList = platformVouchers.filter(
      (v) => v.category === 'FREESHIP' && v.applyScope === 'FREESHIP_XTRA_ONLY',
    )

    const calc = (list: any[]) => {
      const allocated = list.reduce((s, v) => s + (v.budgetLimit ? Number(v.budgetLimit) : 0), 0)
      const used = list.reduce((s, v) => s + Number(v.budgetUsed || 0), 0)
      const remaining = list.reduce(
        (s, v) => s + (v.budgetLimit ? Math.max(0, Number(v.budgetLimit) - Number(v.budgetUsed || 0)) : 0),
        0,
      )
      const pct = allocated > 0 ? Math.min(100, Math.round((used / allocated) * 1000) / 10) : 0
      return { allocated, used, remaining, pct, count: list.length }
    }

    const lowAlerts = platformVouchers.filter((v) => {
      const expired = new Date(v.endDate).getTime() < Date.now()
      if (expired) return false
      if (v.budgetLimit && Number(v.budgetLimit) > 0) {
        return Number(v.budgetUsed || 0) / Number(v.budgetLimit) >= 0.9
      }
      return (v.usedCount || 0) / Math.max(1, v.usageLimit || 1) >= 0.9
    })

    return {
      platformFund: calc(platformList),
      xtraFund: calc(xtraList),
      lowAlertCount: lowAlerts.length,
    }
  }, [platformVouchers])

  const filteredVouchers = useMemo(() => {
    if (filterType === 'FREESHIP') {
      return platformVouchers.filter((v) => v.category === 'FREESHIP')
    }
    if (filterType === 'GOODWILL') {
      return platformVouchers.filter((v) => Boolean(v.targetUserId))
    }
    if (filterType === 'GOLDEN_HOUR') {
      return platformVouchers.filter((v) => v.isClaimable && !v.targetUserId)
    }
    if (filterType === 'PUBLIC') {
      return platformVouchers.filter((v) => !v.isClaimable && !v.targetUserId)
    }
    return platformVouchers
  }, [platformVouchers, filterType])

  const handleCategoryChange = (nextCategory: 'DISCOUNT' | 'FREESHIP') => {
    setCategory(nextCategory)
    if (nextCategory === 'FREESHIP') {
      setDiscountType('fixed')
      setApplyScope('FREESHIP_XTRA_ONLY')
      setNewVoucherDiscount(35000)
      setMaxDiscount('')
    } else {
      setApplyScope('ALL_SHOPS')
      setNewVoucherDiscount('')
    }
  }

  const handleScopeChange = (nextScope: 'ALL_SHOPS' | 'FREESHIP_XTRA_ONLY') => {
    setApplyScope(nextScope)
    if (category === 'FREESHIP' && discountType === 'fixed') {
      setNewVoucherDiscount(nextScope === 'FREESHIP_XTRA_ONLY' ? 35000 : 15000)
    }
  }

  const handleCreateVoucher = async () => {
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
      alert('Ngân sách tiền (VNĐ) phải lớn hơn 0 hoặc để trống!')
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
        `Admin tạo voucher "${code}" [${scopeLabel}] giảm ${discountType === 'percentage' ? `${discountVal}%` : `${discountVal.toLocaleString('vi-VN')}đ`} (${limitVal} lượt${budgetText})`,
      )
      fetchVouchers()
      setNewVoucherCode('')
      setNewVoucherName('')
      setNewVoucherDiscount(category === 'FREESHIP' ? (applyScope === 'FREESHIP_XTRA_ONLY' ? 35000 : 15000) : '')
      setMaxDiscount('')
      setBudgetLimit('')
      setMinSpend(0)
      alert('Tạo voucher toàn sàn thành công!')
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    } finally {
      setIsSubmitting(false)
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

  return (
    <div className="space-y-6">
      {/* TÓM TẮT QUỸ NGÂN SÁCH VOUCHER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-wider">
              Quỹ Voucher Sàn (Đã cấp)
            </span>
            <span className="text-xs font-bold text-slate-400">{budgetOverview.platformFund.count} mã</span>
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">
            {budgetOverview.platformFund.allocated.toLocaleString('vi-VN')}đ
          </p>
          <div className="mt-2">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
              <span>Đã chi: {budgetOverview.platformFund.used.toLocaleString('vi-VN')}đ</span>
              <span>Còn: {budgetOverview.platformFund.remaining.toLocaleString('vi-VN')}đ ({Math.max(0, 100 - budgetOverview.platformFund.pct).toFixed(1)}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${budgetOverview.platformFund.pct >= 90 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                style={{ width: `${budgetOverview.platformFund.pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-3xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-teal-700 uppercase tracking-wider">
              Quỹ Freeship Xtra (ZMX Express)
            </span>
            <span className="text-xs font-bold text-slate-400">{budgetOverview.xtraFund.count} mã</span>
          </div>
          <p className="text-xl font-black text-teal-700 mt-1">
            {budgetOverview.xtraFund.used.toLocaleString('vi-VN')}đ
            <span className="text-xs font-bold text-slate-400 ml-1">
              / {budgetOverview.xtraFund.allocated > 0 ? `${budgetOverview.xtraFund.allocated.toLocaleString('vi-VN')}đ` : 'Không giới hạn'}
            </span>
          </p>
          <p className="text-[10px] text-slate-500 font-medium mt-2">
            Bù trực tiếp từ phí % Freeship Xtra thu của Shop đăng ký (không trừ Quỹ Sàn).
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-amber-700 uppercase tracking-wider">
              Cảnh Báo Ngân Sách (&lt; 10%)
            </span>
            <span className="text-base">{budgetOverview.lowAlertCount > 0 ? '🚨' : '✅'}</span>
          </div>
          <p className={`text-xl font-black mt-1 ${budgetOverview.lowAlertCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {budgetOverview.lowAlertCount} mã sắp hết / đã hết
          </p>
          <p className="text-[10px] text-slate-500 font-medium mt-1">
            Khi vượt ngân sách còn lại, hệ thống tự báo hết và khóa áp dụng.
          </p>
        </div>
      </div>

      {/* CARD 1: FORM CẤU HÌNH VOUCHER TOÀN SÀN */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-3xs space-y-5">
        {/* Header & Switchers */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
              <span>🎟️</span> Quản Lý Voucher Toàn Sàn & Freeship
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Cấu hình ngân sách tối đa (VNĐ), loại ưu đãi và điều kiện Shop áp dụng — 100% đồng bộ xuống giỏ hàng
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Loại Voucher: Giảm giá đơn hàng vs Freeship */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => handleCategoryChange('DISCOUNT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  category === 'DISCOUNT'
                    ? 'bg-emerald-600 text-white shadow-3xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🎁 Giảm Giá Đơn
              </button>
              <button
                type="button"
                onClick={() => handleCategoryChange('FREESHIP')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  category === 'FREESHIP'
                    ? 'bg-teal-600 text-white shadow-3xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🚚 Freeship
              </button>
            </div>

            {/* Hình thức: Giờ Vàng vs Công Khai */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setIsClaimable(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  !isClaimable
                    ? 'bg-slate-900 text-white shadow-3xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🏷️ Công Khai
              </button>
              <button
                type="button"
                onClick={() => setIsClaimable(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isClaimable
                    ? 'bg-amber-600 text-white shadow-3xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ⚡ Giờ Vàng FCFS
              </button>
            </div>
          </div>
        </div>

        {/* Nếu chọn FREESHIP: Chọn phạm vi Shop áp dụng */}
        {category === 'FREESHIP' && (
          <div className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-teal-900">
              <p className="font-black">Phạm vi Shop được áp dụng mã Freeship:</p>
              <p className="text-[11px] text-teal-700 mt-0.5">
                {applyScope === 'FREESHIP_XTRA_ONLY'
                  ? '🚚 Chỉ Shop đã đăng ký Freeship Xtra — chi phí giảm ship do ZMX Express chịu (bù từ phí % Freeship Xtra).'
                  : '🌐 Áp dụng Toàn Sàn (kể cả Shop chưa đăng ký Xtra) — chi phí giảm ship trừ vào Quỹ Voucher Sàn, ZMX vẫn nhận đủ cước gốc.'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-teal-200 shrink-0">
              <button
                type="button"
                onClick={() => handleScopeChange('FREESHIP_XTRA_ONLY')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  applyScope === 'FREESHIP_XTRA_ONLY'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Chỉ Shop Xtra (35k)
              </button>
              <button
                type="button"
                onClick={() => handleScopeChange('ALL_SHOPS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  applyScope === 'ALL_SHOPS'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Toàn Sàn (15k)
              </button>
            </div>
          </div>
        )}

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          {/* Mã Voucher */}
          <div className="md:col-span-2 space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Mã Code <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder={category === 'FREESHIP' ? 'FREESHIP35K' : 'ZEROMALL20K'}
              value={newVoucherCode}
              onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-black text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
            />
          </div>

          {/* Kiểu giảm + Mức giảm */}
          <div className="md:col-span-3 space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Mức Giảm <span className="text-rose-500">*</span>
            </label>
            <div className="flex gap-1.5">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'fixed' | 'percentage')}
                className="px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
              >
                <option value="fixed">VNĐ</option>
                <option value="percentage">%</option>
              </select>
              <input
                type="number"
                placeholder={discountType === 'percentage' ? 'VD: 10' : 'VD: 35000'}
                value={newVoucherDiscount}
                onChange={(e) => setNewVoucherDiscount(e.target.value ? Number(e.target.value) : '')}
                className="flex-1 min-w-0 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-emerald-700 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
              />
            </div>
          </div>

          {/* Giảm tối đa (nếu chọn %) hoặc Đơn tối thiểu */}
          {discountType === 'percentage' ? (
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
                Giảm Tối Đa (đ)
              </label>
              <input
                type="number"
                placeholder="VD: 50000"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
              />
            </div>
          ) : (
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
                Đơn Tối Thiểu
              </label>
              <input
                type="number"
                placeholder="0₫"
                value={minSpend}
                onChange={(e) => setMinSpend(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
              />
            </div>
          )}

          {/* Ngân sách tiền tối đa (VNĐ) */}
          <div className="md:col-span-2 space-y-1.5 text-left">
            <label className="text-xs font-black text-emerald-700 uppercase tracking-wider">
              Quỹ Ngân Sách (đ)
            </label>
            <input
              type="number"
              placeholder="VD: 5000000"
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2.5 bg-emerald-50/40 border border-emerald-200 rounded-xl text-xs font-black text-emerald-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
            />
          </div>

          {/* Số lượt dùng tối đa */}
          <div className="md:col-span-1 space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Số Lượt
            </label>
            <input
              type="number"
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
            />
          </div>

          {/* Hiệu lực */}
          <div className="md:col-span-2 space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Hiệu Lực
            </label>
            <select
              value={validDays}
              onChange={(e) => setValidDays(Number(e.target.value))}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs cursor-pointer"
            >
              <option value={7}>7 Ngày</option>
              <option value={14}>14 Ngày</option>
              <option value={30}>30 Ngày</option>
              <option value={90}>3 Tháng</option>
              <option value={365}>1 Năm</option>
            </select>
          </div>
        </div>

        {/* Hàng 2: Đơn tối thiểu (nếu chọn %) + Tên chiến dịch + Nút Tạo */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end pt-1">
          {discountType === 'percentage' && (
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-500">Đơn Tối Thiểu (đ)</label>
              <input
                type="number"
                placeholder="0₫"
                value={minSpend}
                onChange={(e) => setMinSpend(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
              />
            </div>
          )}

          <div className={`${discountType === 'percentage' ? 'md:col-span-7' : 'md:col-span-9'} space-y-1.5 text-left`}>
            <label className="text-xs font-bold text-slate-500">
              Tên Chiến Dịch / Mô Tả (hiển thị cho người mua)
            </label>
            <input
              type="text"
              placeholder={
                category === 'FREESHIP'
                  ? applyScope === 'FREESHIP_XTRA_ONLY'
                    ? 'Miễn Phí Vận Chuyển Freeship Xtra (Giảm tối đa 35K)'
                    : 'Miễn Phí Vận Chuyển Toàn Sàn (Giảm tối đa 15K)'
                  : 'Voucher Khuyến Mãi Toàn Sàn ZeroMall'
              }
              value={newVoucherName}
              onChange={(e) => setNewVoucherName(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600 focus:bg-white shadow-3xs"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleCreateVoucher}
              className={`w-full py-2.5 px-4 text-white font-black rounded-xl text-xs cursor-pointer shadow-3xs transition-all flex items-center justify-center gap-2 ${
                category === 'FREESHIP'
                  ? 'bg-teal-600 hover:bg-teal-700'
                  : isClaimable
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
              } disabled:opacity-50`}
            >
              <span>{category === 'FREESHIP' ? '🚚' : isClaimable ? '⚡' : '✨'}</span>
              <span>
                {isSubmitting
                  ? 'Đang tạo...'
                  : category === 'FREESHIP'
                    ? 'Tạo Mã Freeship'
                    : isClaimable
                      ? 'Tạo Voucher Giờ Vàng'
                      : 'Tạo Voucher Sàn'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* CARD 2: BẢNG DANH SÁCH VOUCHER TOÀN SÀN */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-3xs overflow-hidden">
        {/* Table Filter Header */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Danh Sách Voucher Sàn & Tiến Độ Quỹ
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
              {filteredVouchers.length} mã
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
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
              onClick={() => setFilterType('GOLDEN_HOUR')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'GOLDEN_HOUR' ? 'bg-white text-amber-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              ⚡ Giờ Vàng ({platformVouchers.filter((v) => v.isClaimable && !v.targetUserId).length})
            </button>
            <button
              onClick={() => setFilterType('PUBLIC')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'PUBLIC' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🏷️ Công Khai ({platformVouchers.filter((v) => !v.isClaimable && !v.targetUserId).length})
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
                <th className="py-3.5 px-5">Mã Voucher & Tên</th>
                <th className="py-3.5 px-4">Phân Loại & Nguồn Quỹ</th>
                <th className="py-3.5 px-5 text-right">Mức Giảm & Điều Kiện</th>
                <th className="py-3.5 px-5 min-w-[200px]">Tiến Độ Ngân Sách & Lượt</th>
                <th className="py-3.5 px-5 text-center min-w-[120px]">Hạn Sử Dụng</th>
                <th className="py-3.5 px-5 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    Chưa có voucher nào trong danh mục này.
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
                      {/* Cột 1: Mã Code & Tên */}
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

                      {/* Cột 2: Phân Loại & Nguồn Quỹ */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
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
                              ⚡ Giờ Vàng FCFS · Quỹ Sàn
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-bold text-[10px]">
                              🏷️ Giảm Giá Sàn · Quỹ Sàn
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Cột 3: Mức Giảm */}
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

                      {/* Cột 4: Tiến Độ Ngân Sách & Lượt Dùng */}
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

                      {/* Cột 5: Hạn Sử Dụng */}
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

                      {/* Cột 6: Thao Tác */}
                      <td className="py-3.5 px-5 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteVoucher(v)}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg font-bold text-xs cursor-pointer border border-slate-200 hover:border-rose-200 transition shadow-3xs"
                          title="Xóa voucher"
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
