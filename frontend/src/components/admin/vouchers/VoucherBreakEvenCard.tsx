import React from 'react'

interface VoucherBreakEvenCardProps {
  commissionRate: number
  category: 'DISCOUNT' | 'FREESHIP'
  isXtraFreeship: boolean
  discountType: 'fixed' | 'percentage'
  discountValue: number
  maxDiscount: number | null
  minSpend: number
  onApplyMinSpend: (value: number) => void
}

export const computeVoucherMinSpendMargin = (
  commissionRate: number,
  discountType: 'fixed' | 'percentage',
  discountValue: number,
  maxDiscount: number | null,
  minSpend: number,
): { commissionAtMin: number; discountAtMin: number; netMargin: number } | null => {
  if (commissionRate <= 0 || discountValue <= 0) return null
  const rate = commissionRate / 100
  const commissionAtMin = Math.round(minSpend * rate)

  if (discountType === 'fixed') {
    const discountAtMin = Math.round(discountValue)
    return {
      commissionAtMin,
      discountAtMin,
      netMargin: commissionAtMin - discountAtMin,
    }
  }

  const rawPctDisc = Math.round(minSpend * (discountValue / 100))
  const discountAtMin = maxDiscount && maxDiscount > 0 ? Math.min(maxDiscount, rawPctDisc) : rawPctDisc
  return {
    commissionAtMin,
    discountAtMin,
    netMargin: commissionAtMin - discountAtMin,
  }
}

export const VoucherBreakEvenCard: React.FC<VoucherBreakEvenCardProps> = ({
  commissionRate,
  category,
  isXtraFreeship,
  discountType,
  discountValue,
  maxDiscount,
  minSpend,
  onApplyMinSpend,
}) => {
  if (isXtraFreeship) {
    return (
      <div className="p-3 rounded-xl border border-teal-200 bg-teal-50/70 text-[11px] text-teal-900 space-y-0.5">
        <p className="font-black flex items-center gap-1.5">
          <span>🚚</span> Tài trợ từ phí dịch vụ 7% Freeship Xtra (ZMX Express)
        </p>
        <p className="text-teal-800/90">
          Không trừ Quỹ Voucher Sàn và không làm âm biên hoa hồng {commissionRate}% của Sàn.
        </p>
      </div>
    )
  }

  if (commissionRate <= 0) {
    return (
      <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-500">
        Đang đồng bộ tỷ lệ chiết khấu sàn thực tế để tính điểm hòa vốn...
      </div>
    )
  }

  if (!discountValue || discountValue <= 0) {
    return (
      <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-600">
        <span className="font-bold text-slate-800">🧮 Máy tính hòa vốn (Phí sàn hiện tại: {commissionRate}%):</span>{' '}
        Nhập mức giảm để hệ thống tự tính đơn tối thiểu hòa vốn (<code>Mức giảm / {commissionRate}%</code>).
      </div>
    )
  }

  const rate = commissionRate / 100

  if (discountType === 'percentage') {
    const isRateSafe = discountValue <= commissionRate
    const marginInfo = computeVoucherMinSpendMargin(
      commissionRate,
      'percentage',
      discountValue,
      maxDiscount,
      minSpend,
    )

    if (isRateSafe) {
      return (
        <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-[11px] text-emerald-900 space-y-1">
          <p className="font-black flex items-center gap-1.5">
            <span>✅</span> Luôn có lãi trên mọi đơn ({discountValue}% &le; phí sàn {commissionRate}%)
          </p>
          {minSpend > 0 && marginInfo && (
            <p className="text-emerald-800">
              Tại đơn tối thiểu {minSpend.toLocaleString('vi-VN')}đ: Thu phí{' '}
              <b>{marginInfo.commissionAtMin.toLocaleString('vi-VN')}đ</b> − Giảm{' '}
              <b>{marginInfo.discountAtMin.toLocaleString('vi-VN')}đ</b> = Lãi tối thiểu{' '}
              <b>+{marginInfo.netMargin.toLocaleString('vi-VN')}đ/đơn</b>.
            </p>
          )}
          {category === 'DISCOUNT' && (
            <p className="text-[10px] text-emerald-700/90">
              * Lưu ý: Nếu khách cộng dồn thêm mã Freeship Toàn Sàn, Quỹ Sàn sẽ trừ thêm phần trợ giá ship.
            </p>
          )}
        </div>
      )
    }

    if (maxDiscount && maxDiscount > 0) {
      const breakEvenMinSpend = Math.ceil(maxDiscount / rate / 1000) * 1000
      const safeMinSpend = Math.ceil(maxDiscount / Math.max(0.01, (commissionRate - 1.2) / 100) / 1000) * 1000
      const isProfitableAtMin = minSpend >= breakEvenMinSpend

      return (
        <div
          className={`p-3.5 rounded-xl border text-[11px] space-y-2 ${
            isProfitableAtMin
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : 'border-rose-200 bg-rose-50/80 text-rose-900'
          }`}
        >
          <p className="font-black">
            {isProfitableAtMin
              ? `✅ Hòa vốn từ đơn ${breakEvenMinSpend.toLocaleString('vi-VN')}đ trở lên (đơn nhỏ hơn vẫn âm biên)`
              : `⚠️ Giảm ${discountValue}% cao hơn phí sàn ${commissionRate}% — sẽ lỗ ở các đơn nhỏ hơn ${breakEvenMinSpend.toLocaleString('vi-VN')}đ`}
          </p>
          <p className="opacity-90">
            Với trần Giảm tối đa <b>{maxDiscount.toLocaleString('vi-VN')}đ</b>, Sàn cần đơn tối thiểu{' '}
            <b>{breakEvenMinSpend.toLocaleString('vi-VN')}đ</b> để phí {commissionRate}% đủ bù tiền giảm.
          </p>
          {!isProfitableAtMin && (
            <div className="flex flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onApplyMinSpend(breakEvenMinSpend)}
                className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold text-[10px] hover:bg-rose-100 cursor-pointer"
              >
                ⚡ Đặt hòa vốn ({breakEvenMinSpend.toLocaleString('vi-VN')}đ)
              </button>
              <button
                type="button"
                onClick={() => onApplyMinSpend(safeMinSpend)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-700 cursor-pointer"
              >
                ✅ Đặt có lãi ({safeMinSpend.toLocaleString('vi-VN')}đ)
              </button>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/80 text-[11px] text-rose-900 space-y-1">
        <p className="font-black">
          🚨 Cảnh báo lỗ trên mọi đơn: Giảm {discountValue}% &gt; phí sàn {commissionRate}% và chưa có trần Giảm tối đa!
        </p>
        <p className="text-rose-800">
          Gợi ý: Giảm mức % xuống &le; <b>{Math.floor(commissionRate)}%</b> hoặc nhập ô <b>Giảm Tối Đa (VNĐ)</b> kèm Đơn tối thiểu để kiểm soát lỗ.
        </p>
      </div>
    )
  }

  // Fixed VNĐ discount
  const breakEvenMinSpend = Math.ceil(discountValue / rate / 1000) * 1000
  const safeMinSpend = Math.ceil(discountValue / Math.max(0.01, (commissionRate - 1.2) / 100) / 1000) * 1000
  const marginInfo = computeVoucherMinSpendMargin(commissionRate, 'fixed', discountValue, null, minSpend)
  const commissionAtMin = marginInfo?.commissionAtMin ?? 0
  const netMargin = marginInfo?.netMargin ?? -discountValue

  if (netMargin >= 0) {
    return (
      <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-[11px] text-emerald-900 space-y-1">
        <p className="font-black flex items-center gap-1.5">
          <span>✅</span> Không lỗ tại đơn tối thiểu ({commissionRate}% phí sàn)
        </p>
        <p className="text-emerald-800">
          Tại đơn <b>{minSpend.toLocaleString('vi-VN')}đ</b>: Thu phí{' '}
          <b>{commissionAtMin.toLocaleString('vi-VN')}đ</b> − Giảm{' '}
          <b>{discountValue.toLocaleString('vi-VN')}đ</b> = Lãi{' '}
          <b>+{netMargin.toLocaleString('vi-VN')}đ/đơn</b> (mức hòa vốn tối thiểu:{' '}
          {breakEvenMinSpend.toLocaleString('vi-VN')}đ).
        </p>
        {category === 'DISCOUNT' && (
          <p className="text-[10px] text-emerald-700/90">
            * Lưu ý: Nếu khách cộng dồn thêm mã Freeship Toàn Sàn, Quỹ Sàn sẽ trừ thêm phần trợ giá ship.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/80 text-[11px] text-rose-900 space-y-2">
      <div>
        <p className="font-black flex items-center gap-1.5">
          <span>⚠️</span> Lỗ {Math.abs(netMargin).toLocaleString('vi-VN')}đ/đơn tại mức tối thiểu{' '}
          {minSpend.toLocaleString('vi-VN')}đ
        </p>
        <p className="text-rose-800 mt-0.5">
          Phí sàn {commissionRate}% chỉ thu được <b>{commissionAtMin.toLocaleString('vi-VN')}đ</b> nhưng mã giảm{' '}
          <b>{discountValue.toLocaleString('vi-VN')}đ</b>. Để không lỗ, đơn tối thiểu cần từ{' '}
          <b>{breakEvenMinSpend.toLocaleString('vi-VN')}đ</b> trở lên.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onApplyMinSpend(breakEvenMinSpend)}
          className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold text-[10px] hover:bg-rose-100 cursor-pointer transition"
        >
          ⚡ Đặt hòa vốn ({breakEvenMinSpend.toLocaleString('vi-VN')}đ)
        </button>
        <button
          type="button"
          onClick={() => onApplyMinSpend(safeMinSpend)}
          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-700 cursor-pointer transition"
        >
          ✅ Đặt có lãi ({safeMinSpend.toLocaleString('vi-VN')}đ)
        </button>
      </div>
      {category === 'DISCOUNT' && (
        <p className="text-[10px] text-rose-700/90">
          * Lưu ý: Nếu khách cộng dồn thêm mã Freeship Toàn Sàn, Quỹ Sàn sẽ trừ thêm phần trợ giá ship.
        </p>
      )}
    </div>
  )
}
