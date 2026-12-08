export interface PurchaseTabItem {
  id: string
  label: string
}

export const PURCHASE_TABS: PurchaseTabItem[] = [
  { label: 'Tất cả', id: 'ALL' },
  { label: 'Chờ xác nhận', id: 'PENDING_CONFIRMATION' },
  { label: 'Chờ lấy hàng', id: 'PROCESSING' },
  { label: 'Chờ giao hàng', id: 'SHIPPED' },
  { label: 'Đã giao', id: 'DELIVERED' },
  { label: 'Trả hàng', id: 'REFUND' },
  { label: 'Đã hủy', id: 'CANCELLED' }
]

export const mapStatusToTab = (status: string): string => {
  switch (status) {
    case 'PENDING':
    case 'PENDING_PAYMENT':
    case 'UNPAID':
      return 'PENDING_CONFIRMATION'
    case 'PROCESSING':
    case 'PREPARING':
    case 'CONFIRMED':
    case 'AWAITING_SHIPMENT':
      return 'PROCESSING'
    case 'SHIPPED':
    case 'SHIPPING':
    case 'DELIVERING':
    case 'IN_TRANSIT':
      return 'SHIPPED'
    case 'DELIVERED':
    case 'COMPLETED':
    case 'SUCCESS':
      return 'DELIVERED'
    case 'REFUND_PENDING':
    case 'RETURN_PENDING':
    case 'RETURN_REQUESTED':
    case 'RETURN_APPROVED':
    case 'RETURN_SHIPPED':
    case 'RETURN_SHIPPING':
    case 'RETURN_IN_TRANSIT':
    case 'DELIVERED_TO_SELLER':
    case 'REFUND_DISPUTED':
    case 'RETURN_DISPUTED':
    case 'REFUNDED':
    case 'RETURNED':
    case 'RETURNING':
      return 'REFUND'
    case 'CANCELLED':
    case 'CANCELED':
      return 'CANCELLED'
    default:
      return 'ALL'
  }
}

export const getStatusText = (status: string): string => {
  switch (status) {
    case 'PENDING':
    case 'PENDING_PAYMENT':
    case 'UNPAID':
      return 'CHỜ XÁC NHẬN'
    case 'PROCESSING':
    case 'PREPARING':
    case 'CONFIRMED':
    case 'AWAITING_SHIPMENT':
      return 'CHỜ LẤY HÀNG'
    case 'SHIPPED':
    case 'SHIPPING':
    case 'DELIVERING':
    case 'IN_TRANSIT':
      return 'CHỜ GIAO HÀNG'
    case 'DELIVERED':
    case 'COMPLETED':
    case 'SUCCESS':
      return 'ĐÃ GIAO'
    case 'CANCELLED':
    case 'CANCELED':
      return 'ĐÃ HỦY'
    case 'REFUND_PENDING':
    case 'RETURN_REQUESTED':
      return 'TRẢ HÀNG (CHỜ DUYỆT)'
    case 'RETURN_APPROVED':
      return 'TRẢ HÀNG (CHỜ GỬI TRẢ)'
    case 'RETURN_PENDING':
      return 'TRẢ HÀNG (CHỜ TRẢ)'
    case 'RETURN_SHIPPED':
    case 'RETURN_SHIPPING':
    case 'RETURN_IN_TRANSIT':
      return 'TRẢ HÀNG (ĐANG VẬN CHUYỂN)'
    case 'DELIVERED_TO_SELLER':
      return 'TRẢ HÀNG (SHOP KIỂM HÀNG)'
    case 'REFUND_DISPUTED':
    case 'RETURN_DISPUTED':
      return 'TRẢ HÀNG (TRANH CHẤP)'
    case 'RETURNING':
      return 'GIAO THẤT BẠI (ĐANG HOÀN SHOP)'
    case 'REFUNDED':
    case 'RETURNED':
      return 'ĐÃ HOÀN HÀNG / HOÀN TIỀN'
    default:
      return status
  }
}

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'PENDING':
    case 'PENDING_PAYMENT':
    case 'UNPAID':
      return 'text-amber-600 font-extrabold'
    case 'PROCESSING':
    case 'PREPARING':
    case 'CONFIRMED':
      return 'text-blue-600 font-extrabold'
    case 'SHIPPED':
    case 'SHIPPING':
    case 'DELIVERING':
    case 'IN_TRANSIT':
      return 'text-purple-600 font-extrabold'
    case 'DELIVERED':
    case 'COMPLETED':
    case 'SUCCESS':
      return 'text-emerald-600 font-extrabold'
    case 'CANCELLED':
    case 'CANCELED':
      return 'text-slate-400 font-semibold'
    default:
      return 'text-[#ee4d2d] font-bold'
  }
}

export const getShopeeTypeNumber = (status: string): string => {
  switch (status) {
    case 'PENDING':
    case 'PENDING_PAYMENT':
      return '1'
    case 'PROCESSING':
    case 'PREPARING':
      return '2'
    case 'SHIPPING':
    case 'IN_TRANSIT':
    case 'DELIVERING':
      return '3'
    case 'DELIVERED':
      return '4'
    case 'COMPLETED':
      return '6'
    case 'CANCELLED':
      return '7'
    case 'REFUND_PENDING':
    case 'RETURN_PENDING':
    case 'RETURN_SHIPPED':
    case 'REFUNDED':
      return '8'
    default:
      return '6'
  }
}

export const mapTypeParamToTabId = (type: string | null): string => {
  if (!type) return 'ALL'
  if (['ALL', 'PENDING_CONFIRMATION', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'REFUND', 'CANCELLED'].includes(type)) {
    return type
  }
  switch (type) {
    case '1': return 'PENDING_CONFIRMATION'
    case '2': return 'PROCESSING'
    case '3': return 'SHIPPED'
    case '4': return 'DELIVERED'
    case '6': return 'DELIVERED'
    case '7': return 'CANCELLED'
    case '8': return 'REFUND'
    default: return 'ALL'
  }
}

export const formatMoney = (amount: number): string => {
  return (amount || 0).toLocaleString('vi-VN') + 'đ'
}
