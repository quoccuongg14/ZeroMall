import React, { useState, useEffect } from 'react'
import { DriverPickupConfirmModal } from './DriverPickupConfirmModal'
import { DriverDeliveryConfirmModal } from './DriverDeliveryConfirmModal'
import { DriverReturnPickupCard } from './DriverReturnPickupCard'
import type { ReturnData } from '../../../services/return.service'
import { DemoNextStepButton } from '../../common/DemoNextStepButton'

export interface Shipment {
  id: string
  orderId: string
  trackingNumber: string
  buyerName: string
  buyerPhone: string
  deliveryAddress: string
  pickupAddress?: {
    id?: string
    name?: string
    contactName?: string
    phone?: string
    address?: string
    ward?: string
    district?: string
    province?: string
  }
  codAmount: number
  status: string
  currentHub?: { name: string }
  package?: { weight: number; itemsSummary?: string }
  deliveredAt?: string
  pickedUpAt?: string
  updatedAt?: string
  assignments?: Array<{
    id: string
    type: string
    status: string
    driverId?: string
    driver?: { id?: string; name?: string; phone?: string; vehicleNumber?: string }
    proofImage?: string
    note?: string
    completedAt?: string
  }>
  attempts?: Array<{
    id: string
    attemptNumber: number
    failureReason: string
    note?: string
    createdAt: string
  }>
}

export interface DriverOrdersTabProps {
  pickupTasks: Shipment[]
  holdingTasks?: Shipment[]
  holdingReturnTasks?: ReturnData[]
  deliveryTasks: Shipment[]
  returnTasks?: ReturnData[]
  completedPickupTasks?: Shipment[]
  completedDeliveryTasks?: Shipment[]
  failedDeliveryTasks?: Shipment[]
  initialSubTab?: 'PICKUP' | 'DELIVERY' | 'HISTORY'
  onSubTabChange?: (tab: 'PICKUP' | 'DELIVERY' | 'HISTORY') => void
  onConfirmReturnPickup?: (ret: ReturnData) => Promise<void>
  onDeliverReturnToSeller?: (ret: ReturnData) => Promise<void>
  onQuickHandoverReturn?: (ret: ReturnData, autoCompleteRefund: boolean) => Promise<void>
  onUpdateStatus: (shipmentId: string, status: string, failureReason?: string, proofImage?: string) => Promise<void>
  actionLoading: boolean
  onShowFailModal: (shipment: Shipment) => void
  isOnline?: boolean
  onOpenCheckIn?: () => void
}

export interface BarcodeModalInfo {
  trackingNumber: string
  title: string
  typeLabel: string
  isReturn?: boolean
  packageSummary: string
  senderInfo: string
  recipientInfo: string
  codAmount?: number
}

/**
 * Format currency helper in Vietnamese Dong
 */
const formatMoney = (val: number) => (val || 0).toLocaleString('vi-VN') + 'đ'

/**
 * DriverOrdersTab Component
 * Orders management tab for Shipper App with sub-tabs for Pickup (Lấy Hàng) and Delivery (Giao Hàng).
 * Implements SPX privacy rules (buyer info is hidden during pickup phase).
 */
export const DriverOrdersTab: React.FC<DriverOrdersTabProps> = ({
  pickupTasks,
  holdingTasks = [],
  holdingReturnTasks = [],
  deliveryTasks,
  returnTasks = [],
  completedPickupTasks = [],
  completedDeliveryTasks = [],
  failedDeliveryTasks = [],
  initialSubTab,
  onSubTabChange,
  onConfirmReturnPickup,
  onDeliverReturnToSeller,
  onQuickHandoverReturn,
  onUpdateStatus,
  actionLoading,
  onShowFailModal,
  isOnline = true,
  onOpenCheckIn,
}) => {
  const [subTab, setSubTab] = useState<'PICKUP' | 'DELIVERY' | 'HISTORY'>(initialSubTab || 'PICKUP')
  const holdingDeliveryTasks = deliveryTasks.filter((s) => s.status === 'OUT_FOR_DELIVERY')
  const totalPending = pickupTasks.length + returnTasks.length
  const totalHolding = holdingTasks.length + holdingReturnTasks.length + holdingDeliveryTasks.length
  const [pickupFilter, setPickupFilter] = useState<'PENDING' | 'HOLDING' | 'RETURNS'>(
    totalPending === 0 && totalHolding > 0 ? 'HOLDING' : 'PENDING'
  )
  const [confirmPickupShipment, setConfirmPickupShipment] = useState<Shipment | null>(null)
  const [deliveryConfirmShipment, setDeliveryConfirmShipment] = useState<Shipment | null>(null)
  const [previewProofImage, setPreviewProofImage] = useState<string | null>(null)
  const [barcodeModalInfo, setBarcodeModalInfo] = useState<BarcodeModalInfo | null>(null)

  // Sub-filters cho tab Lịch Sử & Thu Nhập
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'DELIVERY' | 'PICKUP' | 'FAILED'>('ALL')
  const [historySearch, setHistorySearch] = useState<string>('')

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab)
    }
  }, [initialSubTab])

  const handleSelectSubTab = (tab: 'PICKUP' | 'DELIVERY' | 'HISTORY') => {
    setSubTab(tab)
    if (onSubTabChange) onSubTabChange(tab)
  }

  const totalHistoryCount = completedPickupTasks.length + completedDeliveryTasks.length + failedDeliveryTasks.length

  const renderActiveDeliveryCard = (shipment: Shipment, keyPrefix = 'del') => (
    <div
      key={`${keyPrefix}-${shipment.id}`}
      className="bg-white border-2 border-emerald-500/80 rounded-2xl p-4 space-y-3 shadow-xs"
    >
      {/* Header: Tracking & Role + Active Pulsing Status Badge */}
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[10px]">Mã vận đơn:</span>
          <span className="font-mono font-black text-emerald-700 text-xs">
            {shipment.trackingNumber}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <DemoNextStepButton
            identifier={shipment.trackingNumber || shipment.orderId}
            portal="driver"
            compact
          />
          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
            🛵 Đơn Giao Khách
          </span>
          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            💰 +8.000đ
          </span>
          <span className="px-2 py-0.5 bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-bold rounded-md animate-pulse">
            Đang giao
          </span>
          {(shipment.attempts?.length || 0) > 0 && (
            <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black rounded-md">
              ⚠️ Giao lại (Đã lỡ {shipment.attempts!.length}/3)
            </span>
          )}
        </div>
      </div>

      {/* Customer Information & Address */}
      <div className="space-y-2 text-xs">
        <div>
          <p className="font-bold text-slate-900 text-sm">
            {shipment.buyerName} {shipment.buyerPhone && `• ${shipment.buyerPhone}`}
          </p>
        </div>

        <div className="flex items-start gap-1.5 text-slate-700">
          <span className="text-sm shrink-0">📍</span>
          <p className="text-xs leading-relaxed text-slate-700 font-medium">
            {shipment.deliveryAddress}
          </p>
        </div>

        {/* Earning & COD Box */}
        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <div className="p-2.5 bg-emerald-50 border border-emerald-200/80 rounded-xl text-emerald-900 flex justify-between items-center">
            <span className="flex items-center gap-1 text-[11px]">
              <span>💰</span> Thù lao:
            </span>
            <span className="font-black text-emerald-700 text-xs">+8.000đ</span>
          </div>
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 flex justify-between items-center">
            <span className="flex items-center gap-1 text-[11px]">
              <span>💵</span> Thu COD:
            </span>
            <span className="font-black text-amber-700 text-xs">
              {formatMoney(shipment.codAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
        <a
          href={`tel:${shipment.buyerPhone}`}
          className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition text-center flex items-center justify-center gap-1 cursor-pointer"
        >
          📞 Gọi Khách
        </a>

        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(shipment.deliveryAddress)}`}
          target="_blank"
          rel="noreferrer"
          className="py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-xl text-xs transition text-center flex items-center justify-center gap-1 cursor-pointer border border-sky-200/50"
        >
          🗺️ Dẫn Đường
        </a>

        <button
          type="button"
          onClick={() => setDeliveryConfirmShipment(shipment)}
          disabled={actionLoading}
          className="col-span-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
        >
          <span>✅ Giao Thành Công & Thu COD</span>
        </button>

        <button
          type="button"
          onClick={() => onShowFailModal(shipment)}
          disabled={actionLoading}
          className="col-span-2 py-2 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 disabled:opacity-50 disabled:cursor-not-allowed text-rose-600 font-bold rounded-xl text-xs transition cursor-pointer border border-rose-200/80 flex items-center justify-center gap-1.5"
        >
          <span>❌ Giao Thất Bại (Lần {(shipment.attempts?.length || 0) + 1}/3)</span>
        </button>
      </div>
    </div>
  )

  // Nếu tài xế chưa vào ca (OFFLINE): Khóa toàn bộ danh sách đơn hàng theo chuẩn SPX
  if (!isOnline) {
    return (
      <div className="w-full max-w-md mx-auto py-12 px-4 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner border border-slate-200">
          🔒
        </div>
        <div className="space-y-1.5 max-w-xs mx-auto">
          <h3 className="text-base font-black text-slate-800 tracking-wide">
            CHƯA VÀO CA LÀM VIỆC (OFFLINE)
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Theo quy định SPX, danh sách đơn lấy và giao hàng chỉ được mở khóa sau khi bạn hoàn tất điểm danh đầu ca (Xác thực khuôn mặt & GPS tại Bưu cục).
          </p>
        </div>
        {onOpenCheckIn && (
          <button
            type="button"
            onClick={onOpenCheckIn}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition shadow-md hover:shadow-lg inline-flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <span>📸</span> Điểm Danh Vào Ca Ngay
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-4 font-sans text-slate-800">
      {/* 1. Sub-Tab Switcher (3 Tabs: Lấy Hàng • Giao Hàng • Lịch Sử) */}
      <div className="flex p-1 bg-slate-100 rounded-2xl gap-1 border border-slate-200/60 shadow-xs">
        <button
          type="button"
          onClick={() => handleSelectSubTab('PICKUP')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'PICKUP'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          <span>🏪 Lấy Hàng</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              subTab === 'PICKUP' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {pickupTasks.length + holdingTasks.length + returnTasks.length + holdingReturnTasks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSubTab('DELIVERY')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'DELIVERY'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          <span>🛵 Giao Hàng</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              subTab === 'DELIVERY' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {deliveryTasks.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSubTab('HISTORY')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'HISTORY'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
          }`}
        >
          <span>📜 Lịch Sử</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              subTab === 'HISTORY' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {totalHistoryCount}
          </span>
        </button>
      </div>

      {/* 2. Sub-Tab Content: LẤY HÀNG (PICKUP) */}
      {subTab === 'PICKUP' && (
        <div className="space-y-3">
          {/* Sub-segmented filter: Cần Lấy vs Đang Giữ Trên Xe */}
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setPickupFilter('PENDING')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                pickupFilter === 'PENDING'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📋 Cần Lấy</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                pickupFilter === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'
              }`}>
                {pickupTasks.length + returnTasks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPickupFilter('HOLDING')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                pickupFilter === 'HOLDING'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🚚 Đang Giữ Trên Xe</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                pickupFilter === 'HOLDING' ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600'
              }`}>
                {totalHolding}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPickupFilter('RETURNS')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                pickupFilter === 'RETURNS'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🔄 Thu Hồi Trả</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                pickupFilter === 'RETURNS' ? 'bg-white/25 text-white' : 'bg-orange-100 text-orange-700'
              }`}>
                {returnTasks.length}
              </span>
            </button>
          </div>

          {/* CHẾ ĐỘ 3: THU HỒI HÀNG HOÀN TỪ NGƯỜI MUA (REVERSE LOGISTICS) */}
          {pickupFilter === 'RETURNS' && (
            returnTasks.length === 0 ? (
              <div className="py-10 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
                <span className="text-4xl block">🔄</span>
                <p className="text-xs font-bold text-slate-600">Không có đơn cần thu hồi</p>
                <p className="text-[11px] text-slate-400">
                  Khi Người Bán duyệt yêu cầu trả hàng và khách yêu cầu Shipper đến lấy, đơn sẽ hiển thị tại đây để bạn đến thu hồi bưu kiện.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {returnTasks.map((ret) => (
                  <DriverReturnPickupCard
                    key={ret.id}
                    returnData={ret}
                    actionLoading={actionLoading}
                    onConfirmPickup={async (r) => {
                      if (onConfirmReturnPickup) {
                        await onConfirmReturnPickup(r)
                      }
                    }}
                    onQuickHandoverAndRefund={
                      onQuickHandoverReturn
                        ? async (r) => {
                            await onQuickHandoverReturn(r, true)
                          }
                        : undefined
                    }
                  />
                ))}
              </div>
            )
          )}

          {/* CHẾ ĐỘ 1: CẦN LẤY (GỒM CẢ ĐƠN LẤY TẠI SHOP VÀ ĐƠN THU HỒI TỪ KHÁCH TRÊN CÙNG LỘ TRÌNH) */}
          {pickupFilter === 'PENDING' && (
            pickupTasks.length === 0 && returnTasks.length === 0 ? (
              <div className="py-10 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
                <span className="text-4xl block">🏪</span>
                <p className="text-xs font-bold text-slate-600">Không có đơn cần đi lấy</p>
                <p className="text-[11px] text-slate-400">
                  {holdingTasks.length > 0
                    ? `Bạn đang giữ ${holdingTasks.length} kiện hàng đã lấy trên xe. Chuyển sang thẻ "Đang Giữ Trên Xe" để xem chi tiết.`
                    : 'Các đơn lấy hàng từ Người Bán và thu hồi từ Người Mua sẽ xuất hiện tại đây khi được phân công.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* 1. Các đơn thu hồi đổi trả từ Người Mua */}
                {returnTasks.map((ret) => (
                  <div key={`ret-${ret.id}`} className="space-y-1">
                    <DriverReturnPickupCard
                      returnData={ret}
                      actionLoading={actionLoading}
                      onConfirmPickup={async (r) => {
                        if (onConfirmReturnPickup) {
                          await onConfirmReturnPickup(r)
                        }
                      }}
                      onQuickHandoverAndRefund={
                        onQuickHandoverReturn
                          ? async (r) => {
                              await onQuickHandoverReturn(r, true)
                            }
                          : undefined
                      }
                    />
                  </div>
                ))}

                {/* 2. Các đơn lấy hàng từ Người Bán */}
                {pickupTasks.map((shipment) => {
                  const shopName = shipment.pickupAddress?.name || 'Kho Người Bán'
                  const shopPhone = shipment.pickupAddress?.phone || ''
                  
                  const addressParts = [
                    shipment.pickupAddress?.address,
                    shipment.pickupAddress?.ward,
                    shipment.pickupAddress?.district,
                    shipment.pickupAddress?.province,
                  ]
                    .filter(Boolean)
                    .map((s) => String(s).trim())
                    .filter(Boolean)

                  const uniqueParts: string[] = []
                  for (const part of addressParts) {
                    if (!uniqueParts.some((p) => p.toLowerCase() === part.toLowerCase())) {
                      uniqueParts.push(part)
                    }
                  }
                  const shopAddress = uniqueParts.length > 0 ? uniqueParts.join(', ') : 'Chưa cập nhật địa chỉ kho'
                  const packageSummary = shipment.package?.itemsSummary || 'Sản phẩm ZeroMall'
                  const packageWeight = shipment.package?.weight ?? 0.5
                  const isAssigned = shipment.status === 'PICKUP_ASSIGNED'

                  return (
                    <div
                      key={shipment.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3 shadow-xs hover:border-emerald-300 transition-colors"
                    >
                      {/* Header: Tracking & Status */}
                      <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 text-[10px]">Mã đơn:</span>
                          <span className="font-mono font-bold text-emerald-700 text-xs">
                            {shipment.trackingNumber}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DemoNextStepButton
                            identifier={shipment.trackingNumber || shipment.orderId}
                            portal="delivery"
                            compact
                          />
                          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                            💰 +8.000đ
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                              isAssigned
                                ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                            }`}
                          >
                            {isAssigned ? 'Đã gán' : 'Đang đến lấy'}
                          </span>
                        </div>
                      </div>

                      {/* Shop Details */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-start gap-1.5">
                          <span className="text-sm">🏪</span>
                          <div className="flex-1">
                            <p className="font-bold text-slate-900 text-sm">{shopName}</p>
                            {shopPhone && (
                              <p className="text-slate-500 text-[11px] font-medium">SĐT Shop: {shopPhone}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 text-slate-700">
                          <span className="text-sm shrink-0">📍</span>
                          <p className="text-xs leading-relaxed text-slate-700 font-medium">
                            {shopAddress}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-1.5 text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 text-[11px]">
                          <div className="flex items-center gap-1.5 truncate">
                            <span>📦</span>
                            <span className="font-medium truncate">{packageSummary}</span>
                            <span className="font-bold text-slate-700 shrink-0">({packageWeight} kg)</span>
                          </div>
                          <span className="font-bold text-emerald-700 shrink-0 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[10px]">
                            Thù lao: +8.000đ
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                        {shopPhone ? (
                          <a
                            href={`tel:${shopPhone}`}
                            className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition text-center flex items-center justify-center gap-1 cursor-pointer"
                          >
                            📞 Gọi Shop
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="py-2.5 bg-slate-50 text-slate-400 font-bold rounded-xl text-xs text-center flex items-center justify-center gap-1 cursor-not-allowed"
                          >
                            📞 Chưa có SĐT
                          </button>
                        )}

                        <a
                          href={`https://maps.google.com/?q=${encodeURIComponent(shopAddress)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-xl text-xs transition text-center flex items-center justify-center gap-1 cursor-pointer border border-sky-200/50"
                        >
                          🗺️ Dẫn Đường
                        </a>

                        <button
                          type="button"
                          onClick={() => setConfirmPickupShipment(shipment)}
                          disabled={actionLoading}
                          className="col-span-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                        >
                          <span>📦 Xác Nhận Đã Lấy</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          )}

          {/* CHẾ ĐỘ 2: ĐANG GIỮ TRÊN XE (BAO GỒM ĐƠN NHẬN BÀN GIAO VỀ HUB & ĐƠN ĐANG ĐI GIAO KHÁCH) */}
          {pickupFilter === 'HOLDING' && (
            totalHolding === 0 ? (
              <div className="py-10 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
                <span className="text-4xl block">🚚</span>
                <p className="text-xs font-bold text-slate-600">Chưa có kiện hàng nào trên xe</p>
                <p className="text-[11px] text-slate-400">
                  Sau khi bạn bấm &ldquo;Xác nhận đã lấy&rdquo; tại Shop, thu hồi từ Người Mua, hoặc &ldquo;Quét Nhận Lên Xe&rdquo; đi giao từ Bưu cục, kiện hàng đang giữ trên xe sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3 flex items-center justify-between text-xs text-teal-900">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🚚</span>
                    <div className="space-y-1">
                      <p className="font-black">
                        Đang giữ {totalHolding} kiện hàng trên xe
                      </p>
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                        {holdingDeliveryTasks.length > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200">
                            🛵 {holdingDeliveryTasks.length} đơn giao khách
                          </span>
                        )}
                        {holdingTasks.length > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 border border-teal-300">
                            🏪 {holdingTasks.length} đơn nhận (bàn giao về Hub)
                          </span>
                        )}
                        {holdingReturnTasks.length > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 border border-orange-200">
                            🔄 {holdingReturnTasks.length} đơn thu hồi (bàn giao Hub)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 0. Các đơn giao hàng đang giữ trên xe đi phát tận nhà (Last-Mile OUT_FOR_DELIVERY) */}
                {holdingDeliveryTasks.map((shipment) => renderActiveDeliveryCard(shipment, 'holding-del'))}

                {/* 1. Các đơn thu hồi hoàn trả đang giữ trên xe (Reverse Logistics) */}
                {holdingReturnTasks.map((ret) => {
                  const trackingNum = ret.returnTrackingNumber || ret.returnNumber
                  const buyerName = ret.shipment?.buyerName || 'Người Mua'
                  const buyerPhone = ret.shipment?.buyerPhone || ''
                  const buyerAddress = ret.shipment?.deliveryAddress || 'Địa chỉ khách hàng'
                  const shopName = ret.shipment?.pickupAddress?.name || 'Kho Người Bán'
                  const shopPhone = ret.shipment?.pickupAddress?.phone || ''
                  const shopAddress = [
                    ret.shipment?.pickupAddress?.address,
                    ret.shipment?.pickupAddress?.ward,
                    ret.shipment?.pickupAddress?.district,
                    ret.shipment?.pickupAddress?.province,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'Kho Shop'
                  const itemsSummary =
                    ret.items?.map((it) => `${it.productName} (x${it.quantity})`).join(', ') ||
                    'Sản phẩm hoàn trả'
                  const proofImg = ret.evidences?.find((e) => e.fileType === 'IMAGE')?.fileUrl

                  return (
                    <div
                      key={`holding-ret-${ret.id}`}
                      className="bg-white border-2 border-orange-200/90 rounded-2xl p-4 space-y-3 shadow-xs hover:border-orange-300 transition-colors"
                    >
                      {/* Header */}
                      <div className="flex justify-between items-center text-xs pb-2 border-b border-orange-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-orange-500 text-[10px] font-bold">Mã thu hồi:</span>
                          <span className="font-mono font-black text-orange-700 text-xs">
                            {trackingNum}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-teal-100 text-teal-800 border border-teal-200">
                            🚚 Trên Xe
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-orange-100 text-orange-800 border border-orange-200">
                            🔄 Đơn Thu Hồi • Bàn Giao Hub
                          </span>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900 flex items-center gap-1">
                              <span>👤 Đã lấy từ:</span> <span>{buyerName}</span>
                              {buyerPhone && <span className="text-slate-500 font-normal">({buyerPhone})</span>}
                            </p>
                            <p className="text-[11px] text-slate-500">📍 Lấy tại: {buyerAddress}</p>
                          </div>
                          {proofImg && (
                            <button
                              type="button"
                              onClick={() => setPreviewProofImage(proofImg)}
                              className="shrink-0 relative group cursor-pointer"
                              title="Xem ảnh bằng chứng đã chụp"
                            >
                              <img
                                src={proofImg}
                                alt="Return Proof"
                                className="w-12 h-12 object-cover rounded-xl border-2 border-orange-400 shadow-xs"
                              />
                              <span className="absolute inset-0 bg-black/30 rounded-xl flex items-center justify-center text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                                🔍
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Điểm chuyển tiếp: Shop nhận hàng hoàn */}
                        <div className="bg-orange-50/70 p-2.5 rounded-xl border border-orange-100 text-[11px] space-y-1 text-slate-700">
                          <p className="font-bold text-orange-950 flex items-center gap-1">
                            <span>🏪 Gửi về Shop:</span> <span>{shopName}</span>
                            {shopPhone && <span className="text-slate-500 font-normal">({shopPhone})</span>}
                          </p>
                          <p className="text-[10px] text-slate-500">📍 Địa chỉ Shop: {shopAddress}</p>
                          <div className="flex items-center justify-between pt-1 border-t border-orange-100/80 text-[11px]">
                            <span className="text-slate-600 truncate max-w-[200px]">📦 Bưu kiện: <strong>{itemsSummary}</strong></span>
                            <span className="text-emerald-700 font-bold shrink-0">Thu khách: 0đ</span>
                          </div>
                        </div>
                      </div>

                      {/* Bàn Giao Bưu Cục */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-amber-900">
                          <span className="text-base shrink-0">🏢</span>
                          <div className="flex-1 leading-snug">
                            <p className="font-bold text-amber-950">Chờ Bưu Cục Quét Nhập Kho Hàng Hoàn</p>
                            <p className="text-amber-800 text-[10px] mt-0.5">
                              Mang kiện hàng về Bưu Cục để nhân viên bắn súng quét mã vạch RTX xác nhận nhập kho (RETURN_INBOUND).
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setBarcodeModalInfo({
                                  trackingNumber: trackingNum,
                                  title: 'Mã Bàn Giao Hàng Hoàn',
                                  typeLabel: 'Reverse Inbound Barcode / Quét Nhập Kho',
                                  isReturn: true,
                                  packageSummary: itemsSummary,
                                  senderInfo: `Khách gửi: ${buyerName} • ${buyerPhone}`,
                                  recipientInfo: `Gửi về Shop: ${shopName}`,
                                  codAmount: 0,
                                })
                              }
                              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>📱</span> Mã Barcode Bàn Giao
                            </button>

                            <button
                              type="button"
                              disabled={actionLoading}
                              title="Bàn giao kiện hoàn trực tiếp về kho Shop (Shop tự mở kiện kiểm tra)"
                              onClick={async () => {
                                if (onQuickHandoverReturn) {
                                  await onQuickHandoverReturn(ret, false)
                                } else if (onDeliverReturnToSeller) {
                                  await onDeliverReturnToSeller(ret)
                                }
                              }}
                              className="py-2.5 px-3 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 font-bold rounded-xl text-[11px] transition cursor-pointer disabled:opacity-50 shrink-0"
                            >
                              🏪 Bàn Giao Về Shop
                            </button>
                          </div>

                          {onQuickHandoverReturn && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              title="Rút gọn: Bàn giao về Shop + Hoàn tiền ví Khách + Thu hồi tiền Shop + Nhập lại kho"
                              onClick={async () => {
                                await onQuickHandoverReturn(ret, true)
                              }}
                              className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50 shadow-xs flex items-center justify-center gap-1.5"
                            >
                              <span>⚡ Bàn Giao & Hoàn Tiền Luôn (Thu Hồi Tiền Shop)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {/* 2. Các đơn lấy từ Shop (Forward Logistics) */}
                {holdingTasks.map((shipment) => {
                  const shopName = shipment.pickupAddress?.name || 'Kho Người Bán'
                  const shopPhone = shipment.pickupAddress?.phone || ''
                  const pickupAssignment = shipment.assignments?.find((a) => a.type === 'PICKUP')
                  const proofImg = pickupAssignment?.proofImage

                  const addressParts = [
                    shipment.pickupAddress?.address,
                    shipment.pickupAddress?.ward,
                    shipment.pickupAddress?.district,
                    shipment.pickupAddress?.province,
                  ]
                    .filter(Boolean)
                    .map((s) => String(s).trim())
                    .filter(Boolean)

                  const uniqueParts: string[] = []
                  for (const part of addressParts) {
                    if (!uniqueParts.some((p) => p.toLowerCase() === part.toLowerCase())) {
                      uniqueParts.push(part)
                    }
                  }
                  const shopAddress = uniqueParts.length > 0 ? uniqueParts.join(', ') : 'Kho Shop'
                  const packageSummary = shipment.package?.itemsSummary || 'Sản phẩm ZeroMall'

                  return (
                    <div
                      key={shipment.id}
                      className="bg-white border-2 border-teal-200/80 rounded-2xl p-4 space-y-3 shadow-xs"
                    >
                      {/* Header */}
                      <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 text-[10px]">Mã vận đơn:</span>
                          <span className="font-mono font-black text-emerald-700 text-xs">
                            {shipment.trackingNumber}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DemoNextStepButton
                            identifier={shipment.trackingNumber || shipment.orderId}
                            portal="delivery"
                            compact
                          />
                          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                            💰 +8.000đ
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-teal-100 text-teal-800 border border-teal-300">
                            🏪 Đơn Nhận • Bàn Giao Về Hub
                          </span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900">{shopName}</p>
                            {shopPhone && (
                              <p className="text-slate-500 text-[11px] font-medium">SĐT Shop: {shopPhone}</p>
                            )}
                            <p className="text-[11px] text-slate-500 mt-0.5">📍 Lấy từ: {shopAddress}</p>
                          </div>
                          {proofImg && (
                            <button
                              type="button"
                              onClick={() => setPreviewProofImage(proofImg)}
                              className="shrink-0 relative group cursor-pointer"
                              title="Xem ảnh POP đã chụp"
                            >
                              <img
                                src={proofImg}
                                alt="POP Proof"
                                className="w-12 h-12 object-cover rounded-xl border-2 border-emerald-500 shadow-xs"
                              />
                              <span className="absolute inset-0 bg-black/30 rounded-xl flex items-center justify-center text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                                🔍
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] space-y-1 text-slate-600">
                          <div className="flex items-center justify-between">
                            <span>Bưu kiện: <strong>{packageSummary}</strong></span>
                            {shipment.codAmount > 0 && (
                              <span className="text-amber-700 font-bold">COD: {formatMoney(shipment.codAmount)}</span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Giao đến: {shipment.buyerName} • {shipment.deliveryAddress}
                          </p>
                        </div>
                      </div>

                      {/* Bàn Giao Bưu Cục (Chuẩn Quy Trình SPX) */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-amber-900">
                          <span className="text-base shrink-0">🏢</span>
                          <div className="flex-1 leading-snug">
                            <p className="font-bold text-amber-950">Chờ Nhân Viên Bưu Cục Quét Nhập Kho</p>
                            <p className="text-amber-800 text-[10px] mt-0.5">
                              Tài xế mang gói hàng về bàn tiếp nhận tại Bưu Cục. Nhân viên kho bắn súng quét mã để xác nhận nhập kho và giải phóng trách nhiệm cho bạn.
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <DemoNextStepButton
                            identifier={shipment.trackingNumber || shipment.orderId}
                            portal="delivery"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setBarcodeModalInfo({
                                trackingNumber: shipment.trackingNumber,
                                title: 'Mã Bàn Giao Bưu Cục',
                                typeLabel: 'Inbound Barcode / Đơn Lấy Tại Shop',
                                isReturn: false,
                                packageSummary: shipment.package?.itemsSummary || 'Sản phẩm ZeroMall',
                                senderInfo: `Shop: ${shopName}${shopPhone ? ` • ${shopPhone}` : ''}`,
                                recipientInfo: `Giao đến: ${shipment.buyerName}`,
                                codAmount: shipment.codAmount || 0,
                              })
                            }
                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>📱</span> Mã Barcode Bàn Giao
                          </button>

                          <button
                            type="button"
                            disabled={actionLoading}
                            title="Mô phỏng Bưu cục quét nhận nhập kho (Dành cho thử nghiệm)"
                            onClick={async () => {
                              if (window.confirm(`[MÔ PHỎNG TEST] Xác nhận giả lập Bưu Cục đã quét nhận kiện hàng ${shipment.trackingNumber} nhập kho?`)) {
                                await onUpdateStatus(shipment.id, 'AT_ORIGIN_HUB')
                              }
                            }}
                            className="py-2.5 px-3 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold rounded-xl text-[11px] transition cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            🧪 Test Nhập Kho
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          )}
        </div>
      )}

      {/* 3. Sub-Tab Content: GIAO HÀNG (DELIVERY) */}
      {subTab === 'DELIVERY' && (() => {
        const pendingHubPickupTasks = deliveryTasks.filter((s) => s.status === 'DELIVERY_ASSIGNED')
        const activeDeliveryTasks = deliveryTasks.filter((s) => s.status === 'OUT_FOR_DELIVERY')
        const retryDeliveryTasks = deliveryTasks.filter((s) => s.status === 'DELIVERY_FAILED')

        if (deliveryTasks.length === 0) {
          return (
            <div className="py-10 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
              <span className="text-4xl block">📦</span>
              <p className="text-xs font-bold text-slate-700">Chưa có đơn hàng nào cần giao</p>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                Khi Bưu cục phân tuyến cho bạn, các kiện hàng sẽ xuất hiện tại đây để bạn tới bưu cục quét nhận lên xe.
              </p>
            </div>
          )
        }

        return (
          <div className="space-y-4">
            {/* Phân đoạn 1: Kiện hàng bưu cục đã gán, chờ Shipper tới bưu cục nhận & quét lên xe */}
            {pendingHubPickupTasks.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">🏢</span>
                    <h4 className="text-xs font-black text-teal-800 uppercase tracking-wide">
                      Chờ Quét Nhận Tại Bưu Cục ({pendingHubPickupTasks.length})
                    </h4>
                  </div>
                  <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                    Chưa lên xe
                  </span>
                </div>

                {/* Nút nhận hàng loạt nếu có nhiều hơn 1 đơn */}
                {pendingHubPickupTasks.length > 1 && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={async () => {
                      for (const s of pendingHubPickupTasks) {
                        await onUpdateStatus(s.id, 'OUT_FOR_DELIVERY')
                      }
                    }}
                    className="w-full py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5 active:scale-98"
                  >
                    <span>🛵</span>
                    <span>Quét Nhận Toàn Bộ ({pendingHubPickupTasks.length} kiện) Lên Xe Máy</span>
                  </button>
                )}

                {/* Danh sách các kiện đang ở kệ phân tuyến tại bưu cục */}
                {pendingHubPickupTasks.map((shipment) => (
                  <div
                    key={shipment.id}
                    className="bg-teal-50/40 border border-teal-200 rounded-2xl p-3.5 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex justify-between items-center text-xs pb-1.5 border-b border-teal-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 text-[10px]">Mã:</span>
                        <span className="font-mono font-black text-teal-800 text-xs">
                          {shipment.trackingNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          💰 +8.000đ
                        </span>
                        <span className="px-2 py-0.5 bg-teal-100/80 text-teal-800 border border-teal-300 text-[10px] font-bold rounded-md flex items-center gap-1">
                          <span>⏳</span> Chờ Shipper Nhận
                        </span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1">
                      <div className="flex items-start gap-1 text-slate-700">
                        <span className="text-xs shrink-0">📍</span>
                        <p className="text-[11px] leading-relaxed text-slate-700 font-medium">
                          <span className="font-bold text-slate-800">{shipment.buyerName}</span>: {shipment.deliveryAddress}
                        </p>
                      </div>
                      <div className="flex justify-between items-center text-[11px] pt-1 text-slate-500">
                        <span>📦 {shipment.package?.itemsSummary || 'Kiện hàng Shopee'} ({shipment.package?.weight || 0.5}kg)</span>
                        <span className="font-bold text-teal-700">COD: {formatMoney(shipment.codAmount)}</span>
                      </div>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-teal-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 flex items-center gap-1">
                        <span>🏭</span> Kệ phân tuyến tại bưu cục
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(shipment.id, 'OUT_FOR_DELIVERY')}
                        disabled={actionLoading}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition cursor-pointer shadow-xs flex items-center gap-1"
                      >
                        <span>📷</span>
                        <span>Quét Nhận Lên Xe</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Phân đoạn 2: Kiện hàng đã quét xuất kho, đang trên xe máy đi phát tận nhà */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🛵</span>
                  <h4 className="text-xs font-black text-emerald-800 uppercase tracking-wide">
                    Đang Trên Xe Đi Giao ({activeDeliveryTasks.length})
                  </h4>
                </div>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Đang phát tận nhà
                </span>
              </div>

              {activeDeliveryTasks.length === 0 ? (
                <div className="py-6 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 space-y-1">
                  <p className="text-xs font-bold text-slate-600">Chưa có đơn nào trên xe</p>
                  <p className="text-[10px] text-slate-400">
                    Bấm "Quét Nhận Lên Xe" ở danh sách trên hoặc vào tab Quét Mã Barcode khi nhận hàng tại bưu cục.
                  </p>
                </div>
              ) : (
                activeDeliveryTasks.map((shipment) => renderActiveDeliveryCard(shipment, 'del'))
              )}
            </div>

            {/* Phân đoạn 3: Đơn giao thất bại < 3 lần chờ xuất kho giao lại */}
            {retryDeliveryTasks.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">🔄</span>
                    <h4 className="text-xs font-black text-amber-800 uppercase tracking-wide">
                      Chờ Giao Lại ({retryDeliveryTasks.length})
                    </h4>
                  </div>
                  <span className="text-[10px] text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Thất bại &lt; 3 lần
                  </span>
                </div>

                {retryDeliveryTasks.map((shipment) => {
                  const attemptsCount = shipment.attempts?.length || 1
                  const latestFail = shipment.attempts?.[shipment.attempts.length - 1]
                  return (
                    <div
                      key={`retry-${shipment.id}`}
                      className="bg-amber-50/40 border border-amber-200 rounded-2xl p-3.5 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex justify-between items-center text-xs pb-1.5 border-b border-amber-100">
                        <span className="font-mono font-black text-amber-900">
                          {shipment.trackingNumber}
                        </span>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black rounded-md">
                          ⚠️ Thất bại {attemptsCount}/3 lần
                        </span>
                      </div>
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-slate-800">
                          {shipment.buyerName} {shipment.buyerPhone && `• ${shipment.buyerPhone}`}
                        </p>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          📍 {shipment.deliveryAddress}
                        </p>
                        {latestFail?.failureReason && (
                          <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 font-medium">
                            Lý do gần nhất: {latestFail.failureReason}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-bold text-amber-700">
                          COD: {formatMoney(shipment.codAmount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(shipment.id, 'OUT_FOR_DELIVERY')}
                          disabled={actionLoading}
                          className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs"
                        >
                          🛵 Xuất Kho Giao Lại (Lần {attemptsCount + 1}/3)
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })()}

      {/* 4. Sub-Tab Content: LỊCH SỬ ĐƠN & THÙ LAO (HISTORY) */}
      {subTab === 'HISTORY' && (() => {
        interface HistoryItem {
          id: string
          trackingNumber: string
          type: 'DELIVERY' | 'PICKUP'
          status: 'COMPLETED' | 'FAILED'
          shipment: Shipment
          earning: number
          codAmount: number
          completedAt?: string
          proofImage?: string
          failureReason?: string
          name: string
          phone: string
          address: string
          packageSummary: string
          packageWeight: number
        }

        const historyItems: HistoryItem[] = []

        // 1. Đơn giao thành công (Last-Mile: 8.000đ/đơn)
        for (const s of completedDeliveryTasks) {
          const assign = s.assignments?.find((a) => a.type === 'DELIVERY')
          historyItems.push({
            id: `del-${s.id}`,
            trackingNumber: s.trackingNumber,
            type: 'DELIVERY',
            status: 'COMPLETED',
            shipment: s,
            earning: 8000,
            codAmount: s.codAmount || 0,
            completedAt: s.deliveredAt || assign?.completedAt || s.updatedAt,
            proofImage: assign?.proofImage,
            name: s.buyerName || 'Khách hàng',
            phone: s.buyerPhone || '',
            address: s.deliveryAddress,
            packageSummary: s.package?.itemsSummary || 'Sản phẩm Shopee',
            packageWeight: s.package?.weight || 0.5,
          })
        }

        // 2. Đơn lấy thành công (First-Mile: 8.000đ/đơn)
        for (const s of completedPickupTasks) {
          const assign = s.assignments?.find((a) => a.type === 'PICKUP')
          const addressParts = [
            s.pickupAddress?.address,
            s.pickupAddress?.ward,
            s.pickupAddress?.district,
            s.pickupAddress?.province,
          ].filter(Boolean).map((x) => String(x).trim()).filter(Boolean)
          const uniqueParts: string[] = []
          for (const p of addressParts) {
            if (!uniqueParts.some((u) => u.toLowerCase() === p.toLowerCase())) {
              uniqueParts.push(p)
            }
          }
          const shopAddress = uniqueParts.length > 0 ? uniqueParts.join(', ') : 'Kho Người Bán'

          historyItems.push({
            id: `pick-${s.id}`,
            trackingNumber: s.trackingNumber,
            type: 'PICKUP',
            status: 'COMPLETED',
            shipment: s,
            earning: 8000,
            codAmount: 0,
            completedAt: s.pickedUpAt || assign?.completedAt || s.updatedAt,
            proofImage: assign?.proofImage,
            name: s.pickupAddress?.name || 'Kho Người Bán',
            phone: s.pickupAddress?.phone || '',
            address: shopAddress,
            packageSummary: s.package?.itemsSummary || 'Sản phẩm lấy từ Shop',
            packageWeight: s.package?.weight || 0.5,
          })
        }

        // 3. Đơn giao thất bại / chuyển hoàn RTO (0đ thù lao)
        for (const s of failedDeliveryTasks) {
          const assign = s.assignments?.find((a) => a.type === 'DELIVERY')
          const latestAttempt = s.attempts?.[s.attempts.length - 1]
          historyItems.push({
            id: `fail-${s.id}`,
            trackingNumber: s.trackingNumber,
            type: 'DELIVERY',
            status: 'FAILED',
            shipment: s,
            earning: 0,
            codAmount: s.codAmount || 0,
            completedAt: s.updatedAt,
            failureReason: latestAttempt?.failureReason || assign?.note || 'Khách không nghe máy / Hẹn lại ngày giao',
            name: s.buyerName || 'Khách hàng',
            phone: s.buyerPhone || '',
            address: s.deliveryAddress,
            packageSummary: s.package?.itemsSummary || 'Sản phẩm Shopee',
            packageWeight: s.package?.weight || 0.5,
          })
        }

        // Sắp xếp mới nhất lên đầu
        historyItems.sort((a, b) => {
          const tA = a.completedAt ? new Date(a.completedAt).getTime() : 0
          const tB = b.completedAt ? new Date(b.completedAt).getTime() : 0
          return tB - tA
        })

        // Lọc theo filter
        const filteredItems = historyItems.filter((item) => {
          if (historyFilter === 'DELIVERY' && (item.type !== 'DELIVERY' || item.status !== 'COMPLETED')) return false
          if (historyFilter === 'PICKUP' && (item.type !== 'PICKUP' || item.status !== 'COMPLETED')) return false
          if (historyFilter === 'FAILED' && item.status !== 'FAILED') return false

          if (historySearch.trim()) {
            const term = historySearch.trim().toLowerCase()
            return (
              item.trackingNumber.toLowerCase().includes(term) ||
              item.name.toLowerCase().includes(term) ||
              item.address.toLowerCase().includes(term) ||
              item.phone.toLowerCase().includes(term)
            )
          }
          return true
        })

        const totalEarned = historyItems.reduce((sum, item) => sum + item.earning, 0)
        const totalCodCollected = historyItems
          .filter((i) => i.status === 'COMPLETED')
          .reduce((sum, item) => sum + item.codAmount, 0)
        const totalCompleted = historyItems.filter((i) => i.status === 'COMPLETED').length

        return (
          <div className="space-y-3 text-left">
            {/* THỐNG KÊ TỔNG QUAN LỊCH SỬ THÙ LAO */}
            <div className="p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-sm border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <span>💰</span> Thù Lao & Lịch Sử Hoàn Thành
                </span>
                <span className="text-[10px] font-mono text-slate-300 bg-white/10 px-2 py-0.5 rounded-full">
                  Tổng {historyItems.length} đơn ghi nhận
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2.5 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[10px] text-slate-400 block font-semibold">Đã Xong</span>
                  <span className="text-base font-black text-white">{totalCompleted}</span>
                  <span className="text-[9px] text-slate-400 block">đơn</span>
                </div>
                <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <span className="text-[10px] text-emerald-300 block font-semibold">Tổng Thu Nhập</span>
                  <span className="text-sm font-black text-emerald-400 font-mono">
                    {formatMoney(totalEarned)}
                  </span>
                  <span className="text-[9px] text-emerald-300 block">8k/đơn</span>
                </div>
                <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <span className="text-[10px] text-amber-300 block font-semibold">COD Đã Thu</span>
                  <span className="text-xs font-black text-amber-300 font-mono truncate block">
                    {formatMoney(totalCodCollected)}
                  </span>
                  <span className="text-[9px] text-amber-300 block">Ví COD</span>
                </div>
              </div>
            </div>

            {/* BỘ LỌC & TÌM KIẾM */}
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Tìm mã vận đơn, tên khách, địa chỉ..."
                  className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Sub-filters */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setHistoryFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer ${
                    historyFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Tất Cả ({historyItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter('DELIVERY')}
                  className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer flex items-center gap-1 ${
                    historyFilter === 'DELIVERY'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>🛵 Giao Xong</span>
                  <span className="font-mono text-[10px]">({completedDeliveryTasks.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter('PICKUP')}
                  className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer flex items-center gap-1 ${
                    historyFilter === 'PICKUP'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>🏪 Lấy Xong</span>
                  <span className="font-mono text-[10px]">({completedPickupTasks.length})</span>
                </button>
                {failedDeliveryTasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistoryFilter('FAILED')}
                    className={`px-3 py-1.5 rounded-xl transition shrink-0 cursor-pointer flex items-center gap-1 ${
                      historyFilter === 'FAILED'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    <span>❌ Thất Bại</span>
                    <span className="font-mono text-[10px]">({failedDeliveryTasks.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* DANH SÁCH ĐƠN HÀNG TRONG LỊCH SỬ */}
            {filteredItems.length === 0 ? (
              <div className="py-12 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
                <span className="text-4xl block">📜</span>
                <p className="text-xs font-bold text-slate-700">Chưa có đơn hàng nào trong lịch sử</p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Khi bạn hoàn thành lấy hàng tại Shop hoặc giao hàng thành công tới người mua, các đơn hàng kèm thù lao chi tiết sẽ được lưu trữ tự động tại đây.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredItems.map((item) => {
                  const isDelivery = item.type === 'DELIVERY'
                  const isCompleted = item.status === 'COMPLETED'

                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3 shadow-xs hover:border-emerald-300 transition"
                    >
                      {/* Dòng 1: Header đơn hàng */}
                      <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                              isCompleted
                                ? isDelivery
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : 'bg-teal-50 text-teal-800 border-teal-300'
                                : 'bg-rose-50 text-rose-800 border-rose-300'
                            }`}
                          >
                            {isCompleted
                              ? isDelivery
                                ? '✓ GIAO THÀNH CÔNG'
                                : '✓ LẤY TỪ SHOP'
                              : item.shipment.status === 'RETURNING'
                              ? '🔄 ĐANG HOÀN SHOP (RTO)'
                              : item.shipment.status === 'RETURNED'
                              ? '↩️ ĐÃ HOÀN SHOP (RTO)'
                              : `✕ THẤT BẠI (${item.shipment.attempts?.length || 1}/3)`}
                          </span>
                          <span className="font-mono font-black text-slate-800 text-xs">
                            {item.trackingNumber}
                          </span>
                        </div>

                        {/* Thù lao thu nhập đơn */}
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-black border ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            💰 {isCompleted ? '+8.000đ' : '0đ'}
                          </span>
                        </div>
                      </div>

                      {/* Dòng 2: Chi tiết người nhận / người gửi */}
                      <div className="space-y-1.5 text-xs text-slate-700">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900 text-sm">
                              {isDelivery ? '👤 Khách: ' : '🏪 Shop: '}
                              <span>{item.name}</span>
                              {item.phone && (
                                <span className="text-slate-500 font-normal ml-1">({item.phone})</span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              📍 {item.address}
                            </p>
                          </div>

                          {/* Thumbnail ảnh POD nếu có */}
                          {item.proofImage && (
                            <button
                              type="button"
                              onClick={() => setPreviewProofImage(item.proofImage || null)}
                              className="shrink-0 relative group cursor-pointer"
                              title="Bấm xem ảnh chụp bằng chứng giao nhận (POD/POP)"
                            >
                              <img
                                src={item.proofImage}
                                alt="POD Proof"
                                className="w-12 h-12 object-cover rounded-xl border-2 border-emerald-500 shadow-xs"
                              />
                              <span className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                                🔍
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Kiện hàng & COD */}
                        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-[11px]">
                          <span className="text-slate-600 truncate max-w-[180px]">
                            📦 {item.packageSummary} ({item.packageWeight}kg)
                          </span>
                          <span className="font-bold">
                            {isDelivery ? (
                              item.codAmount > 0 ? (
                                <span className="text-amber-700">
                                  💵 COD: {formatMoney(item.codAmount)}
                                </span>
                              ) : (
                                <span className="text-emerald-700">Đã thanh toán (0đ COD)</span>
                              )
                            ) : (
                              <span className="text-slate-500">Đơn lấy hàng</span>
                            )}
                          </span>
                        </div>

                        {/* Lý do thất bại nếu có */}
                        {item.failureReason && (
                          <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-700 font-medium">
                            ⚠️ Lý do thất bại: {item.failureReason}
                          </div>
                        )}

                        {/* Thời gian hoàn tất & nút liên hệ */}
                        <div className="flex justify-between items-center pt-1 border-t border-slate-100 text-[10px] text-slate-400">
                          <span>
                            🕒 Hoàn tất: {item.completedAt ? new Date(item.completedAt).toLocaleString('vi-VN') : 'Trong ca'}
                          </span>
                          {item.proofImage && (
                            <button
                              type="button"
                              onClick={() => setPreviewProofImage(item.proofImage || null)}
                              className="text-emerald-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
                            >
                              <span>📷</span> Xem ảnh POD
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })()}

      {/* ── Modal: Chụp Ảnh Xác Nhận Đã Lấy Hàng Tại Shop (Proof of Pickup) ── */}
      {confirmPickupShipment && (
        <DriverPickupConfirmModal
          shipment={confirmPickupShipment}
          onClose={() => setConfirmPickupShipment(null)}
          onConfirm={async (shipmentId, proofImage) => {
            await onUpdateStatus(shipmentId, 'PICKED_UP', undefined, proofImage)
          }}
          actionLoading={actionLoading}
        />
      )}

      {/* ── Modal: Xác Nhận Giao Hàng Thành Công & Thu Tiền COD (Proof of Delivery - POD) ── */}
      {deliveryConfirmShipment && (
        <DriverDeliveryConfirmModal
          shipment={deliveryConfirmShipment}
          onClose={() => setDeliveryConfirmShipment(null)}
          onConfirm={async (shipmentId, proofImage) => {
            await onUpdateStatus(shipmentId, 'DELIVERED', undefined, proofImage)
            setDeliveryConfirmShipment(null)
          }}
          actionLoading={actionLoading}
        />
      )}

      {/* ── Modal: Xem Ảnh Bằng Chứng Lấy Hàng Phóng To (POP Preview) ── */}
      {previewProofImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setPreviewProofImage(null)}
        >
          <div
            className="bg-white rounded-3xl p-4 max-w-sm w-full space-y-3 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-black text-xs text-slate-800 flex items-center gap-1.5">
                <span>📸</span> Ảnh Bằng Chứng Lấy Hàng (POP)
              </h4>
              <button
                type="button"
                onClick={() => setPreviewProofImage(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center cursor-pointer text-xs"
              >
                ✕
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 aspect-4/3 flex items-center justify-center">
              <img
                src={previewProofImage}
                alt="POP Preview"
                className="w-full h-full object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setPreviewProofImage(null)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* ── Modal: Mã Vạch Barcode Bàn Giao Cho Bưu Cục Quét ── */}
      {barcodeModalInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setBarcodeModalInfo(null)}
        >
          <div
            className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-lg">{barcodeModalInfo.isReturn ? '🔄' : '📦'}</span>
                <div>
                  <h4 className="font-black text-sm text-slate-900">{barcodeModalInfo.title}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">{barcodeModalInfo.typeLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBarcodeModalInfo(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center cursor-pointer text-xs"
              >
                ✕
              </button>
            </div>

            {/* Khung Barcode & QR Code trung tâm */}
            <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 text-center space-y-3">
              {/* Barcode SVG representation */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-inner flex flex-col items-center justify-center">
                <svg className="w-full h-16 max-w-[260px]" viewBox="0 0 240 60" preserveAspectRatio="none">
                  {/* Generate visual barcode lines */}
                  {Array.from({ length: 42 }).map((_, idx) => {
                    const charCode =
                      barcodeModalInfo.trackingNumber.charCodeAt(
                        idx % barcodeModalInfo.trackingNumber.length
                      ) || 65
                    const x = 12 + idx * 5.2
                    const w = charCode % 2 === 0 ? 2.8 : 1.4
                    return <rect key={idx} x={x} y="4" width={w} height={52} fill="#0f172a" />
                  })}
                </svg>
                <span className="font-mono font-black text-base tracking-widest text-slate-900 mt-1">
                  {barcodeModalInfo.trackingNumber}
                </span>
              </div>

              {/* QR Code thumbnail */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                    barcodeModalInfo.trackingNumber
                  )}`}
                  alt="QR Barcode"
                  className="w-24 h-24 rounded-xl border border-slate-300 p-1 bg-white shadow-xs"
                />
                <div className="text-left text-[11px] text-slate-600 space-y-1">
                  <p className="font-bold text-slate-800 truncate max-w-[200px]">
                    Bưu kiện: {barcodeModalInfo.packageSummary}
                  </p>
                  <p className="text-[10px] text-slate-500">{barcodeModalInfo.senderInfo}</p>
                  <p className="text-[10px] text-slate-500">{barcodeModalInfo.recipientInfo}</p>
                  {barcodeModalInfo.codAmount !== undefined && barcodeModalInfo.codAmount > 0 && (
                    <p className="text-amber-700 font-bold text-[11px]">
                      COD: {formatMoney(barcodeModalInfo.codAmount)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Hướng dẫn nghiệp vụ */}
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-[11px] text-teal-900 flex items-start gap-2 leading-relaxed">
              <span className="text-base shrink-0">💡</span>
              <p>
                {barcodeModalInfo.isReturn
                  ? 'Đưa màn hình này cho nhân viên kho Bưu Cục quét mã nhận kiện hàng hoàn nhập kho (RETURN_INBOUND).'
                  : 'Đưa màn hình này cho nhân viên kho tại Bưu cục bắn súng quét mã nếu tem nhãn trên kiện hàng bị mờ hoặc không quét được.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBarcodeModalInfo(null)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Đóng Mã Bàn Giao
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
