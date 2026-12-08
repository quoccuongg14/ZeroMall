import React, { useMemo, useState } from 'react'

interface OrderStatusBreakdownChartProps {
  filteredOrders: any[]
  filterLabel: string
}

interface StatusSlice {
  key: 'COMPLETED' | 'IN_PROGRESS' | 'CANCELLED' | 'RETURN_REFUND'
  label: string
  count: number
  color: string
  dotClass: string
  badgeClass: string
}

const COMPLETED_STATUSES = new Set(['COMPLETED'])
const CANCELLED_STATUSES = new Set(['CANCELLED', 'EXPIRED'])
const RETURN_STATUSES = new Set([
  'RETURNING',
  'RETURNED',
  'RETURN_SHIPPING',
  'RETURN_PENDING',
  'REFUND_PENDING',
  'REFUNDED',
])

export const OrderStatusBreakdownChart: React.FC<OrderStatusBreakdownChartProps> = ({
  filteredOrders,
  filterLabel,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const { slices, totalOrders, completionRate, cancelRate } = useMemo(() => {
    let completed = 0
    let inProgress = 0
    let cancelled = 0
    let returnRefund = 0

    for (const o of filteredOrders) {
      const st = String(o?.status || '')
      if (COMPLETED_STATUSES.has(st)) completed += 1
      else if (CANCELLED_STATUSES.has(st)) cancelled += 1
      else if (RETURN_STATUSES.has(st)) returnRefund += 1
      else inProgress += 1
    }

    const total = filteredOrders.length
    const list: StatusSlice[] = [
      {
        key: 'COMPLETED',
        label: 'Hoàn tất (COMPLETED)',
        count: completed,
        color: '#10b981',
        dotClass: 'bg-emerald-500',
        badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      },
      {
        key: 'IN_PROGRESS',
        label: 'Đang xử lý & giao',
        count: inProgress,
        color: '#0ea5e9',
        dotClass: 'bg-sky-500',
        badgeClass: 'text-sky-700 bg-sky-50 border-sky-200',
      },
      {
        key: 'CANCELLED',
        label: 'Đã hủy / Hết hạn',
        count: cancelled,
        color: '#f43f5e',
        dotClass: 'bg-rose-500',
        badgeClass: 'text-rose-700 bg-rose-50 border-rose-200',
      },
      {
        key: 'RETURN_REFUND',
        label: 'Hoàn trả / Hoàn tiền',
        count: returnRefund,
        color: '#f59e0b',
        dotClass: 'bg-amber-500',
        badgeClass: 'text-amber-700 bg-amber-50 border-amber-200',
      },
    ]

    return {
      slices: list,
      totalOrders: total,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      cancelRate: total > 0 ? Math.round((cancelled / total) * 100) : 0,
    }
  }, [filteredOrders])

  const radius = 58
  const circumference = 2 * Math.PI * radius

  const segments = useMemo(() => {
    if (totalOrders <= 0) return []
    let cumulative = 0
    return slices
      .filter((s) => s.count > 0)
      .map((s) => {
        const len = (s.count / totalOrders) * circumference
        const offset = -cumulative
        cumulative += len
        return { ...s, dashArray: `${len} ${circumference}`, dashOffset: offset }
      })
  }, [slices, totalOrders, circumference])

  const hoveredSlice = slices.find((s) => s.key === hoveredKey)

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <span>📦</span> Cơ Cấu Trạng Thái Đơn Hàng
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">Kỳ lọc: {filterLabel}</p>
        </div>
        {cancelRate >= 30 && totalOrders > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-black shrink-0">
            ⚠️ Hủy {cancelRate}%
          </span>
        )}
      </div>

      {totalOrders === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Chưa có đơn hàng trong kỳ lọc.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* Donut SVG */}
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
                  <span className="text-lg font-black text-slate-900 leading-none">
                    {hoveredSlice.count}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 mt-1">
                    {Math.round((hoveredSlice.count / totalOrders) * 100)}% tổng đơn
                  </span>
                </>
              ) : (
                <>
                  <span className="text-xl font-black text-slate-900 leading-none">
                    {totalOrders}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 mt-1">
                    Hoàn tất {completionRate}%
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 w-full space-y-2">
            {slices.map((s) => {
              const pct = totalOrders > 0 ? Math.round((s.count / totalOrders) * 100) : 0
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
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className="font-black text-slate-900 shrink-0 tabular-nums">
                    {s.count} <span className="text-[10px] text-slate-400 font-bold">({pct}%)</span>
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
