import React, { useEffect, useMemo, useState } from 'react'
import {
  formatCompactMoney,
  formatVnd,
  getOrderCommAmount,
  getOrderItemSubtotal,
  isValidGmvOrder,
} from './reportMetrics'

interface SystemRevenueComparisonChartProps {
  allOrders: any[]
  filteredOrders: any[]
  filterPreset: string
  filterLabel: string
  commissionRate: number
}

interface DataPoint {
  label: string
  subLabel: string
  gmv: number
  commission: number
  orderCount: number
  completedOrderCount: number
  takeRate: number
  gmvGrowth?: number | null
}

const toLocalDayKey = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const SystemRevenueComparisonChart: React.FC<SystemRevenueComparisonChartProps> = ({
  allOrders,
  filteredOrders,
  filterPreset,
  filterLabel,
}) => {
  const [viewMode, setViewMode] = useState<'DAILY' | 'MONTHLY' | 'YEARLY'>(() =>
    filterPreset === 'ALL' ? 'MONTHLY' : 'DAILY',
  )
  const [metricMode, setMetricMode] = useState<'BOTH' | 'GMV' | 'COMMISSION'>('BOTH')
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [displayFormat, setDisplayFormat] = useState<'CHART' | 'TABLE'>('CHART')

  useEffect(() => {
    setViewMode(filterPreset === 'ALL' ? 'MONTHLY' : 'DAILY')
    setHoveredIndex(null)
  }, [filterPreset])

  const availableYears = useMemo(() => {
    const currentY = new Date().getFullYear()
    const years = allOrders
      .map((o) => {
        try {
          const y = new Date(o.createdAt).getFullYear()
          return isNaN(y) ? null : y
        } catch {
          return null
        }
      })
      .filter((y): y is number => y !== null)

    const unique = Array.from(new Set([currentY, ...years])).sort((a, b) => b - a)
    return unique.length > 0 ? unique : [currentY]
  }, [allOrders])

  const [selectedYear, setSelectedYear] = useState<number>(() => {
    if (allOrders.length > 0 && allOrders[0]?.createdAt) {
      const d = new Date(allOrders[0].createdAt)
      if (!isNaN(d.getTime())) return d.getFullYear()
    }
    return new Date().getFullYear()
  })

  const chartData: DataPoint[] = useMemo(() => {
    const addGrowth = (points: DataPoint[]) =>
      points.map((p, idx, arr) => {
        if (idx === 0) return { ...p, gmvGrowth: null }
        const prev = arr[idx - 1]
        const gmvGrowth =
          prev.gmv > 0 ? ((p.gmv - prev.gmv) / prev.gmv) * 100 : p.gmv > 0 ? 100 : 0
        return { ...p, gmvGrowth }
      })

    if (viewMode === 'DAILY') {
      const source = filterPreset === 'ALL' ? allOrders : filteredOrders
      const map = new Map<
        string,
        { date: Date; gmv: number; commission: number; orderCount: number; completedOrderCount: number }
      >()

      for (const o of source) {
        if (!o?.createdAt) continue
        const d = new Date(o.createdAt)
        if (isNaN(d.getTime())) continue
        const key = toLocalDayKey(d)
        if (!map.has(key)) {
          map.set(key, {
            date: new Date(d.getFullYear(), d.getMonth(), d.getDate()),
            gmv: 0,
            commission: 0,
            orderCount: 0,
            completedOrderCount: 0,
          })
        }
        const entry = map.get(key)!
        if (isValidGmvOrder(o)) {
          entry.gmv += getOrderItemSubtotal(o)
          entry.orderCount += 1
        }
        if (o.status === 'COMPLETED') {
          entry.commission += getOrderCommAmount(o)
          entry.completedOrderCount += 1
        }
      }

      const sortedEntries = Array.from(map.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-14)

      const points: DataPoint[] = sortedEntries.map(([, entry]) => {
        const dd = String(entry.date.getDate()).padStart(2, '0')
        const mm = String(entry.date.getMonth() + 1).padStart(2, '0')
        const yyyy = entry.date.getFullYear()
        return {
          label: `Ngày ${dd}/${mm}/${yyyy}`,
          subLabel: `${dd}/${mm}`,
          gmv: entry.gmv,
          commission: entry.commission,
          orderCount: entry.orderCount,
          completedOrderCount: entry.completedOrderCount,
          takeRate: entry.gmv > 0 ? (entry.commission / entry.gmv) * 100 : 0,
        }
      })

      return addGrowth(points)
    }

    if (viewMode === 'MONTHLY') {
      const points: DataPoint[] = []
      for (let m = 1; m <= 12; m++) {
        const monthOrders = allOrders.filter((o) => {
          if (!o.createdAt) return false
          const d = new Date(o.createdAt)
          return d.getFullYear() === selectedYear && d.getMonth() + 1 === m
        })

        const validOrders = monthOrders.filter(isValidGmvOrder)
        const completedOrders = monthOrders.filter((o) => o.status === 'COMPLETED')

        const gmv = validOrders.reduce((sum, o) => sum + getOrderItemSubtotal(o), 0)
        const commission = completedOrders.reduce((sum, o) => sum + getOrderCommAmount(o), 0)

        points.push({
          label: `Tháng ${m < 10 ? '0' + m : m}/${selectedYear}`,
          subLabel: `T${m}`,
          gmv,
          commission,
          orderCount: validOrders.length,
          completedOrderCount: completedOrders.length,
          takeRate: gmv > 0 ? (commission / gmv) * 100 : 0,
        })
      }

      return addGrowth(points)
    }

    const sortedYears = [...availableYears].sort((a, b) => a - b)
    const points: DataPoint[] = sortedYears.map((year) => {
      const yearOrders = allOrders.filter((o) => {
        if (!o.createdAt) return false
        const d = new Date(o.createdAt)
        return d.getFullYear() === year
      })

      const validOrders = yearOrders.filter(isValidGmvOrder)
      const completedOrders = yearOrders.filter((o) => o.status === 'COMPLETED')

      const gmv = validOrders.reduce((sum, o) => sum + getOrderItemSubtotal(o), 0)
      const commission = completedOrders.reduce((sum, o) => sum + getOrderCommAmount(o), 0)

      return {
        label: `Năm ${year}`,
        subLabel: `${year}`,
        gmv,
        commission,
        orderCount: validOrders.length,
        completedOrderCount: completedOrders.length,
        takeRate: gmv > 0 ? (commission / gmv) * 100 : 0,
      }
    })

    return addGrowth(points)
  }, [allOrders, filteredOrders, filterPreset, viewMode, selectedYear, availableYears])

  const maxGmv = Math.max(...chartData.map((d) => d.gmv), 1000)
  const maxComm = Math.max(...chartData.map((d) => d.commission), 1000)

  const roundCeil = (val: number) => {
    if (val <= 1000) return 1000
    const magnitude = Math.pow(10, Math.floor(Math.log10(val)))
    return Math.ceil(val / magnitude) * magnitude
  }

  const leftMax = metricMode === 'COMMISSION' ? roundCeil(maxComm) : roundCeil(maxGmv)
  const rightMax = metricMode === 'BOTH' ? roundCeil(maxComm) : null

  const commScaleMax = metricMode === 'BOTH' && rightMax ? rightMax : leftMax

  const showBars = metricMode === 'BOTH' || metricMode === 'GMV'
  const showLine = metricMode === 'BOTH' || metricMode === 'COMMISSION'

  const linePolylinePoints = useMemo(() => {
    if (chartData.length === 0) return ''
    return chartData
      .map((item, idx) => {
        const x = ((idx + 0.5) / chartData.length) * 1000
        const pct = commScaleMax > 0 ? Math.min(88, (item.commission / commScaleMax) * 85) : 0
        const y = 100 - pct
        return `${x.toFixed(1)},${y.toFixed(2)}`
      })
      .join(' ')
  }, [chartData, commScaleMax])

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-3xs overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 bg-slate-50/60">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">📈</span>
            <h3 className="text-sm font-black text-slate-900 tracking-tight uppercase">
              Xu Hướng GMV (Cột) &amp; Hoa Hồng Sàn (Đường)
            </h3>
            <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
              {viewMode === 'DAILY'
                ? `Theo ngày (${filterLabel})`
                : viewMode === 'MONTHLY'
                ? `12 Tháng · ${selectedYear}`
                : 'Theo Năm'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            Tách trực quan Cột GMV (trục trái) và Đường Hoa hồng thực thu (trục phải) để theo dõi biến động tăng trưởng
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === 'MONTHLY' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-800 shadow-2xs focus:outline-none focus:border-emerald-600 cursor-pointer"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          )}

          {/* Chế độ Ngày / Tháng / Năm */}
          <div className="flex items-center bg-white p-0.5 rounded-xl border border-slate-200 shadow-2xs text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode('DAILY')}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'DAILY' ? 'bg-slate-900 text-white font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ngày
            </button>
            <button
              type="button"
              onClick={() => setViewMode('MONTHLY')}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'MONTHLY' ? 'bg-slate-900 text-white font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tháng
            </button>
            <button
              type="button"
              onClick={() => setViewMode('YEARLY')}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'YEARLY' ? 'bg-slate-900 text-white font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Năm
            </button>
          </div>

          {/* Chế độ Biểu đồ / Bảng */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shadow-2xs text-xs font-bold">
            <button
              type="button"
              onClick={() => setDisplayFormat('CHART')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                displayFormat === 'CHART'
                  ? 'bg-emerald-600 text-white shadow-2xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📊</span> Biểu đồ
            </button>
            <button
              type="button"
              onClick={() => setDisplayFormat('TABLE')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                displayFormat === 'TABLE'
                  ? 'bg-emerald-600 text-white shadow-2xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📋</span> Bảng
            </button>
          </div>
        </div>
      </div>

      {displayFormat === 'CHART' ? (
        <div className="p-5 sm:p-6 relative select-none">
          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs font-bold text-slate-600">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                title="Bấm để bật/tắt GMV Toàn Sàn"
                onClick={() => setMetricMode((m) => (m === 'BOTH' ? 'COMMISSION' : 'BOTH'))}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                  showBars
                    ? 'bg-emerald-50/70 border-emerald-200 text-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 line-through'
                }`}
              >
                <span className="w-3 h-3 rounded bg-emerald-500" />
                <span>
                  Tổng GMV Toàn Sàn{' '}
                  {metricMode === 'BOTH' && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded">
                      Cột · Trục Trái
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                title="Bấm để bật/tắt Hoa Hồng Sàn"
                onClick={() => setMetricMode((m) => (m === 'BOTH' ? 'GMV' : 'BOTH'))}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                  showLine
                    ? 'bg-indigo-50/70 border-indigo-200 text-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 line-through'
                }`}
              >
                <span className="w-3 h-0.5 bg-indigo-600 rounded inline-block relative">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 absolute -top-[3px] left-0.5" />
                </span>
                <span>
                  Hoa Hồng Sàn{' '}
                  {metricMode === 'BOTH' && (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/80 px-1.5 py-0.5 rounded">
                      Đường · Trục Phải
                    </span>
                  )}
                </span>
              </button>
            </div>

            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              Rê chuột vào từng mốc để xem chi tiết GMV, hoa hồng và tỷ suất thu (Take-rate)
            </span>
          </div>

          {chartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-xl">
              Chưa có đơn hàng phát sinh trong khoảng thời gian đang chọn.
            </div>
          ) : (
            <div className="h-64 sm:h-72 w-full relative pt-4 pb-7">
              {/* Trục Y Trái + Phải + Lưới ngang */}
              <div className="absolute inset-x-0 top-4 bottom-7 flex flex-col justify-between pointer-events-none">
                {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                  <div
                    key={ratio}
                    className="w-full flex items-center justify-between border-b border-slate-200/80 border-dashed"
                  >
                    <span className="text-[10px] font-mono text-slate-400 font-semibold -mt-2 w-12 text-left shrink-0">
                      {formatCompactMoney(leftMax * ratio)}
                    </span>
                    {metricMode === 'BOTH' && rightMax !== null && (
                      <span className="text-[10px] font-mono text-indigo-400 font-semibold -mt-2 w-12 text-right shrink-0">
                        {formatCompactMoney(rightMax * ratio)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Vùng vẽ dữ liệu */}
              <div
                className={`relative h-full ${
                  metricMode === 'BOTH' ? 'ml-13 mr-13' : 'ml-13 mr-3'
                }`}
              >
                {/* Đường xu hướng Hoa hồng SVG */}
                {showLine && chartData.length > 0 && (
                  <svg
                    viewBox="0 0 1000 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
                  >
                    {chartData.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        points={linePolylinePoints}
                      />
                    )}
                  </svg>
                )}

                {/* Cột GMV + Điểm trên đường + Vùng Hover */}
                <div className="w-full h-full flex items-end relative z-10">
                  {chartData.map((item, idx) => {
                    const gmvHeight = leftMax > 0 ? Math.min(88, (item.gmv / leftMax) * 85) : 0
                    const commHeight =
                      commScaleMax > 0 ? Math.min(88, (item.commission / commScaleMax) * 85) : 0
                    const isHovered = hoveredIndex === idx
                    const tooltipAlign =
                      idx <= 1 ? 'left-0' : idx >= chartData.length - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2'

                    return (
                      <div
                        key={`${item.label}-${idx}`}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className="flex-1 h-full flex flex-col justify-end items-center cursor-pointer relative group"
                      >
                        {/* Crosshair hover */}
                        {isHovered && (
                          <div className="absolute inset-y-0 w-px bg-slate-300/80 pointer-events-none z-0" />
                        )}

                        {/* Tooltip */}
                        {isHovered && (
                          <div
                            className={`absolute bottom-full mb-2 z-50 bg-slate-900 text-white p-3.5 rounded-2xl shadow-2xl text-xs w-60 pointer-events-none text-left ${tooltipAlign}`}
                          >
                            <div className="font-black text-emerald-400 text-xs border-b border-slate-800 pb-1.5 flex items-center justify-between">
                              <span>{item.label}</span>
                              <span className="text-[10px] text-slate-400 font-semibold">
                                {item.orderCount} đơn
                              </span>
                            </div>

                            <div className="mt-2 space-y-1.5">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> GMV Toàn Sàn:
                                </span>
                                <span className="font-extrabold text-white">{formatVnd(item.gmv)}</span>
                              </div>

                              <div className="flex justify-between items-center">
                                <span className="text-slate-400 flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-indigo-400" /> Hoa Hồng Sàn:
                                </span>
                                <span className="font-extrabold text-indigo-300">
                                  {formatVnd(item.commission)}
                                </span>
                              </div>

                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-400">Tỷ suất thu (Take-rate):</span>
                                <span className="font-bold text-amber-300">
                                  {item.takeRate > 0 ? `${item.takeRate.toFixed(2)}%` : '—'}
                                </span>
                              </div>

                              {item.gmvGrowth !== null && item.gmvGrowth !== undefined && (
                                <div className="pt-1.5 mt-1 border-t border-slate-800 flex justify-between items-center text-[11px]">
                                  <span className="text-slate-400">Tăng trưởng GMV:</span>
                                  <span
                                    className={`font-bold ${
                                      item.gmvGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                    }`}
                                  >
                                    {item.gmvGrowth >= 0
                                      ? `+${item.gmvGrowth.toFixed(1)}% ↗`
                                      : `${item.gmvGrowth.toFixed(1)}% ↘`}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Cột GMV */}
                        {showBars && (
                          <div
                            style={{ height: `${Math.max(gmvHeight, item.gmv > 0 ? 3 : 0)}%` }}
                            className={`w-4 sm:w-6 md:w-7 rounded-t-lg transition-all duration-200 ${
                              isHovered
                                ? 'bg-emerald-400 shadow-md ring-2 ring-emerald-300/50'
                                : 'bg-emerald-500/85 hover:bg-emerald-400'
                            }`}
                          />
                        )}

                        {/* Điểm tròn trên Đường Hoa Hồng */}
                        {showLine && (
                          <div
                            style={{ bottom: `${commHeight}%` }}
                            className={`absolute w-2.5 h-2.5 rounded-full border-2 border-white -translate-x-0 translate-y-1/2 z-30 transition-transform ${
                              isHovered ? 'bg-indigo-700 scale-125 ring-2 ring-indigo-300' : 'bg-indigo-600'
                            }`}
                          />
                        )}

                        {/* Nhãn trục X */}
                        <div className="absolute -bottom-6 text-[10px] font-bold text-slate-500 truncate max-w-full text-center">
                          {item.subLabel}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 bg-slate-50/40">
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Kỳ Báo Cáo</th>
                  <th className="py-3 px-4">Số Đơn</th>
                  <th className="py-3 px-4 text-right">Tổng GMV</th>
                  <th className="py-3 px-4 text-right">Hoa Hồng Sàn</th>
                  <th className="py-3 px-4 text-right">Take-rate</th>
                  <th className="py-3 px-4 text-right">Tăng Trưởng GMV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {chartData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{row.label}</td>
                    <td className="py-2.5 px-4">
                      <span className="font-bold text-slate-800">{row.orderCount}</span> đơn
                    </td>
                    <td className="py-2.5 px-4 text-right font-black text-emerald-700">
                      {formatVnd(row.gmv)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-black text-indigo-700">
                      {formatVnd(row.commission)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-600">
                      {row.takeRate > 0 ? `${row.takeRate.toFixed(2)}%` : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {row.gmvGrowth === null || row.gmvGrowth === undefined ? (
                        <span className="text-slate-400 font-bold">—</span>
                      ) : row.gmvGrowth >= 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          +{row.gmvGrowth.toFixed(1)}% ↗
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                          {row.gmvGrowth.toFixed(1)}% ↘
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
