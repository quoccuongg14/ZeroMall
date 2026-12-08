import React, { useState, useEffect } from 'react'
import { API_BASE_URL, getDeliveryPortalUrl } from '../../config/api.config'
import type { Order } from '../../models/order.model'
import { orderService } from '../../services/order.service'
import { formatOrderId } from '../../utils/orderUtils'
import { OrderDetail } from './OrderDetail'
import { ShopTrackingModal } from './ShopTrackingModal'
import { ShopHandoverModal } from './ShopHandoverModal'
import { returnService, type ReturnData } from '../../services/return.service'
import { DemoNextStepButton } from '../common/DemoNextStepButton'

interface ShopOrdersProps {
  user: any
  token: string
  activeSubMenu?: string
}

export const ShopOrders: React.FC<ShopOrdersProps> = ({ user, token, activeSubMenu }) => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

  // Handover Modal State (Chế độ bàn giao cho ĐVVC)
  const [selectedHandoverOrder, setSelectedHandoverOrder] = useState<Order | null>(null)
  const [handoverLoading, setHandoverLoading] = useState(false)

  // Tracking Modal State cho Người Bán xem lộ trình ZMX
  const [showTrackingModal, setShowTrackingModal] = useState(false)
  const [trackingData, setTrackingData] = useState<any>(null)
  const [trackingLoading, setTrackingLoading] = useState(false)
  const [trackingModalOrderId, setTrackingModalOrderId] = useState<string>('')

  const handleConfirmHandover = async (order: Order) => {
    setHandoverLoading(true)
    try {
      await handleUpdateStatus(order.id, 'SHIPPING')
      setSelectedHandoverOrder(null)
    } catch (err: any) {
      console.error('Error during handover:', err)
    } finally {
      setHandoverLoading(false)
    }
  }

  const handleOpenTrackingModal = async (orderId: string) => {
    setTrackingModalOrderId(orderId)
    setTrackingLoading(true)
    setShowTrackingModal(true)
    try {
      const res = await fetch(`${API_BASE_URL}/delivery/tracking/${orderId}`)
      if (res.ok) {
        const data = await res.json()
        setTrackingData(data)
      } else {
        setTrackingData(null)
      }
    } catch (e) {
      console.error('Error fetching tracking data:', e)
      setTrackingData(null)
    } finally {
      setTrackingLoading(false)
    }
  }

  const shopId = user?.shopId

  useEffect(() => {
    if (activeSubMenu === 'cancelled-orders') {
      setActiveTab('CANCELLED')
    } else if (activeSubMenu === 'all-orders') {
      setActiveTab('all')
    } else if (activeSubMenu === 'bulk-delivery') {
      setActiveTab('PROCESSING')
    } else if (activeSubMenu === 'refunds') {
      setActiveTab('REFUND_PENDING')
    }
  }, [activeSubMenu])

  // Returns map (orderId -> ReturnData)
  const [returnsMap, setReturnsMap] = useState<Record<string, ReturnData>>({})
  const [slaNowMs, setSlaNowMs] = useState<number>(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setSlaNowMs(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])

  const getSellerSlaBadge = (order: Order) => {
    if (!['PENDING', 'PROCESSING'].includes(order.status) || !order.createdAt) return null
    const deadlineMs = new Date(order.createdAt).getTime() + 48 * 60 * 60 * 1000
    if (isNaN(deadlineMs)) return null
    const remainingMs = deadlineMs - slaNowMs
    if (remainingMs <= 0) {
      return (
        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-rose-600 text-white animate-pulse">
          🚨 Quá hạn SLA 48h (Đang tự hủy &amp; +2 Sao Quả Tạ)
        </span>
      )
    }
    const hoursLeft = Math.floor(remainingMs / (60 * 60 * 1000))
    const minsLeft = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000))
    const isUrgent = remainingMs <= 6 * 60 * 60 * 1000
    return (
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
          isUrgent
            ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`}
      >
        {isUrgent ? '🔥' : '⏳'} Hạn bàn giao SLA 48h: Còn {hoursLeft}g {minsLeft}p
      </span>
    )
  }

  const fetchOrders = async () => {
    if (!shopId) {
      setError('Không tìm thấy thông tin Shop của bạn!')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [data, returnsData] = await Promise.all([
        orderService.fetchSellerOrders(shopId, token),
        returnService.getReturns({ sellerId: shopId }).catch(() => [] as ReturnData[])
      ])

      const rMap: Record<string, ReturnData> = {}
      if (Array.isArray(returnsData)) {
        returnsData.forEach((ret) => {
          if (ret && ret.orderId) {
            rMap[ret.orderId] = ret
          }
        })
      }
      setReturnsMap(rMap)
      setOrders(data)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Có lỗi xảy ra khi tải đơn hàng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [shopId])

  const handleApproveRefund = async (order: Order) => {
    if (!window.confirm(`Bạn có đồng ý hoàn trả ${formatVND(order.totalAmount)} cho khách hàng không?`)) return
    setUpdatingOrderId(order.id)
    try {
      // 1. Cập nhật status đơn hàng thành REFUNDED
      await orderService.updateOrderStatus(order.id, 'REFUNDED', undefined, token)
      
      // 2. Gọi API hoàn tiền cho khách nếu thanh toán online (không phải cod)
      if (order.paymentMethod !== 'cod') {
        const res = await fetch(`${API_BASE_URL}/payments/refund`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id,
            buyerId: order.buyerId,
            amount: order.totalAmount
          })
        })
        if (!res.ok) {
          console.error('Failed to trigger auto wallet refund for buyer')
        }
      }
      
      alert('Đã chấp nhận yêu cầu và hoàn tiền thành công!')
      await fetchOrders()
    } catch (err: any) {
      alert(err.message || 'Lỗi xử lý hoàn tiền')
    } finally {
      setUpdatingOrderId(null)
    }
  }



  const handleRequestReturn = async (order: Order) => {
    if (!window.confirm(`Yêu cầu Người mua phải trả lại hàng trước khi được hoàn tiền ${formatVND(order.totalAmount)}?`)) return
    setUpdatingOrderId(order.id)
    try {
      await orderService.updateOrderStatus(order.id, 'RETURN_PENDING', undefined, token)
      alert('Đã yêu cầu Trả Hàng! Đơn hàng chuyển sang trạng thái chờ Người mua gửi hàng lại cho Shop.')
      await fetchOrders()
    } catch (err: any) {
      alert(err.message || 'Lỗi khi yêu cầu trả hàng.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleDisputeRefund = async (order: Order) => {
    if (!window.confirm('Bạn từ chối hoàn tiền và muốn chuyển đơn hàng này sang Tranh chấp để nhờ Admin ZeroMall phân xử?')) return
    setUpdatingOrderId(order.id)
    try {
      await orderService.updateOrderStatus(order.id, 'REFUND_DISPUTED', undefined, token)
      alert('Đã gửi yêu cầu từ chối khiếu nại! Admin ZeroMall sẽ xem xét và đưa ra phán quyết.')
      await fetchOrders()
    } catch (err: any) {
      alert(err.message || 'Lỗi khi chuyển tranh chấp.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleCancelOrderBySeller = async (order: Order) => {
    const reason = window.prompt(
      'Nhập lý do hủy đơn hàng.\n⚠️ Lưu ý: Tự hủy do lỗi của Shop (Hết hàng, không giao được...) sẽ bị cộng +1 điểm Sao Quả Tạ (nhập "Khách yêu cầu hủy" nếu do người mua đề nghị):',
      'Người bán hết hàng trong kho',
    )
    if (!reason) return
    setUpdatingOrderId(order.id)
    try {
      await orderService.updateOrderStatus(order.id, 'CANCELLED', undefined, token, reason, `Người bán hủy đơn: ${reason}`)
      alert('Đã hủy đơn hàng và giải phóng yêu cầu vận chuyển thành công!')
      await fetchOrders()
    } catch (err: any) {
      alert(err.message || 'Lỗi khi hủy đơn hàng')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId)
    try {
      const order = orders.find((o) => o.id === orderId)
      let zmxTrackingCode: string | undefined = undefined

      if (newStatus === 'SHIPPING' && order) {
        try {
          const itemsSummary = order.items?.map((i: any) => `${i.name || i.productName} x${i.quantity}`).join(', ')
          const delRes = await fetch(`${API_BASE_URL}/delivery/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: order.id,
              sellerId: order.items[0]?.shopId || (order as any).shopId || shopId,
              shopId: order.items[0]?.shopId || (order as any).shopId || shopId,
              shopName: user?.shopName || 'Cửa hàng ZeroMall',
              buyerId: order.buyerId,
              buyerName: order.buyerName,
              buyerPhone: order.buyerPhone,
              deliveryAddress: order.shippingAddress,
              shippingAddress: order.shippingAddress,
              codAmount: order.paymentMethod === 'cod' ? order.totalAmount : 0,
              declaredValue: order.totalAmount,
              shippingFee: (order as any).isFreeshipXtraVoucher
                ? Number(order.shippingFee || 0)
                : Number(order.shippingFee || 0) + Number((order as any).platformShippingDiscount || 0),
              paymentMethod: order.paymentMethod,
              itemsSummary,
            }),
          })
          if (delRes.ok) {
            const delData = await delRes.json()
            zmxTrackingCode = delData.trackingNumber
            alert(`🚚 Đã chuyển đơn sang ZeroMall Express (ZMX) thành công!\nMã vận đơn: ${zmxTrackingCode}\nTài xế ZMX sẽ sớm đến lấy hàng.`)
          } else {
            const errJson = await delRes.json().catch(() => ({}))
            throw new Error(errJson.message || 'Không thể khởi tạo vận đơn ZeroExpress. Vui lòng thử lại!')
          }
        } catch (delErr: any) {
          throw new Error(delErr?.message || 'Không thể kết nối ZeroMall Express để tạo vận đơn!')
        }

        if (!zmxTrackingCode) {
          throw new Error('ZeroMall Express chưa trả về mã vận đơn. Vui lòng thử lại!')
        }
      }

      await orderService.updateOrderStatus(orderId, newStatus, zmxTrackingCode, token)

      // Refresh orders list
      await fetchOrders()
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Lỗi khi cập nhật đơn hàng.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  // Define tabs configuration
  const tabs = [
    { id: 'all', label: 'Tất cả' },
    { id: 'PENDING', label: '⏳ Chờ xác nhận' },
    { id: 'PROCESSING', label: '📦 Chuẩn bị hàng' },
    { id: 'SHIPPING', label: '🚛 Đang giao' },
    { id: 'DELIVERED', label: '✅ Đã giao' },
    { id: 'COMPLETED', label: '🎉 Đã hoàn tất' },
    { id: 'REFUND_PENDING', label: 'Yêu cầu hoàn tiền' },
    { id: 'RETURN_PENDING', label: 'Chờ trả hàng' },
    { id: 'RETURN_SHIPPED', label: 'Đang trả hàng' },
    { id: 'REFUND_DISPUTED', label: 'Tranh chấp' },
    { id: 'REFUNDED', label: 'Đã hoàn tiền' },
    { id: 'CANCELLED', label: 'Đơn Hủy' }
  ]

  // Filter orders by active tab
  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'all') return true
    if (activeTab === 'PENDING') return order.status === 'PENDING' || order.status === 'PENDING_PAYMENT' || order.status === 'UNPAID'
    if (activeTab === 'PROCESSING') return order.status === 'PROCESSING' || order.status === 'PREPARING' || order.status === 'CONFIRMED'
    if (activeTab === 'SHIPPING') return order.status === 'SHIPPING' || order.status === 'SHIPPED' || order.status === 'IN_TRANSIT'
    if (activeTab === 'DELIVERED') return order.status === 'DELIVERED'
    if (activeTab === 'COMPLETED') return order.status === 'COMPLETED' || order.status === 'SUCCESS'
    if (activeTab === 'REFUND_DISPUTED') {
      return order.status === 'REFUND_DISPUTED' || order.status === 'RETURN_DISPUTED'
    }
    if (activeTab === 'CANCELLED') return order.status === 'CANCELLED' || order.status === 'CANCELED'
    return order.status === activeTab
  })

  // Format currencies
  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
  }

  // Get status badge colors
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200/80 px-2.5 py-1 rounded-full text-[10px] font-bold">⏳ Chờ Xác Nhận</span>
      case 'PENDING_PAYMENT':
        return <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full text-[10px] font-bold">Chờ thanh toán</span>
      case 'PROCESSING':
        return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-[10px] font-bold">📦 Đang Chuẩn Bị Hàng</span>
      case 'SHIPPING':
        return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-[10px] font-bold">🚛 Đã Giao Vận Chuyển</span>
      case 'DELIVERED':
        return <span className="bg-teal-100 text-teal-700 px-2.5 py-1 rounded-full text-[10px] font-bold">✅ Đã Giao Thành Công</span>
      case 'COMPLETED':
        return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-bold">🎉 Đã Hoàn Tất</span>
      case 'REFUND_PENDING':
      case 'RETURN_REQUESTED':
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-[10px] font-bold">Chờ Shop duyệt hoàn trả</span>
      case 'RETURN_APPROVED':
        return <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-[10px] font-bold">Shop đã duyệt • Chờ khách gửi hàng</span>
      case 'RETURN_PENDING':
        return <span className="bg-yellow-100 text-yellow-800 px-2.5 py-1 rounded-full text-[10px] font-bold">Chờ người mua trả hàng</span>
      case 'RETURN_SHIPPED':
      case 'RETURN_SHIPPING':
      case 'RETURN_IN_TRANSIT':
        return <span className="bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full text-[10px] font-bold">Người mua đang gửi hàng về</span>
      case 'DELIVERED_TO_SELLER':
        return <span className="bg-orange-100 text-orange-800 px-2.5 py-1 rounded-full text-[10px] font-bold animate-pulse">Hàng về kho • Cần kiểm hàng</span>
      case 'REFUND_DISPUTED':
      case 'RETURN_DISPUTED':
        return <span className="bg-red-105 text-red-700 px-2.5 py-1 rounded-full text-[10px] font-bold">Tranh chấp khiếu nại</span>
      case 'RETURNING':
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-[10px] font-bold">🔄 Giao Thất Bại • Đang Hoàn Shop (RTO)</span>
      case 'REFUNDED':
      case 'RETURNED':
        return <span className="bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full text-[10px] font-bold">Đã hoàn hàng / hoàn tiền</span>
      case 'CANCELLED':
        return <span className="bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full text-[10px] font-bold">Đã hủy</span>
      default:
        return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-[10px] font-bold">{status}</span>
    }
  }

  // If viewing a single order in detail
  const selectedOrder = selectedOrderId ? orders.find(o => o.id === selectedOrderId) : null
  if (selectedOrder) {
    return (
      <OrderDetail
        order={selectedOrder}
        token={token}
        returnData={returnsMap[selectedOrder.id]}
        onBack={() => setSelectedOrderId(null)}
        onStatusUpdate={async (orderId, newStatus) => {
          await handleUpdateStatus(orderId, newStatus)
          // refresh detail view
          await fetchOrders()
        }}
        updatingOrderId={updatingOrderId}
        shopId={user?.shopId || ''}
        shopName={user?.shopName}
      />
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 tracking-tight">Quản Lý Đơn Hàng</h2>
          <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
            Theo dõi, xử lý và cập nhật tiến độ vận chuyển cho các đơn hàng của shop bạn.
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="bg-white border border-slate-200 hover:border-emerald-500/20 hover:bg-emerald-50/10 text-slate-600 hover:text-emerald-600 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>🔄</span> Làm Mới
        </button>
      </div>



      {/* Tabs */}
      <div className="bg-white border border-slate-200/50 rounded-2xl p-1.5 flex gap-1 overflow-x-auto shadow-xs">
        {tabs.map((tab) => {
          const count = tab.id === 'all' 
            ? orders.length 
            : orders.filter(o => o.status === tab.id).length
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[100px] text-center py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              {tab.label} <span className={`ml-1 text-[10px] ${activeTab === tab.id ? 'text-emerald-100' : 'text-slate-400'}`}>({count})</span>
            </button>
          )
        })}
      </div>

      {/* Main Body */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-bold mt-4">Đang tải danh sách đơn hàng...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm text-center">
          <span className="text-4xl">❌</span>
          <p className="text-sm font-bold text-rose-600 mt-3">Đã xảy ra lỗi</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[350px] bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm text-center">
          <span className="text-5xl mb-4">📦</span>
          <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider">Không tìm thấy đơn hàng</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
            Hiện tại shop không có đơn hàng nào thuộc trạng thái này.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            // Calculate shop's item subtotal for this order
            const itemSubtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
            const returnData = returnsMap[order.id]
            const returnItemsList = returnData?.items || []
            const hasReturnItems = returnItemsList.length > 0
            const isPartialReturn = hasReturnItems && returnItemsList.length < (order.items?.length || 0)
            const isReturning = Boolean(
              returnData ||
              order.status.startsWith('RETURN_') ||
              order.status.startsWith('REFUND_') ||
              order.status === 'REFUNDED' ||
              order.status === 'RETURNED' ||
              order.status === 'RETURNING'
            )

            return (
              <div 
                key={order.id} 
                className="bg-white border border-slate-200/60 hover:border-emerald-500/30 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition duration-300 flex flex-col justify-between cursor-pointer"
                onClick={(e) => {
                  // Only open detail if not clicking a button inside
                  if ((e.target as HTMLElement).closest('button')) return
                  setSelectedOrderId(order.id)
                }}
              >
                {/* Order Header info */}
                <div className="bg-slate-50/60 border-b border-slate-100 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-800">#{formatOrderId(order.id)}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-[10px] text-slate-400 font-semibold">
                      Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </span>
                    {order.ghnOrderCode && (
                      <>
                        <span className="text-slate-300">|</span>
                        <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          🚚 ZMX: {order.ghnOrderCode}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {isPartialReturn && (
                      <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Khách trả {returnItemsList.length}/{order.items.length} món
                      </span>
                    )}
                    {getStatusBadge(order.status)}
                    {getSellerSlaBadge(order)}
                    <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded-sm uppercase">
                      {order.paymentMethod === 'cod' ? 'Thanh toán COD' : 'Thanh toán ZeroPay'}
                    </span>
                  </div>
                </div>

                {/* Buyer / Shipping details */}
                <div className="px-5 py-3.5 bg-emerald-50/10 border-b border-slate-100/50 text-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-slate-400 font-medium">Khách hàng nhận:</p>
                    <p className="font-bold text-slate-700">{order.buyerName} ({order.buyerPhone})</p>
                    <p className="text-[11px] text-slate-500">{order.buyerEmail}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400 font-medium">Địa chỉ giao hàng:</p>
                    <p className="text-slate-600 leading-relaxed text-[11px]">{order.shippingAddress}</p>
                  </div>
                </div>

                {/* Items details */}
                <div className="divide-y divide-slate-100/60 px-5">
                  {order.items.map((item) => {
                    const returnItem = returnItemsList.find(
                      (ri) =>
                        (ri.orderItemId && ri.orderItemId === item.id) ||
                        (ri.productId && ri.productId === item.productId) ||
                        (ri.productName && (ri.productName === item.name || ri.productName === (item as any).productName))
                    )
                    const isItemReturned = Boolean(returnItem)

                    return (
                      <div
                        key={item.id}
                        className={`py-3.5 flex items-start gap-3.5 transition ${
                          isItemReturned
                            ? 'bg-amber-50/40 -mx-5 px-5 border-l-4 border-amber-500'
                            : isReturning
                            ? 'bg-slate-50/30'
                            : ''
                        }`}
                      >
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-14 h-14 object-cover rounded-xl border border-slate-100 shrink-0" 
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-700 leading-snug line-clamp-2">{item.name}</h4>
                            {isItemReturned ? (
                              returnData?.status === 'REJECTED' || returnData?.status === 'CANCELLED' ? (
                                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 border border-slate-200 font-bold px-2 py-0.5 rounded text-[10px]">
                                  <span>❌</span> {returnData.status === 'REJECTED' ? 'Đã từ chối hoàn hàng' : 'Đã hủy hoàn hàng'}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-0.5 rounded text-[10px]">
                                  <span>🔄</span> Khách yêu cầu trả hàng (x{returnItem?.quantity || item.quantity} - Hoàn {formatVND(returnItem?.refundAmount || item.price * (returnItem?.quantity || item.quantity))})
                                </span>
                              )
                            ) : isReturning ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium px-2 py-0.5 rounded text-[10px]">
                                <span>✓</span> Giữ lại / Đã nhận
                              </span>
                            ) : null}
                          </div>
                          {item.variant && item.variant.trim() !== '' && item.variant !== 'Mặc định' && item.variant !== 'Tiêu chuẩn' && item.variant !== 'Default' && (
                            <p className="text-[10px] text-slate-400 font-semibold bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md inline-block">
                              Phân loại hàng: {item.variant}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-xs pt-1">
                            <span className="text-slate-500 font-medium">x{item.quantity}</span>
                            <span className="font-bold text-slate-700">{formatVND(item.price)}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Banner Thông Tin Yêu Cầu Hoàn Hàng từ CSDL Delivery Return nếu có */}
                {returnData && (
                  <div className="px-5 py-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border-t border-amber-200/80 text-xs space-y-2 text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🔄</span>
                        <span className="font-extrabold text-amber-900">
                          Yêu cầu Trả hàng / Hoàn tiền #{returnData.returnNumber || returnData.id.slice(0, 8)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-amber-200 text-amber-900">
                          {returnData.status}
                        </span>
                      </div>
                      {returnData.status !== 'REJECTED' && returnData.status !== 'CANCELLED' && (
                        <a
                          href="/seller?menu=orders&sub=refunds"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs font-bold text-orange-700 hover:text-orange-900 underline flex items-center gap-1 cursor-pointer"
                        >
                          Xử lý trong tab Trả Hàng / Hoàn Tiền ↗
                        </a>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-amber-200/70 text-[11px]">
                      <div>
                        <span className="text-slate-400 block font-medium">Phương án:</span>
                        <span className="font-bold text-slate-800">
                          {returnData.resolution === 'REFUND_ONLY' ? 'Chỉ hoàn tiền (không trả hàng)' : 'Trả hàng & Hoàn tiền'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Lý do khiếu nại:</span>
                        <span className="font-bold text-slate-800">{returnData.reason}</span>
                        {returnData.reasonDetail && (
                          <p className="text-slate-500 italic mt-0.5">"{returnData.reasonDetail}"</p>
                        )}
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Số tiền khách yêu cầu hoàn:</span>
                        <span className="font-black text-rose-600 text-sm">{formatVND(returnData.refundAmount)}</span>
                        {returnData.returnTrackingNumber && (
                          <p className="text-slate-600 mt-0.5">Mã vận đơn hoàn: <strong>{returnData.returnTrackingNumber}</strong></p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Refund info details & proof images gallery if present */}
                {(order.refundReason || order.refundDescription || order.refundEmail) && (
                  <div className="px-5 py-4 bg-rose-50/20 border-t border-slate-100 text-xs space-y-3 text-left">
                    <div className="flex items-center justify-between">
                      <p className="text-[#ee4d2d] font-extrabold flex items-center gap-1.5">
                        <span>⚠️ Thông tin Trả hàng/Hoàn tiền từ Người Mua:</span>
                      </p>
                      <span className="text-[10px] text-slate-400 font-bold">
                        Bấm vào ảnh để xem phóng to
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-3.5 rounded-2xl border border-rose-100 shadow-3xs">
                      <div className="space-y-1.5">
                        {order.refundReason && (
                          <p className="text-slate-800 font-bold">
                            <span className="text-slate-400 font-semibold">Lý do khiếu nại:</span> {order.refundReason}
                          </p>
                        )}
                        {order.refundDescription && (
                          <p className="text-slate-650 leading-relaxed text-[11px]">
                            <span className="text-slate-400 font-semibold">Mô tả chi tiết:</span> {order.refundDescription}
                          </p>
                        )}
                        {order.refundEmail && (
                          <p className="text-[11px] text-slate-500">
                            <span className="text-slate-400 font-semibold">Email liên hệ:</span> {order.refundEmail}
                          </p>
                        )}
                      </div>

                      {/* Proof Images Gallery */}
                      <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-slate-100 pt-2 md:pt-0 md:pl-4">
                        <p className="text-[10px] uppercase font-extrabold text-slate-400">📷 Hình ảnh minh chứng sản phẩm lỗi</p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(() => {
                            let images: string[] = []
                            if (order.refundProofImages) {
                              try { images = JSON.parse(order.refundProofImages) } catch (e) { images = [order.refundProofImages] }
                            }
                            if (images.length === 0 && order.items?.length) {
                              images = order.items.map(i => i.image)
                            }
                            return images.map((imgUrl, imgIdx) => (
                              <div
                                key={imgIdx}
                                onClick={() => setPreviewImage(imgUrl)}
                                className="relative group w-16 h-16 rounded-xl overflow-hidden border border-slate-200 cursor-pointer shadow-3xs hover:border-emerald-500 transition"
                              >
                                <img src={imgUrl} alt={`bằng chứng ${imgIdx}`} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition">
                                  🔍
                                </div>
                              </div>
                            ))
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Footer & Actions */}
                <div className="bg-slate-50/20 border-t border-slate-100 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Financial summary */}
                  <div className="flex items-center flex-wrap gap-4 w-full sm:w-auto">
                    <div className="text-left">
                      <p className="text-[10px] text-slate-400 font-semibold">Doanh thu tạm tính (chưa ship)</p>
                      <p className="text-sm font-black text-emerald-600 mt-0.5">{formatVND(itemSubtotal)}</p>
                    </div>
                    {returnData?.refundAmount ? (
                      <div className="text-left bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                        <p className="text-[10px] text-amber-800 font-bold">Khách yêu cầu hoàn</p>
                        <p className="text-sm font-black text-rose-600 mt-0.5">{formatVND(returnData.refundAmount)}</p>
                      </div>
                    ) : null}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
                    <DemoNextStepButton identifier={order.id} portal="seller" />
                    {(order.status === 'PENDING' || order.status === 'PENDING_PAYMENT' || order.status === 'UNPAID') && (
                      <>
                        <button
                          onClick={() => handleCancelOrderBySeller(order)}
                          disabled={updatingOrderId !== null}
                          className="border border-slate-300 hover:border-rose-400 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold px-3 py-2 rounded-xl text-xs transition duration-200 cursor-pointer disabled:opacity-50"
                        >
                          Hủy đơn
                        </button>
                        {order.status === 'PENDING' && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'PROCESSING')}
                            disabled={updatingOrderId !== null}
                            className="bg-[#ee4d2d] hover:bg-[#d03d20] text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs hover:shadow-md transition duration-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {updatingOrderId === order.id ? (
                              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <span>✅</span>
                            )}
                            Xác nhận đơn hàng
                          </button>
                        )}
                      </>
                    )}

                    {(order.status === 'PROCESSING' || order.status === 'PREPARING' || order.status === 'CONFIRMED') && (
                      <>
                        <button
                          onClick={() => handleCancelOrderBySeller(order)}
                          disabled={updatingOrderId !== null}
                          className="border border-slate-300 hover:border-rose-400 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold px-3 py-2 rounded-xl text-xs transition duration-200 cursor-pointer disabled:opacity-50"
                        >
                          Hủy đơn
                        </button>
                        <button
                          onClick={() => setSelectedHandoverOrder(order)}
                          disabled={updatingOrderId !== null}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs hover:shadow-md transition duration-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          title="Vào chế độ chuẩn bị hàng và bàn giao cho đơn vị vận chuyển ZMX"
                        >
                          <span>📦</span>
                          Chuẩn bị hàng
                        </button>
                      </>
                    )}

                    {(order.status === 'SHIPPING' || order.status === 'SHIPPED' || order.status === 'IN_TRANSIT') && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenTrackingModal(order.id)}
                          className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 font-bold px-3.5 py-2 rounded-xl text-xs transition duration-200 flex items-center gap-1.5 cursor-pointer shadow-3xs"
                          title="Xem bản đồ và tiến độ di chuyển của bưu phẩm"
                        >
                          <span>🗺️</span>
                          Theo dõi hành trình ZMX
                        </button>

                        <a
                          href={getDeliveryPortalUrl()}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-2 rounded-xl text-xs transition duration-200 flex items-center gap-1 cursor-pointer"
                          title="Mở cổng vận hành ZeroMall Express"
                        >
                          <span>🛵</span>
                          ZMX Delivery ↗
                        </a>
                      </div>
                    )}

                    {order.status === 'REFUND_PENDING' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveRefund(order)}
                          disabled={updatingOrderId !== null}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] shadow-xs transition duration-200 cursor-pointer disabled:opacity-50"
                        >
                          Đồng ý hoàn tiền ngay
                        </button>
                        <button
                          onClick={() => handleRequestReturn(order)}
                          disabled={updatingOrderId !== null}
                          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] shadow-xs transition duration-200 cursor-pointer disabled:opacity-50"
                        >
                          Yêu cầu trả hàng
                        </button>
                        <button
                          onClick={() => handleDisputeRefund(order)}
                          disabled={updatingOrderId !== null}
                          className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] shadow-xs transition duration-200 cursor-pointer disabled:opacity-50"
                        >
                          Khiếu nại / Từ chối
                        </button>
                      </div>
                    )}

                    {order.status === 'RETURN_SHIPPED' && (
                      <button
                        onClick={() => handleApproveRefund(order)}
                        disabled={updatingOrderId !== null}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs hover:shadow-md transition duration-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <span>✅</span> Đã nhận hàng trả & Đồng ý hoàn tiền
                      </button>
                    )}

                    {returnData && (
                      returnData.status === 'REJECTED' || returnData.status === 'CANCELLED' ? (
                        <span className="text-[11px] text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
                          <span>❌</span> {returnData.status === 'REJECTED' ? 'Yêu cầu hoàn trả đã bị từ chối' : 'Yêu cầu hoàn trả đã hủy'}
                        </span>
                      ) : (
                        <a
                          href="/seller?menu=orders&sub=refunds"
                          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-xs hover:shadow-md transition duration-200 flex items-center gap-1.5 cursor-pointer"
                          title="Chuyển sang tab Trả hàng / Hoàn tiền để xử lý yêu cầu"
                        >
                          <span>🔄</span> Xử lý trả hàng ({returnData.status})
                        </a>
                      )
                    )}

                    {order.status === 'REFUNDED' && (
                      <span className="text-[11px] text-rose-500 font-bold flex items-center gap-1">
                        <span>🔄</span> Đã hoàn tiền cho khách
                      </span>
                    )}

                    {order.status === 'PENDING_PAYMENT' && (
                      <span className="text-[11px] text-slate-400 font-bold italic">
                        Đang chờ khách thanh toán qua cổng online...
                      </span>
                    )}

                    {order.status === 'COMPLETED' && (
                      <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                        <span>🎉</span> Đơn hàng đã hoàn tất
                      </span>
                    )}

                    {order.status === 'CANCELLED' && (
                      <span className="text-[11px] text-rose-500 font-bold flex items-center gap-1">
                        <span>🚫</span> Đơn hàng đã hủy
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* IMAGE PREVIEW LIGHTBOX MODAL */}
      {previewImage && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative max-w-3xl w-full bg-black rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm z-10 cursor-pointer transition"
            >
              ✕
            </button>
            <img src={previewImage} alt="Hình ảnh bằng chứng phóng to" className="max-h-[80vh] w-auto object-contain p-2" />
            <div className="p-3 bg-slate-900 w-full text-center text-xs text-slate-300 font-bold border-t border-slate-800">
              📷 Hình ảnh minh chứng sản phẩm từ phía Người Mua
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BÀN GIAO CHO ĐƠN VỊ VẬN CHUYỂN ZMX */}
      <ShopHandoverModal
        isOpen={selectedHandoverOrder !== null}
        onClose={() => setSelectedHandoverOrder(null)}
        order={selectedHandoverOrder}
        shopId={shopId || ''}
        shopName={user?.shopName}
        onConfirmHandover={handleConfirmHandover}
        loading={handoverLoading}
      />

      {/* MODAL: TRA CỨU HÀNH TRÌNH VẬN CHUYỂN ZMX (LIVE MAP TRACKING) */}
      <ShopTrackingModal
        isOpen={showTrackingModal}
        onClose={() => {
          setShowTrackingModal(false)
          setTrackingData(null)
          setTrackingModalOrderId('')
        }}
        trackingData={trackingData}
        trackingLoading={trackingLoading}
        orderId={trackingModalOrderId}
      />
    </div>
  )
}
