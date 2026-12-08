import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { API_BASE_URL } from '../../config/api.config'
import { FinancialDetailModal } from './analytics/FinancialDetailModal'
import { LiquidityReconciliationModal } from './analytics/LiquidityReconciliationModal'
import { OrderStatusBreakdownChart } from './analytics/OrderStatusBreakdownChart'
import { PaymentMethodShareChart } from './analytics/PaymentMethodShareChart'
import { PlatformVoucherFundPanel } from './analytics/PlatformVoucherFundPanel'
import { SystemRevenueComparisonChart } from './analytics/SystemRevenueComparisonChart'
import { TopShopsRevenueChart } from './analytics/TopShopsRevenueChart'
import {
  type LiquidityReconciliationData,
  getOrderCommAmount,
  getOrderItemSubtotal,
  isValidGmvOrder,
} from './analytics/reportMetrics'

interface SystemReportsTabProps {
  allOrders: any[]
  users?: any[]
  commissionRate: number
}

export const SystemReportsTab: React.FC<SystemReportsTabProps> = ({
  allOrders,
  commissionRate,
}) => {
  const now = new Date()
  type FilterPreset = 'TODAY' | '7_DAYS' | '30_DAYS' | 'MONTH' | 'CUSTOM' | 'ALL'
  const [filterPreset, setFilterPreset] = useState<FilterPreset>('ALL')
  const [openPopover, setOpenPopover] = useState<'MONTH' | 'CUSTOM' | null>(null)

  const availableYears = useMemo(() => {
    const currentY = new Date().getFullYear()
    const yearsFromOrders = allOrders
      .map((o) => {
        try {
          const y = new Date(o.createdAt).getFullYear()
          return isNaN(y) ? null : y
        } catch {
          return null
        }
      })
      .filter((y): y is number => y !== null)

    const uniqueYears = Array.from(new Set([currentY, ...yearsFromOrders])).sort((a, b) => b - a)
    return uniqueYears.length > 0 ? uniqueYears : [currentY]
  }, [allOrders])

  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    if (allOrders.length > 0 && allOrders[0]?.createdAt) {
      const d = new Date(allOrders[0].createdAt)
      if (!isNaN(d.getTime())) return d.getMonth() + 1
    }
    return now.getMonth() + 1
  })

  const [selectedYear, setSelectedYear] = useState<number>(() => {
    if (allOrders.length > 0 && allOrders[0]?.createdAt) {
      const d = new Date(allOrders[0].createdAt)
      if (!isNaN(d.getTime())) return d.getFullYear()
    }
    return now.getFullYear()
  })

  const [customStartDate, setCustomStartDate] = useState<string>('')
  const [customEndDate, setCustomEndDate] = useState<string>('')
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [detailModalTab, setDetailModalTab] = useState<'GMV' | 'COMMISSION'>('GMV')

  const [reconciliation, setReconciliation] = useState<LiquidityReconciliationData | null>(null)
  const [reconciliationLoading, setReconciliationLoading] = useState(true)
  const [reconciliationError, setReconciliationError] = useState<string | null>(null)
  const [isReconciliationModalOpen, setIsReconciliationModalOpen] = useState(false)
  const [shopNameMap, setShopNameMap] = useState<Record<string, string>>({})

  const fetchReconciliation = useCallback(async () => {
    setReconciliationLoading(true)
    setReconciliationError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/platform/liquidity-reconciliation`)
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Không thể tải dữ liệu đối soát sổ cái')
      }
      setReconciliation(await res.json())
    } catch (e: any) {
      setReconciliationError(e?.message || 'Lỗi kết nối dịch vụ thanh toán')
    } finally {
      setReconciliationLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReconciliation()
  }, [fetchReconciliation])

  useEffect(() => {
    let active = true
    const loadShopNames = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/shops`)
        if (active && res.ok) {
          const shopsData = await res.json()
          if (Array.isArray(shopsData)) {
            const map: Record<string, string> = {}
            for (const s of shopsData) {
              if (s?.id && s?.name) map[s.id] = s.name
            }
            setShopNameMap(map)
          }
        }
      } catch (err) {
        console.error('[SystemReportsTab] Failed to fetch shop names:', err)
      }
    }
    loadShopNames()
    return () => {
      active = false
    }
  }, [])

  const openDetailModal = (tab: 'GMV' | 'COMMISSION') => {
    setDetailModalTab(tab)
    setIsDetailModalOpen(true)
  }

  const getFilterLabel = () => {
    if (filterPreset === 'TODAY') return 'Hôm nay'
    if (filterPreset === '7_DAYS') return '7 ngày qua'
    if (filterPreset === '30_DAYS') return '30 ngày qua'
    if (filterPreset === 'MONTH')
      return `Tháng ${selectedMonth < 10 ? '0' + selectedMonth : selectedMonth}/${selectedYear}`
    if (filterPreset === 'CUSTOM') {
      if (customStartDate && customEndDate) return `${customStartDate} → ${customEndDate}`
      if (customStartDate) return `Từ ${customStartDate}`
      if (customEndDate) return `Đến ${customEndDate}`
      return 'Tùy chọn ngày'
    }
    return 'Tất cả'
  }

  const filteredOrders = useMemo(() => {
    if (!allOrders || !Array.isArray(allOrders)) return []
    if (filterPreset === 'ALL') return allOrders

    if (filterPreset === 'MONTH') {
      return allOrders.filter((item) => {
        if (!item?.createdAt) return false
        const d = new Date(item.createdAt)
        return d.getMonth() + 1 === Number(selectedMonth) && d.getFullYear() === Number(selectedYear)
      })
    }

    if (filterPreset === 'CUSTOM') {
      const startMs = customStartDate ? new Date(customStartDate + 'T00:00:00').getTime() : 0
      const endMs = customEndDate ? new Date(customEndDate + 'T23:59:59.999').getTime() : Infinity
      return allOrders.filter((item) => {
        if (!item?.createdAt) return false
        const t = new Date(item.createdAt).getTime()
        return t >= startMs && t <= endMs
      })
    }

    const nowMs = Date.now()
    if (filterPreset === 'TODAY') {
      const currentDate = new Date()
      const startOfToday = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate(),
      ).getTime()
      return allOrders.filter((item) => {
        if (!item?.createdAt) return false
        return new Date(item.createdAt).getTime() >= startOfToday
      })
    }

    const msLimit = filterPreset === '7_DAYS' ? 7 * 86400000 : 30 * 86400000
    return allOrders.filter((item) => {
      if (!item?.createdAt) return false
      return nowMs - new Date(item.createdAt).getTime() <= msLimit
    })
  }, [allOrders, filterPreset, selectedMonth, selectedYear, customStartDate, customEndDate])

  const validGmvOrders = useMemo(() => filteredOrders.filter(isValidGmvOrder), [filteredOrders])
  const totalGMV = useMemo(
    () => validGmvOrders.reduce((sum, o) => sum + getOrderItemSubtotal(o), 0),
    [validGmvOrders],
  )
  const aov = validGmvOrders.length > 0 ? Math.round(totalGMV / validGmvOrders.length) : 0

  const completedOrdersForComm = useMemo(
    () => filteredOrders.filter((o) => o.status === 'COMPLETED'),
    [filteredOrders],
  )
  const totalCommission = useMemo(
    () => completedOrdersForComm.reduce((sum, o) => sum + getOrderCommAmount(o), 0),
    [completedOrdersForComm],
  )

  const heldOrdersForComm = useMemo(
    () => filteredOrders.filter((o) => o.status === 'DELIVERED'),
    [filteredOrders],
  )
  const pendingCommissionCard = useMemo(
    () => heldOrdersForComm.reduce((sum, o) => sum + getOrderCommAmount(o), 0),
    [heldOrdersForComm],
  )

  const filterLabel = getFilterLabel()

  return (
    <div className="space-y-5">
      {/* TẦNG 1: BỘ LỌC THỜI GIAN + TRA CỨU GIAO DỊCH */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-3xs flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">📊</span>
            <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase">
              Báo cáo doanh thu &amp; vận hành hệ thống
            </h3>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
              {filterLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-bold mt-1">
            Số liệu thời gian thực từ CSDL ({filteredOrders.length} đơn trong kỳ)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-between xl:justify-end">
          {/* THANH BỘ LỌC THỜI GIAN */}
          <div className="relative flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 gap-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setFilterPreset('TODAY')
                setOpenPopover(null)
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none ${
                filterPreset === 'TODAY'
                  ? 'bg-white text-emerald-700 shadow-2xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Hôm nay
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterPreset('7_DAYS')
                setOpenPopover(null)
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none ${
                filterPreset === '7_DAYS'
                  ? 'bg-white text-emerald-700 shadow-2xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              7 ngày qua
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterPreset('30_DAYS')
                setOpenPopover(null)
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none ${
                filterPreset === '30_DAYS'
                  ? 'bg-white text-emerald-700 shadow-2xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              30 ngày qua
            </button>

            {/* THEO THÁNG */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'MONTH' ? null : 'MONTH')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none flex items-center gap-1 ${
                  filterPreset === 'MONTH'
                    ? 'bg-white text-emerald-700 shadow-2xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>📅</span>
                <span>
                  {filterPreset === 'MONTH'
                    ? `T${selectedMonth < 10 ? '0' + selectedMonth : selectedMonth}/${selectedYear}`
                    : 'Theo Tháng'}
                </span>
                <span className="text-[9px] ml-0.5 opacity-60">▾</span>
              </button>

              {openPopover === 'MONTH' && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setOpenPopover(null)} />
                  <div className="absolute right-0 top-full mt-2 z-40 bg-white border border-slate-200/90 rounded-2xl shadow-xl p-4 w-64 space-y-3 text-left">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <span>📅</span> Lọc theo Tháng / Năm
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenPopover(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Tháng</label>
                        <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                            <option key={m} value={m}>
                              Tháng {m < 10 ? `0${m}` : m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Năm</label>
                        <select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                        >
                          {availableYears.map((y) => (
                            <option key={y} value={y}>
                              Năm {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterPreset('MONTH')
                        setOpenPopover(null)
                      }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                    >
                      Áp Dụng
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* TÙY CHỌN NGÀY */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'CUSTOM' ? null : 'CUSTOM')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none flex items-center gap-1 ${
                  filterPreset === 'CUSTOM'
                    ? 'bg-white text-emerald-700 shadow-2xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🗓️</span>
                <span>
                  {filterPreset === 'CUSTOM' && customStartDate
                    ? `${customStartDate.slice(5)} → ${customEndDate ? customEndDate.slice(5) : '...'}`
                    : 'Tùy chọn ngày'}
                </span>
                <span className="text-[9px] ml-0.5 opacity-60">▾</span>
              </button>

              {openPopover === 'CUSTOM' && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setOpenPopover(null)} />
                  <div className="absolute right-0 top-full mt-2 z-40 bg-white border border-slate-200/90 rounded-2xl shadow-xl p-4 w-72 space-y-3 text-left">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <span>🗓️</span> Khoảng Ngày Tùy Chọn
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenPopover(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Từ ngày</label>
                        <input
                          type="date"
                          value={customStartDate}
                          onChange={(e) => setCustomStartDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Đến ngày</label>
                        <input
                          type="date"
                          value={customEndDate}
                          onChange={(e) => setCustomEndDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomStartDate('')
                          setCustomEndDate('')
                          setFilterPreset('ALL')
                          setOpenPopover(null)
                        }}
                        className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        Đặt lại
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (customStartDate || customEndDate) {
                            setFilterPreset('CUSTOM')
                          }
                          setOpenPopover(null)
                        }}
                        className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                      >
                        Áp Dụng
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setFilterPreset('ALL')
                setOpenPopover(null)
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer select-none ${
                filterPreset === 'ALL'
                  ? 'bg-white text-emerald-700 shadow-2xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tất cả
            </button>
          </div>

          <button
            type="button"
            onClick={() => openDetailModal('GMV')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>🔍</span> Tra cứu đơn &amp; chiết khấu
          </button>
        </div>
      </div>

      {/* TẦNG 2: 4 THẺ KPI DOANH THU */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => openDetailModal('GMV')}
          className="border rounded-xl p-5 shadow-2xs cursor-pointer transition-all duration-200 hover:shadow-sm active:scale-98 relative overflow-hidden bg-white border-slate-200/60 hover:border-emerald-400 group"
          title="Click để mở báo cáo chi tiết đơn hàng & GMV"
        >
          <div className="absolute right-3 top-3 w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-xs">
            🌱
          </div>
          <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">Tổng GMV Toàn Sàn</p>
          <p className="text-2xl font-black text-emerald-600 mt-1.5">{totalGMV.toLocaleString('vi-VN')}đ</p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">Doanh số phát sinh trong kỳ</p>
          <span className="text-[9px] text-emerald-600 font-bold block mt-1 group-hover:underline">
            🔍 Xem giao dịch chi tiết →
          </span>
        </div>

        <div
          onClick={() => openDetailModal('COMMISSION')}
          className="border rounded-xl p-5 shadow-2xs cursor-pointer transition-all duration-200 hover:shadow-sm active:scale-98 relative overflow-hidden bg-white border-slate-200/60 hover:border-violet-400 group"
          title="Click để đối soát chi tiết chiết khấu sàn"
        >
          <div className="absolute right-3 top-3 w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-xs">
            💰
          </div>
          <p className="text-[10px] text-violet-600 font-black uppercase tracking-wider">
            Doanh Thu Chiết Khấu Sàn
          </p>
          <p className="text-2xl font-black text-violet-700 mt-1.5">
            {Math.round(totalCommission).toLocaleString('vi-VN')}đ
          </p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">
            Đã thu từ {completedOrdersForComm.length} đơn COMPLETED
          </p>
          <span className="text-[9px] text-violet-600 font-bold block mt-1 group-hover:underline">
            🔍 Đối soát chiết khấu →
          </span>
        </div>

        <div
          onClick={() => openDetailModal('COMMISSION')}
          className="border rounded-xl p-5 shadow-2xs cursor-pointer transition-all duration-200 hover:shadow-sm active:scale-98 relative overflow-hidden bg-white border-slate-200/60 hover:border-amber-400 group"
          title="Click để xem đơn hàng đang tạm giữ 7 ngày"
        >
          <div className="absolute right-3 top-3 w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-xs">
            ⏳
          </div>
          <p className="text-[10px] text-amber-600 font-black uppercase tracking-wider">
            Chiết Khấu Đang Tạm Giữ
          </p>
          <p className="text-2xl font-black text-amber-600 mt-1.5">
            {Math.round(pendingCommissionCard).toLocaleString('vi-VN')}đ
          </p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">
            Bảo chứng 7 ngày ({heldOrdersForComm.length} đơn DELIVERED)
          </p>
          <span className="text-[9px] text-amber-600 font-bold block mt-1 group-hover:underline">
            🔍 Xem đơn bảo chứng →
          </span>
        </div>

        <div
          onClick={() => openDetailModal('GMV')}
          className="border rounded-xl p-5 shadow-2xs cursor-pointer transition-all duration-200 hover:shadow-sm active:scale-98 relative overflow-hidden bg-white border-slate-200/60 hover:border-sky-400 group"
          title="Click để xem cơ cấu đơn hàng và quy mô giỏ hàng"
        >
          <div className="absolute right-3 top-3 w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center text-xs">
            🎯
          </div>
          <p className="text-[10px] text-sky-600 font-black uppercase tracking-wider">
            Giá Trị Đơn Trung Bình (AOV)
          </p>
          <p className="text-2xl font-black text-sky-700 mt-1.5">{aov.toLocaleString('vi-VN')}đ</p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">
            Bình quân trên {validGmvOrders.length} đơn phát sinh
          </p>
          <span className="text-[9px] text-sky-600 font-bold block mt-1 group-hover:underline">
            🔍 Xem phân bổ đơn →
          </span>
        </div>
      </div>

      {/* TẦNG 3: 3 THẺ TÀI CHÍNH GỌN (VÍ SÀN + QUỸ VOUCHER + TÓM TẮT ĐỐI SOÁT SỔ CÁI) */}
      <PlatformVoucherFundPanel
        filteredOrders={filteredOrders}
        filterLabel={filterLabel}
        reconciliation={reconciliation}
        reconciliationLoading={reconciliationLoading}
        onOpenReconciliation={() => setIsReconciliationModalOpen(true)}
      />

      {/* TẦNG 4: KHU VỰC BIỂU ĐỒ TRỰC QUAN (COMBO + 3 BIỂU ĐỒ PHÂN TÍCH) */}
      <SystemRevenueComparisonChart
        allOrders={allOrders}
        filteredOrders={filteredOrders}
        filterPreset={filterPreset}
        filterLabel={filterLabel}
        commissionRate={commissionRate}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <OrderStatusBreakdownChart filteredOrders={filteredOrders} filterLabel={filterLabel} />
        <PaymentMethodShareChart filteredOrders={filteredOrders} filterLabel={filterLabel} />
        <TopShopsRevenueChart
          validGmvOrders={validGmvOrders}
          shopNameMap={shopNameMap}
          filterLabel={filterLabel}
        />
      </div>

      {/* MODAL BÁO CÁO DÒNG TIỀN & ĐƠN HÀNG CHI TIẾT */}
      <FinancialDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        initialTab={detailModalTab}
        filteredOrders={filteredOrders}
        validGmvOrders={validGmvOrders}
        totalGMV={totalGMV}
        totalCommission={totalCommission}
        pendingCommissionCard={pendingCommissionCard}
        completedOrdersForComm={completedOrdersForComm}
        heldOrdersForComm={heldOrdersForComm}
        filterLabel={filterLabel}
      />

      {/* MODAL ĐỐI SOÁT THANH KHOẢN & SỔ CÁI TOÀN SÀN */}
      <LiquidityReconciliationModal
        isOpen={isReconciliationModalOpen}
        onClose={() => setIsReconciliationModalOpen(false)}
        data={reconciliation}
        loading={reconciliationLoading}
        error={reconciliationError}
        onRefresh={fetchReconciliation}
      />
    </div>
  )
}
