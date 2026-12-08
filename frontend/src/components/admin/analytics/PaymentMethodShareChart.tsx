import React, { useMemo, useState } from 'react'
import { formatCompactMoney, formatVnd, getOrderItemSubtotal, isValidGmvOrder } from './reportMetrics'

interface PaymentMethodShareChartProps {
  filteredOrders: any[]
  filterLabel: string
}

interface MethodSlice {
  key: 'ZEROPAY' | 'SEPAY' | 'COD' | 'OTHER'
  label: string
  count: number
  gmv: number
  color: string
  dotClass: string
}

const normalizePaymentMethod = (raw: string | undefined): MethodSlice['key'] => {
  const m = String(raw || '').trim().toLowerCase()
  if (m === 'zeropay' || m === 'wallet') return 'ZEROPAY'
  if (m === 'sepay' || m === 'vietqr' || m === 'bank' || m === 'qr') return 'SEPAY'
  if (m === 'cod') return 'COD'
  return 'OTHER'
}

export const PaymentMethodShareChart: React.FC<PaymentMethodShareChartProps> = ({
  filteredOrders,
  filterLabel,
}) => {
  const [metric, setMetric] = useState<'GMV' | 'COUNT'>('GMV')
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const { slices, totalValue, prepaidSharePct } = useMemo(() => {
    const acc: Record<MethodSlice['key'], { count: number; gmv: number }> = {
      ZEROPAY: { count: 0, gmv: 0 },
      SEPAY: { count: 0, gmv: 0 },
      COD: { count: 0, gmv: 0 },
      OTHER: { count: 0, gmv: 0 },
    }

    const source = metric === 'GMV' ? filteredOrders.filter(isValidGmvOrder) : filteredOrders
    for (const o of source) {
      const key = normalizePaymentMethod(o?.paymentMethod)
      acc[key].count += 1
      if (isValidGmvOrder(o)) {
        acc[key].gmv += getOrderItemSubtotal(o)
      }
    }

    const list: MethodSlice[] = [
      {
        key: 'ZEROPAY',
        label: 'Ví ZeroPay',
        count: acc.ZEROPAY.count,
        gmv: acc.ZEROPAY.gmv,
        color: '#6366f1',
        dotClass: 'bg-indigo-500',
      },
      {
        key: 'SEPAY',
        label: 'VietQR / SePay',
        count: acc.SEPAY.count,
        gmv: acc.SEPAY.gmv,
        color: '#10b981',
        dotClass: 'bg-emerald-500',
      },
      {
        key: 'COD',
        label: 'COD Tiền mặt',
        count: acc.COD.count,
        gmv: acc.COD.gmv,
        color: '#f59e0b',
        dotClass: 'bg-amber-500',
      },
    ]

    if (acc.OTHER.count > 0 || acc.OTHER.gmv > 0) {
      list.push({
        key: 'OTHER',
        label: 'Khác',
        count: acc.OTHER.count,
        gmv: acc.OTHER.gmv,
        color: '#64748b',
        dotClass: 'bg-slate-500',
      })
    }

    const totalVal = list.reduce((s, item) => s + (metric === 'GMV' ? item.gmv : item.count), 0)
    const prepaidVal =
      (metric === 'GMV' ? acc.ZEROPAY.gmv + acc.SEPAY.gmv : acc.ZEROPAY.count + acc.SEPAY.count)

    return {
      slices: list,
      totalValue: totalVal,
      prepaidSharePct: totalVal > 0 ? Math.round((prepaidVal / totalVal) * 100) : 0,
    }
  }, [filteredOrders, metric])

  const radius = 58
  const circumference = 2 * Math.PI * radius

  const segments = useMemo(() => {
    if (totalValue <= 0) return []
    let cumulative = 0
    return slices
      .map((s) => ({ ...s, value: metric === 'GMV' ? s.gmv : s.count }))
      .filter((s) => s.value > 0)
      .map((s) => {
        const len = (s.value / totalValue) * circumference
        const offset = -cumulative
        cumulative += len
        return { ...s, dashArray: `${len} ${circumference}`, dashOffset: offset }
      })
  }, [slices, metric, totalValue, circumference])

  const hoveredSlice = slices.find((s) => s.key === hoveredKey)
  const hoveredValue = hoveredSlice ? (metric === 'GMV' ? hoveredSlice.gmv : hoveredSlice.count) : 0

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <span>💳</span> Phương Thức Thanh Toán
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {metric === 'GMV' ? `Theo GMV hợp lệ (${filterLabel})` : `Theo tổng số đơn (${filterLabel})`}
          </p>
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-bold shrink-0">
          <button
            type="button"
            onClick={() => setMetric('GMV')}
            className={`px-2 py-1 rounded-md cursor-pointer transition ${
              metric === 'GMV' ? 'bg-white text-slate-900 shadow-2xs font-black' : 'text-slate-500'
            }`}
          >
            Theo GMV
          </button>
          <button
            type="button"
            onClick={() => setMetric('COUNT')}
            className={`px-2 py-1 rounded-md cursor-pointer transition ${
              metric === 'COUNT' ? 'bg-white text-slate-900 shadow-2xs font-black' : 'text-slate-500'
            }`}
          >
            Theo Đơn
          </button>
        </div>
      </div>

      {totalValue <= 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Chưa có dữ liệu thanh toán trong kỳ lọc.
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 180 180" className="w-full h-full">
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="22"
                />
                {segments.map((seg) => {
                  const isHovered = hoveredKey === seg.key
                  return (
                    <circle
                      key={seg.key}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? 26 : 22}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      transform="rotate(-90 90 90)"
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredKey(seg.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                    />
                  )
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                {hoveredSlice ? (
                  <>
                    <span className="text-sm font-black text-slate-900 leading-none">
                      {metric === 'GMV' ? formatCompactMoney(hoveredValue) : `${hoveredValue} đơn`}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 mt-1">
                      {Math.round((hoveredValue / totalValue) * 100)}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-base font-black text-slate-900 leading-none">
                      {prepaidSharePct}%
                    </span>
                    <span className="text-[10px] font-bold text-indigo-700 mt-1">Trả trước</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {slices.map((s) => {
                const val = metric === 'GMV' ? s.gmv : s.count
                const pct = totalValue > 0 ? Math.round((val / totalValue) * 100) : 0
                const isHovered = hoveredKey === s.key
                return (
                  <div
                    key={s.key}
                    onMouseEnter={() => setHoveredKey(s.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                      isHovered
                        ? 'bg-slate-50 border-slate-300'
                        : 'bg-white border-slate-100 hover:bg-slate-50/70'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-700">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dotClass}`} />
                      <span>{s.label}</span>
                    </span>
                    <span className="font-black text-slate-900 text-right shrink-0 tabular-nums">
                      {metric === 'GMV' ? formatVnd(s.gmv) : `${s.count} đơn`}{' '}
                      <span className="text-[10px] text-slate-400 font-bold">({pct}%)</span>
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Thanh so sánh Trả trước vs COD */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
              <span>Trả trước (ZeroPay + VietQR): {prepaidSharePct}%</span>
              <span>COD: {Math.max(0, 100 - prepaidSharePct)}%</span>
            </div>
            <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden flex">
              <div className="h-full bg-indigo-500" style={{ width: `${prepaidSharePct}%` }} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
