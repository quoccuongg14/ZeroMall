import React, { useEffect, useMemo, useState } from 'react'
import {
  Truck,
  Users,
  PackageCheck,
  TrendingUp,
  Calendar,
  Search,
  X,
} from 'lucide-react'
import type { Driver, Hub, Shipment } from './LogisticsFinanceTab'

export type FinanceDetailModalMode = 'FREIGHT' | 'COURIER' | 'LINEHAUL' | 'EBITDA' | null

interface LogisticsFinanceDetailModalProps {
  mode: FinanceDetailModalMode
  onClose: () => void
  allShipments: Shipment[]
  initialMonth?: string
  hubs: Hub[]
  drivers: Driver[]
  getParentSoc: (hub: { province?: string; code?: string }) => {
    id: string
    code: string
    name: string
    region?: string
  }
  matchShipmentToHub: (s: Shipment, hubs: Hub[]) => Hub | undefined
}

const formatMoney = (val: number) => `${Math.round(val || 0).toLocaleString('vi-VN')}đ`

const getMonthKey = (dateStr?: string): string | null => {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const formatMonthLabel = (key: string) => {
  const [y, m] = key.split('-')
  return `Tháng ${Number(m)}/${y}`
}

const STATUS_STYLE: Record<string, { label: string; cls: string }> = {
  CREATED: { label: 'Mới tạo', cls: 'bg-slate-100 text-slate-600' },
  WAITING_PICKUP: { label: 'Chờ lấy hàng', cls: 'bg-slate-100 text-slate-700' },
  PICKUP_ASSIGNED: { label: 'Chờ lấy hàng', cls: 'bg-amber-50 text-amber-700' },
  PICKED_UP: { label: 'Đã lấy hàng', cls: 'bg-sky-50 text-sky-700' },
  AT_ORIGIN_HUB: { label: 'Tại kho gửi', cls: 'bg-sky-50 text-sky-700' },
  SORTING: { label: 'Đang phân loại', cls: 'bg-indigo-50 text-indigo-700' },
  IN_TRANSIT: { label: 'Đang trung chuyển', cls: 'bg-indigo-50 text-indigo-700' },
  AT_DESTINATION_HUB: { label: 'Tại kho giao', cls: 'bg-teal-50 text-teal-700' },
  DELIVERY_ASSIGNED: { label: 'Đã gán giao', cls: 'bg-teal-50 text-teal-700' },
  OUT_FOR_DELIVERY: { label: 'Đang giao hàng', cls: 'bg-emerald-50 text-emerald-700' },
  DELIVERED: { label: 'Đã giao hàng', cls: 'bg-emerald-100 text-emerald-800' },
  COMPLETED: { label: 'Hoàn tất', cls: 'bg-emerald-100 text-emerald-800' },
  DELIVERY_FAILED: { label: 'Giao thất bại', cls: 'bg-rose-50 text-rose-700' },
  RETURNING: { label: 'Đang hoàn', cls: 'bg-rose-50 text-rose-700' },
  RETURNED: { label: 'Đã hoàn', cls: 'bg-rose-100 text-rose-800' },
}

const PICKED_STATUSES = [
  'PICKED_UP',
  'AT_ORIGIN_HUB',
  'SORTING',
  'IN_TRANSIT',
  'AT_DESTINATION_HUB',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
]

const TRANSIT_STATUSES = [
  'AT_ORIGIN_HUB',
  'SORTING',
  'IN_TRANSIT',
  'AT_DESTINATION_HUB',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
]

const MODAL_META: Record<
  Exclude<FinanceDetailModalMode, null>,
  { title: string; subtitle: string; icon: React.ReactNode }
> = {
  FREIGHT: {
    title: 'Chi Tiết Hạch Toán Cước Vận Chuyển',
    subtitle: 'Đối chiếu doanh thu cước từng vận đơn theo tháng',
    icon: <Truck className="w-4 h-4 text-slate-700" />,
  },
  COURIER: {
    title: 'Lương & Thù Lao Bưu Tá',
    subtitle: 'Tổng hợp công lấy (8.000đ) và công giao (9.500đ) theo từng tháng',
    icon: <Users className="w-4 h-4 text-slate-700" />,
  },
  LINEHAUL: {
    title: 'Chi Phí Xe Tải Linehaul & Cụm Kho Mega SOC',
    subtitle: 'Phân bổ chi phí trung chuyển liên vùng và hoàn hàng theo tháng',
    icon: <PackageCheck className="w-4 h-4 text-slate-700" />,
  },
  EBITDA: {
    title: 'Cân Đối Thu - Chi Vận Tải (EBITDA)',
    subtitle: 'Báo cáo lãi/lỗ ròng hoạt động giao vận theo kỳ tháng',
    icon: <TrendingUp className="w-4 h-4 text-emerald-600" />,
  },
}

export const LogisticsFinanceDetailModal: React.FC<LogisticsFinanceDetailModalProps> = ({
  mode,
  onClose,
  allShipments,
  initialMonth = 'ALL',
  hubs,
  drivers,
  getParentSoc,
  matchShipmentToHub,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth || 'ALL')
  const [searchQuery, setSearchQuery] = useState<string>('')

  useEffect(() => {
    if (mode) {
      setSelectedMonth(initialMonth || 'ALL')
      setSearchQuery('')
    }
  }, [mode, initialMonth])

  const availableMonths = useMemo(() => {
    const keys = new Set<string>()
    for (const s of allShipments) {
      const k = getMonthKey(s.createdAt)
      if (k) keys.add(k)
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a))
  }, [allShipments])

  const monthShipments = useMemo(() => {
    if (selectedMonth === 'ALL') return allShipments
    return allShipments.filter((s) => getMonthKey(s.createdAt) === selectedMonth)
  }, [allShipments, selectedMonth])

  const searchedShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return monthShipments
    return monthShipments.filter(
      (s) =>
        s.trackingNumber.toLowerCase().includes(q) ||
        s.orderId.toLowerCase().includes(q) ||
        (s.buyerName || '').toLowerCase().includes(q) ||
        (s.deliveryAddress || '').toLowerCase().includes(q),
    )
  }, [monthShipments, searchQuery])

  // KPI tính động theo tháng đang chọn
  const metrics = useMemo(() => {
    const delivered = monthShipments.filter((s) => ['DELIVERED', 'COMPLETED'].includes(s.status))
    const failed = monthShipments.filter((s) =>
      ['DELIVERY_FAILED', 'RETURNING', 'RETURNED'].includes(s.status),
    )
    const inProgress = monthShipments.filter(
      (s) =>
        !['DELIVERED', 'COMPLETED', 'CANCELLED', 'DELIVERY_FAILED', 'RETURNING', 'RETURNED'].includes(
          s.status,
        ),
    )
    const picked = monthShipments.filter((s) => PICKED_STATUSES.includes(s.status))
    const middle = monthShipments.filter((s) => TRANSIT_STATUSES.includes(s.status))

    const deliveredFreight = delivered.reduce((sum, s) => sum + Number(s.shippingFee || 0), 0)
    const pendingFreight = inProgress.reduce((sum, s) => sum + Number(s.shippingFee || 0), 0)
    const grossFreight = deliveredFreight
    const driverPayables = picked.length * 8000 + delivered.length * 9500
    const linehaulAndSoc = middle.length * 7000 + failed.length * 10000
    const totalCost = driverPayables + linehaulAndSoc
    const netProfit = grossFreight - totalCost
    const marginPct = grossFreight > 0 ? Math.round((netProfit / grossFreight) * 100) : 0
    const avgRevenue = delivered.length > 0 ? Math.round(deliveredFreight / delivered.length) : 0
    const avgProfit =
      delivered.length > 0 ? Math.round(netProfit / delivered.length) : 0

    return {
      deliveredCount: delivered.length,
      inProgressCount: inProgress.length,
      totalCount: monthShipments.length,
      deliveredFreight,
      pendingFreight,
      grossFreight,
      driverPayables,
      linehaulAndSoc,
      netProfit,
      marginPct,
      avgRevenue,
      avgProfit,
    }
  }, [monthShipments])

  // Bóc tách theo Shipper trong tháng đang chọn
  const driverBreakdown = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return drivers
      .filter((d) => {
        if (!q) return true
        return (
          d.name.toLowerCase().includes(q) ||
          (d.phone || '').toLowerCase().includes(q) ||
          (d.vehicleNumber || '').toLowerCase().includes(q)
        )
      })
      .map((d) => {
        const assigned = monthShipments.filter(
          (s) =>
            s.assignments?.some((a) => a.driver?.id === d.id) ||
            s.assignments?.some((a) => a.driver?.name?.toLowerCase() === d.name.toLowerCase()),
        )
        const pickedCount = assigned.filter((s) => PICKED_STATUSES.includes(s.status)).length
        const deliveredCount = assigned.filter((s) =>
          ['DELIVERED', 'COMPLETED'].includes(s.status),
        ).length
        const totalPayable = pickedCount * 8000 + deliveredCount * 9500
        const driverHub = hubs.find((h) => h.id === d.hubId) || d.hub

        return {
          driver: d,
          hub: driverHub,
          pickedCount,
          deliveredCount,
          totalPayable,
        }
      })
      .sort((a, b) => b.totalPayable - a.totalPayable)
  }, [drivers, monthShipments, hubs, searchQuery])

  // Bóc tách 4 cụm Mega SOC trong tháng đang chọn
  const socBreakdown = useMemo(() => {
    const destinationHubs = hubs.filter((h) => h.type !== 'SORTING_CENTER')
    const socList = [
      { id: 'hub-hcm-01', code: 'HCM01', name: 'Trung Tâm Phân Loại Bắc Củ Chi SOC', region: 'Miền Nam' },
      { id: 'hub-hn-01', code: 'HN01', name: 'Trung Tâm Phân Loại Mê Linh SOC', region: 'Miền Bắc' },
      { id: 'hub-dng-soc', code: 'DNG01', name: 'Trung Tâm Phân Loại Hòa Cầm SOC', region: 'Miền Trung' },
      { id: 'hub-ct-soc', code: 'CT01', name: 'Trung Tâm Phân Loại Trà Nóc SOC', region: 'Tây Nam Bộ' },
    ]

    return socList.map((soc) => {
      const memberHubs = destinationHubs.filter((h) => getParentSoc(h).id === soc.id)
      const memberHubIds = memberHubs.map((h) => h.id)
      const socShipments = monthShipments.filter((s) => {
        const matched = matchShipmentToHub(s, hubs)
        return matched && memberHubIds.includes(matched.id)
      })
      const transitCount = socShipments.filter((s) => TRANSIT_STATUSES.includes(s.status)).length
      const returnCount = socShipments.filter((s) =>
        ['DELIVERY_FAILED', 'RETURNING', 'RETURNED'].includes(s.status),
      ).length
      const totalCost = transitCount * 7000 + returnCount * 10000

      return {
        soc,
        memberHubCount: memberHubs.length,
        transitCount,
        returnCount,
        totalCost,
      }
    })
  }, [hubs, monthShipments, getParentSoc, matchShipmentToHub])

  if (!mode) return null

  const meta = MODAL_META[mode]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs animate-in fade-in duration-100">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden text-left">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0">
              {meta.icon}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{meta.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {meta.subtitle} • <strong className="text-slate-700">{monthShipments.length}</strong> bưu kiện
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Month Filter Bar + Search */}
        <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mr-1">
              <Calendar className="w-3.5 h-3.5" />
              Tháng:
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedMonth === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tất cả
            </button>
            {availableMonths.slice(0, 4).map((mKey) => (
              <button
                key={mKey}
                type="button"
                onClick={() => setSelectedMonth(mKey)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  selectedMonth === mKey
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {formatMonthLabel(mKey)}
              </button>
            ))}
            {availableMonths.length > 4 && (
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">Chọn tháng khác...</option>
                {availableMonths.map((mKey) => (
                  <option key={mKey} value={mKey}>
                    {formatMonthLabel(mKey)}
                  </option>
                ))}
              </select>
            )}
          </div>

          {(mode === 'FREIGHT' || mode === 'COURIER') && (
            <div className="relative sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={mode === 'FREIGHT' ? 'Tìm mã ZMX, tên khách...' : 'Tìm tên bưu tá, SĐT...'}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {mode === 'FREIGHT' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-xl">
                  <span className="text-[11px] text-emerald-700 font-semibold uppercase block">
                    Cước đã thực thu ({metrics.deliveredCount} đơn)
                  </span>
                  <p className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                    {formatMoney(metrics.deliveredFreight)}
                  </p>
                </div>
                <div className="p-4 bg-white border border-slate-200/80 rounded-xl">
                  <span className="text-[11px] text-slate-500 font-semibold uppercase block">
                    Chờ thu ({metrics.inProgressCount} đang giao)
                  </span>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {formatMoney(metrics.pendingFreight)}
                  </p>
                </div>
                <div className="p-4 bg-white border border-slate-200/80 rounded-xl">
                  <span className="text-[11px] text-slate-500 font-semibold uppercase block">
                    Bình quân cước / đơn đã giao
                  </span>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                    {formatMoney(metrics.avgRevenue)}
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[360px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3.5">Mã Vận Đơn</th>
                      <th className="py-2.5 px-3.5">Ngày Tạo</th>
                      <th className="py-2.5 px-3.5">Người Nhận &amp; Địa Chỉ</th>
                      <th className="py-2.5 px-3.5 text-right">Cước Phí</th>
                      <th className="py-2.5 px-3.5 text-center">Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {searchedShipments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">
                          Không có vận đơn nào trong tháng đã chọn.
                        </td>
                      </tr>
                    ) : (
                      searchedShipments.map((s) => {
                        const st = STATUS_STYLE[s.status] || {
                          label: s.status,
                          cls: 'bg-slate-100 text-slate-700',
                        }
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-3.5 font-mono font-bold text-slate-900">
                              {s.trackingNumber}
                              <div className="text-[10px] text-slate-400 font-sans font-normal">
                                #{s.orderId}
                              </div>
                            </td>
                            <td className="py-3 px-3.5 text-slate-500 tabular-nums whitespace-nowrap">
                              {s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '—'}
                            </td>
                            <td className="py-3 px-3.5">
                              <span className="font-semibold text-slate-800">{s.buyerName}</span>
                              <div className="text-[11px] text-slate-400 line-clamp-1">
                                {s.deliveryAddress}
                              </div>
                            </td>
                            <td className="py-3 px-3.5 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                              {formatMoney(Number(s.shippingFee || 0))}
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap ${st.cls}`}>
                                {st.label}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode === 'COURIER' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-200/80 rounded-xl">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Định mức chi trả thù lao Bưu tá
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Công lấy hàng (First-Mile): <b>8.000đ/đơn</b> • Công giao tận tay (Last-Mile):{' '}
                    <b>9.500đ/đơn</b>
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                    Tổng thù lao kỳ chọn
                  </span>
                  <b className="text-lg font-bold text-slate-900 tabular-nums">
                    {formatMoney(metrics.driverPayables)}
                  </b>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[360px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3.5">Bưu Tá &amp; SĐT</th>
                      <th className="py-2.5 px-3.5">Bưu Cục Trực Thuộc</th>
                      <th className="py-2.5 px-3.5 text-center">Đơn Lấy (8k)</th>
                      <th className="py-2.5 px-3.5 text-center">Đơn Giao (9.5k)</th>
                      <th className="py-2.5 px-3.5 text-right">Tổng Thù Lao</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {driverBreakdown.map((item) => (
                      <tr key={item.driver.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-slate-900">{item.driver.name}</span>
                          <div className="text-[11px] text-slate-400">
                            {item.driver.phone} • {item.driver.vehicleNumber || 'Xe máy'}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 text-slate-600">
                          {item.hub?.name || 'Chưa gán Hub'}
                        </td>
                        <td className="py-3 px-3.5 text-center font-semibold text-slate-700 tabular-nums">
                          {item.pickedCount} đơn
                        </td>
                        <td className="py-3 px-3.5 text-center font-semibold text-emerald-700 tabular-nums">
                          {item.deliveredCount} đơn
                        </td>
                        <td className="py-3 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                          {formatMoney(item.totalPayable)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode === 'LINEHAUL' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Phân bổ chi phí xe tải liên tỉnh &amp; cụm Mega SOC
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Linehaul + SOC: <b>7.000đ/bưu kiện</b> • Xử lý hoàn bưu kiện (RTO):{' '}
                    <b>10.000đ/đơn</b>
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                    Tổng chi phí tuyến
                  </span>
                  <b className="text-lg font-bold text-slate-900 tabular-nums">
                    {formatMoney(metrics.linehaulAndSoc)}
                  </b>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3.5">Cụm Mega SOC &amp; Vùng</th>
                      <th className="py-2.5 px-3.5 text-center">Bưu Cục Vệ Tinh</th>
                      <th className="py-2.5 px-3.5 text-center">Trung Chuyển</th>
                      <th className="py-2.5 px-3.5 text-center">Đơn Hoàn / RTO</th>
                      <th className="py-2.5 px-3.5 text-right">Tổng Chi Phí</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {socBreakdown.map((item) => (
                      <tr key={item.soc.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-slate-900">{item.soc.name}</span>
                          <div className="text-[11px] text-slate-500">{item.soc.region}</div>
                        </td>
                        <td className="py-3 px-3.5 text-center text-slate-600 tabular-nums">
                          {item.memberHubCount} Hubs
                        </td>
                        <td className="py-3 px-3.5 text-center font-semibold text-slate-800 tabular-nums">
                          {item.transitCount} kiện
                        </td>
                        <td className="py-3 px-3.5 text-center font-semibold text-rose-600 tabular-nums">
                          {item.returnCount} kiện
                        </td>
                        <td className="py-3 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                          {formatMoney(item.totalCost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode === 'EBITDA' && (
            <div className="space-y-4">
              <div className="bg-slate-900 text-white p-5 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                  <span className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">
                    Cân Đối Thu - Chi Vận Tải ({selectedMonth === 'ALL' ? 'Toàn thời gian' : formatMonthLabel(selectedMonth)})
                  </span>
                  <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded tabular-nums">
                    Biên lợi nhuận: {metrics.marginPct}%
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-200">
                    <span className="font-semibold">(+) Doanh Thu Cước Thực Thu (Đã Giao)</span>
                    <b className="tabular-nums text-emerald-400 text-sm">
                      {formatMoney(metrics.grossFreight)}
                    </b>
                  </div>
                  <div className="flex justify-between items-center text-slate-300 pl-4">
                    <span>(-) Lương &amp; Thù Lao Bưu Tá</span>
                    <b className="tabular-nums text-rose-400">
                      -{formatMoney(metrics.driverPayables)}
                    </b>
                  </div>
                  <div className="flex justify-between items-center text-slate-300 pl-4">
                    <span>(-) Xe Tải Linehaul &amp; Kho Mega SOC</span>
                    <b className="tabular-nums text-rose-400">
                      -{formatMoney(metrics.linehaulAndSoc)}
                    </b>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-800 pt-2.5 text-sm font-bold text-white">
                    <span>(=) Lợi Nhuận Ròng Vận Tải (EBITDA)</span>
                    <b className="tabular-nums text-emerald-400 text-base">
                      {formatMoney(metrics.netProfit)}
                    </b>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-0.5">
                  <span className="text-slate-500 font-medium">Doanh thu bình quân / đơn</span>
                  <p className="text-base font-bold text-slate-900 tabular-nums">
                    {formatMoney(metrics.avgRevenue)}
                  </p>
                </div>
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-0.5">
                  <span className="text-emerald-800 font-medium">Lợi nhuận ròng / đơn</span>
                  <p className="text-base font-bold text-emerald-700 tabular-nums">
                    +{formatMoney(metrics.avgProfit)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 flex justify-end bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  )
}
