import React, { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../config/api.config'

interface PlatformVoucherModalProps {
  isOpen: boolean
  onClose: () => void
  userId?: string
  onVoucherClaimed?: (voucherId: string) => void
  selectedShippingVoucher?: string
  selectedOrderVoucher?: string
  onSelectVouchers?: (shippingVoucher: string, orderVoucher: string) => void
  hasFreeshipXtraEligible?: boolean
  baseShippingFee?: number
  // Hỗ trợ backward compatibility
  selectedVoucher?: string
  onSelectVoucher?: (voucherCode: string) => void
  itemsTotal: number
  platformVouchers: any[]
  formatPrice: (price: number) => string
}

const computeEstimatedDiscount = (v: any, baseAmount: number): number => {
  if (!v || baseAmount <= 0) return 0
  let disc =
    v.type === 'percentage'
      ? Math.round(baseAmount * (Number(v.value || 0) / 100))
      : Number(v.value || 0)
  if (v.maxDiscount && Number(v.maxDiscount) > 0) {
    disc = Math.min(disc, Number(v.maxDiscount))
  }
  return Math.min(baseAmount, Math.max(0, disc))
}

const getVoucherBudgetState = (v: any, estimatedDiscount: number) => {
  const usageLimit = Math.max(1, Number(v.usageLimit || 1))
  const usedCount = Number(v.usedCount || 0)
  const usagePercent = Math.min(100, Math.round((usedCount / usageLimit) * 100))

  const hasBudgetLimit =
    v.budgetLimit !== null && v.budgetLimit !== undefined && Number(v.budgetLimit) > 0
  const budgetLimit = hasBudgetLimit ? Number(v.budgetLimit) : 0
  const budgetUsed = Number(v.budgetUsed || 0)
  const budgetRemaining = hasBudgetLimit ? Math.max(0, budgetLimit - budgetUsed) : null

  const budgetPercent = hasBudgetLimit
    ? Math.min(100, Math.round((budgetUsed / budgetLimit) * 100))
    : usagePercent

  const percentUsed = hasBudgetLimit ? Math.max(budgetPercent, usagePercent) : usagePercent
  const isBudgetShort =
    hasBudgetLimit &&
    (budgetRemaining! <= 0 || (estimatedDiscount > 0 && budgetRemaining! < estimatedDiscount))
  const isUsageExhausted = usedCount >= usageLimit
  const isExhausted = Boolean(v.isExhausted) || isUsageExhausted || isBudgetShort
  const isLowBudget = !isExhausted && percentUsed >= 90

  return {
    hasBudgetLimit,
    budgetRemaining,
    percentUsed,
    isBudgetShort,
    isUsageExhausted,
    isExhausted,
    isLowBudget,
  }
}

export const PlatformVoucherModal: React.FC<PlatformVoucherModalProps> = ({
  isOpen,
  onClose,
  userId,
  onVoucherClaimed,
  selectedShippingVoucher,
  selectedOrderVoucher,
  onSelectVouchers,
  hasFreeshipXtraEligible = false,
  baseShippingFee = 0,
  selectedVoucher,
  onSelectVoucher,
  itemsTotal,
  platformVouchers,
  formatPrice,
}) => {
  const [inputCode, setInputCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const [claimingId, setClaimingId] = useState<string | null>(null)
  const [locallyClaimedIds, setLocallyClaimedIds] = useState<string[]>([])

  const [tempShipping, setTempShipping] = useState<string>('none')
  const [tempOrder, setTempOrder] = useState<string>('none')

  useEffect(() => {
    if (isOpen) {
      const initShipping = selectedShippingVoucher || 'none'
      const initOrder =
        selectedOrderVoucher || (selectedVoucher && selectedVoucher !== 'none' ? selectedVoucher : 'none')
      setTempShipping(initShipping)
      setTempOrder(initOrder)
      setInputCode('')
      setCodeError(null)
    }
  }, [isOpen, selectedShippingVoucher, selectedOrderVoucher, selectedVoucher])

  if (!isOpen) return null

  const shippingVouchers = platformVouchers.filter((v) => v.category === 'FREESHIP')
  const orderVouchers = platformVouchers.filter((v) => v.category !== 'FREESHIP')

  const claimVoucherNow = async (v: any, isShipping: boolean, autoSelect: boolean) => {
    if (!userId) {
      setCodeError('Vui lòng đăng nhập để lưu và sử dụng mã giảm giá này!')
      return false
    }
    setClaimingId(v.id)
    setCodeError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/discounts/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, voucherId: v.id }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setCodeError(data?.message || `Không thể lưu mã "${v.code}" vào ví!`)
        return false
      }
      setLocallyClaimedIds((prev) => (prev.includes(v.id) ? prev : [...prev, v.id]))
      onVoucherClaimed?.(v.id)
      if (autoSelect) {
        if (isShipping) {
          setTempShipping(v.code)
        } else {
          setTempOrder(v.code)
        }
      }
      return true
    } catch (err) {
      console.error('Error claiming voucher in modal:', err)
      setCodeError('Lỗi kết nối khi lưu voucher vào ví!')
      return false
    } finally {
      setClaimingId(null)
    }
  }

  const handleApplyCode = async () => {
    setCodeError(null)
    const code = inputCode.trim().toUpperCase()
    if (!code) return

    const matched = platformVouchers.find((v) => String(v.code || '').toUpperCase() === code)
    if (!matched) {
      setCodeError('Mã giảm giá không tồn tại hoặc đã hết hạn!')
      return
    }

    const isFreeship = matched.category === 'FREESHIP'
    const isXtraOnly = matched.applyScope === 'FREESHIP_XTRA_ONLY'
    if (isFreeship && isXtraOnly && !hasFreeshipXtraEligible) {
      setCodeError('Mã Freeship Xtra chỉ áp dụng cho sản phẩm thuộc Shop đã đăng ký Freeship Xtra!')
      return
    }
    if (itemsTotal < (matched.minSpend || 0)) {
      setCodeError(`Đơn hàng chưa đạt mức tối thiểu ${formatPrice(matched.minSpend || 0)}!`)
      return
    }
    const estDisc = computeEstimatedDiscount(matched, isFreeship ? baseShippingFee : itemsTotal)
    const state = getVoucherBudgetState(matched, estDisc)
    if (state.isExhausted) {
      setCodeError(
        state.isBudgetShort
          ? `Mã "${matched.code}" đã hết ngân sách khuyến mãi!`
          : `Mã "${matched.code}" đã hết lượt sử dụng!`,
      )
      return
    }
    const isAlreadyClaimed = Boolean(matched.isClaimed) || locallyClaimedIds.includes(matched.id)
    if (matched.isClaimable && !isAlreadyClaimed) {
      const ok = await claimVoucherNow(matched, isFreeship, true)
      if (ok) setInputCode('')
      return
    }

    if (isFreeship) {
      setTempShipping(matched.code)
    } else {
      setTempOrder(matched.code)
    }
    setInputCode('')
  }

  const handleConfirm = () => {
    if (onSelectVouchers) {
      onSelectVouchers(tempShipping, tempOrder)
    } else if (onSelectVoucher) {
      onSelectVoucher(tempOrder !== 'none' ? tempOrder : tempShipping)
    }
    onClose()
  }

  const hasAnySelected = tempShipping !== 'none' || tempOrder !== 'none'

  const renderVoucherCard = (v: any, mode: 'SHIPPING' | 'ORDER') => {
    const isShipping = mode === 'SHIPPING'
    const isXtraOnly = v.applyScope === 'FREESHIP_XTRA_ONLY'
    const isSelected = isShipping
      ? tempShipping === v.code || tempShipping === v.id
      : tempOrder === v.code || tempOrder === v.id

    const isMinSpendMet = itemsTotal >= (v.minSpend || 0)
    const isScopeMet = !isShipping || !isXtraOnly || hasFreeshipXtraEligible
    const isClaimable = Boolean(v.isClaimable)
    const isClaimed = Boolean(v.isClaimed) || locallyClaimedIds.includes(v.id)
    const isClaimingThis = claimingId === v.id

    const estDisc = computeEstimatedDiscount(v, isShipping ? baseShippingFee : itemsTotal)
    const { hasBudgetLimit, percentUsed, isBudgetShort, isExhausted, isLowBudget } =
      getVoucherBudgetState(v, estDisc)

    const needsClaim = isClaimable && !isClaimed && !isExhausted
    const isEligible = isMinSpendMet && isScopeMet && !isExhausted && (!isClaimable || isClaimed)

    const accentBorder = isShipping
      ? isXtraOnly
        ? 'border-teal-500 bg-teal-50/40'
        : 'border-emerald-500 bg-emerald-50/40'
      : 'border-emerald-500 bg-emerald-50/30'

    const accentRadio = isShipping && isXtraOnly
      ? 'bg-teal-600 border-teal-600 text-white'
      : 'bg-emerald-600 border-emerald-600 text-white'

    return (
      <div
        key={v.id}
        onClick={() => {
          if (!isEligible) return
          if (isShipping) {
            setTempShipping(isSelected ? 'none' : v.code)
          } else {
            setTempOrder(isSelected ? 'none' : v.code)
          }
        }}
        className={`p-3.5 border rounded-xl flex items-center justify-between gap-3 transition ${
          isSelected
            ? `${accentBorder} shadow-2xs cursor-pointer`
            : isEligible
              ? 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
              : needsClaim && userId
                ? 'border-amber-200 bg-white'
                : 'border-slate-100 bg-slate-50/80 opacity-60 cursor-not-allowed'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-black shrink-0 border ${
              isShipping
                ? isXtraOnly
                  ? 'bg-teal-50 text-teal-600 border-teal-200'
                  : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                : 'bg-emerald-50 text-emerald-600 border-emerald-200'
            }`}
          >
            {isShipping ? (isXtraOnly ? '🚚' : '🌐') : isClaimable ? '⚡' : '🏷️'}
          </div>
          <div className="text-left text-xs space-y-0.5 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-extrabold text-slate-800">{v.name}</span>
              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">
                {v.code}
              </span>
              {isShipping && isXtraOnly && (
                <span className="bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  Freeship Xtra
                </span>
              )}
              {isShipping && !isXtraOnly && (
                <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  Toàn Sàn
                </span>
              )}
              {isClaimable && (
                <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  Giờ Vàng FCFS
                </span>
              )}
              {isLowBudget && (
                <span className="bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  🔥 Sắp hết
                </span>
              )}
              {isExhausted && (
                <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  Đã hết
                </span>
              )}
            </div>

            <p className={`text-[11px] font-bold ${isShipping && isXtraOnly ? 'text-teal-700' : 'text-emerald-700'}`}>
              {isShipping ? 'Giảm phí ship ' : 'Giảm '}
              {v.type === 'percentage' ? `${v.value}%` : formatPrice(v.value)}
              {v.maxDiscount ? ` (Tối đa ${formatPrice(v.maxDiscount)})` : ''}
            </p>
            <p className="text-[10px] text-slate-500">
              Đơn tối thiểu: {formatPrice(v.minSpend || 0)}
              {isShipping && isXtraOnly && ' • Chỉ áp dụng Shop Freeship Xtra'}
            </p>

            {/* Thanh tiến độ kiểu Shopee (% đã dùng theo ngân sách/lượt) */}
            <div className="pt-1 max-w-xs">
              <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-0.5">
                <span>
                  {isExhausted
                    ? isBudgetShort
                      ? 'Đã hết ngân sách'
                      : 'Đã hết lượt'
                    : isLowBudget
                      ? `🔥 Sắp hết · Đã dùng ${percentUsed}%`
                      : `Đã dùng ${percentUsed}%`}
                </span>
                {hasBudgetLimit ? (
                  <span className="text-[9px] text-slate-400">Quỹ giới hạn</span>
                ) : (
                  <span className="text-[9px] text-slate-400">
                    {v.usedCount || 0}/{v.usageLimit} lượt
                  </span>
                )}
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    isExhausted
                      ? 'bg-slate-400'
                      : isLowBudget
                        ? 'bg-rose-500'
                        : isShipping && isXtraOnly
                          ? 'bg-teal-500'
                          : 'bg-emerald-500'
                  }`}
                  style={{ width: `${percentUsed}%` }}
                />
              </div>
            </div>

            {!isScopeMet && (
              <p className="text-[10px] text-amber-700 font-semibold pt-0.5">
                ⚠️ Giỏ hàng chưa có sản phẩm thuộc Shop đăng ký Freeship Xtra
              </p>
            )}
            {isScopeMet && !isMinSpendMet && (
              <p className="text-[10px] text-rose-500 font-semibold pt-0.5">
                Mua thêm {formatPrice((v.minSpend || 0) - itemsTotal)} để áp dụng
              </p>
            )}
            {isExhausted && (
              <p className="text-[10px] text-rose-600 font-bold pt-0.5">
                ❌ {isBudgetShort ? 'Voucher đã hết ngân sách khuyến mãi' : 'Voucher đã hết lượt sử dụng'}
              </p>
            )}
            {needsClaim && !userId && (
              <p className="text-[10px] text-amber-700 font-bold pt-0.5">
                ⚠️ Vui lòng đăng nhập để bấm "Lưu Vào Ví" và sử dụng mã này!
              </p>
            )}
          </div>
        </div>
        {needsClaim && userId ? (
          <button
            type="button"
            disabled={isClaimingThis}
            onClick={(e) => {
              e.stopPropagation()
              claimVoucherNow(v, isShipping, isMinSpendMet && isScopeMet)
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-[11px] font-extrabold shrink-0 transition cursor-pointer shadow-2xs"
          >
            {isClaimingThis ? 'Đang lưu...' : isMinSpendMet && isScopeMet ? 'Lưu & Dùng' : 'Lưu vào ví'}
          </button>
        ) : (
          isEligible && (
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                isSelected ? accentRadio : 'border-slate-300 bg-white'
              }`}
            >
              {isSelected && <span className="text-[10px] font-bold">✓</span>}
            </div>
          )
        )}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs text-slate-800 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200/60 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[88vh] text-left">
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏷️</span>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">Chọn ZeroMall Voucher</h3>
              <p className="text-[11px] text-emerald-600 font-bold">
                Chọn tối đa 1 Mã miễn phí vận chuyển và 1 Mã giảm giá đơn hàng
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer p-1 rounded-lg hover:bg-slate-100 transition"
          >
            ✕
          </button>
        </div>

        {/* Input Code Section */}
        <div className="p-4 bg-slate-50/60 border-b border-slate-100 shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nhập mã voucher ZeroMall..."
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value)
                setCodeError(null)
              }}
              className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold uppercase placeholder:normal-case focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleApplyCode}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
            >
              Áp Dụng
            </button>
          </div>
          {codeError && <p className="text-[11px] text-rose-500 font-bold mt-1.5">{codeError}</p>}
        </div>

        {/* Vouchers List (100% DB) */}
        <div className="p-4 overflow-y-auto space-y-5 flex-1 bg-slate-50/20">
          {/* SECTION 1: MÃ MIỄN PHÍ VẬN CHUYỂN */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <span>🚚</span> Mã Miễn Phí Vận Chuyển
              </h4>
              <span className="text-[10px] text-slate-400 font-medium">Chọn tối đa 1 mã</span>
            </div>

            {shippingVouchers.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-white text-center text-xs text-slate-400 font-medium">
                Hiện chưa có mã Miễn Phí Vận Chuyển nào từ sàn.
              </div>
            ) : (
              <div className="space-y-2.5">
                {shippingVouchers.map((v) => renderVoucherCard(v, 'SHIPPING'))}
              </div>
            )}
          </div>

          {/* SECTION 2: MÃ GIẢM GIÁ ĐƠN HÀNG */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <span>🎁</span> Mã Giảm Giá Đơn Hàng
              </h4>
              <span className="text-[10px] text-slate-400 font-medium">Chọn tối đa 1 mã</span>
            </div>

            {orderVouchers.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-white text-center text-xs text-slate-400 font-medium">
                Hiện chưa có mã Giảm Giá Toàn Sàn nào đang áp dụng.
              </div>
            ) : (
              <div className="space-y-2.5">
                {orderVouchers.map((v) => renderVoucherCard(v, 'ORDER'))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          {hasAnySelected ? (
            <button
              onClick={() => {
                setTempShipping('none')
                setTempOrder('none')
              }}
              className="text-xs text-slate-500 hover:text-rose-500 font-bold transition cursor-pointer"
            >
              Bỏ chọn tất cả
            </button>
          ) : (
            <div />
          )}
          <div className="flex gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition"
            >
              Trở Lại
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-sm transition"
            >
              Đồng Ý
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
