import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config/api.config';

interface CskhOrderPickerProps {
  isOpen: boolean;
  buyerId: string;
  onClose: () => void;
  onSelectOrder: (orderMeta: {
    id: string;
    status: string;
    totalAmount: number;
    paymentMethod?: string;
    itemsCount: number;
    firstItemName: string;
    firstItemImage?: string;
    trackingCode?: string;
    shippingFee?: number;
    createdAt?: string;
  }) => void;
}

const ORDER_STATUS_BADGES: Record<string, { label: string; className: string }> = {
  PENDING_PAYMENT: { label: 'Chờ thanh toán', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  PENDING: { label: 'Chờ xác nhận', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  PROCESSING: { label: 'Đang chuẩn bị', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  SHIPPING: { label: 'Đang giao ZMX', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  DELIVERED: { label: 'Đã giao', className: 'bg-teal-50 text-teal-700 border-teal-200' },
  COMPLETED: { label: 'Hoàn tất', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  RETURN_REQUESTED: { label: 'Đang khiếu nại', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  RETURN_APPROVED: { label: 'Đã duyệt trả hàng', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  RETURN_SHIPPED: { label: 'Đang gửi trả hàng', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  REFUNDED: { label: 'Đã hoàn tiền', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-slate-100 text-slate-500 border-slate-200' },
};

export const CskhOrderPicker: React.FC<CskhOrderPickerProps> = ({
  isOpen,
  buyerId,
  onClose,
  onSelectOrder,
}) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !buyerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`${API_BASE_URL}/orders/buyer/${buyerId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Không thể tải danh sách đơn hàng');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        list.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(list);
      })
      .catch((err: any) => {
        if (active) setError(err?.message || 'Lỗi tải đơn hàng');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, buyerId]);

  if (!isOpen) return null;

  return (
    <div className="bg-white border-b border-emerald-200 shadow-sm shrink-0 max-h-[260px] flex flex-col">
      <div className="px-3.5 py-2 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
        <span className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
          <span>📦</span> Chọn đơn hàng cần ZeroMall CSKH hỗ trợ
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 font-bold text-xs px-1.5 py-0.5 rounded hover:bg-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="p-2.5 overflow-y-auto space-y-2 flex-1 bg-slate-50/40">
        {loading ? (
          <div className="py-6 text-center text-xs text-slate-400 font-semibold">
            Đang tải đơn hàng của bạn...
          </div>
        ) : error ? (
          <div className="py-5 text-center text-xs text-rose-500 font-semibold">{error}</div>
        ) : orders.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 font-semibold">
            Bạn chưa có đơn hàng nào trên ZeroMall.
          </div>
        ) : (
          orders.slice(0, 15).map((ord) => {
            const firstItem = Array.isArray(ord.items) && ord.items.length > 0 ? ord.items[0] : null;
            const statusInfo = ORDER_STATUS_BADGES[ord.status] || {
              label: ord.status,
              className: 'bg-slate-100 text-slate-600 border-slate-200',
            };
            const itemsCount = Array.isArray(ord.items) ? ord.items.length : 1;

            return (
              <button
                key={ord.id}
                type="button"
                onClick={() =>
                  onSelectOrder({
                    id: ord.id,
                    status: ord.status,
                    totalAmount: Number(ord.totalAmount || 0),
                    paymentMethod: ord.paymentMethod,
                    itemsCount,
                    firstItemName: firstItem?.name || `Đơn hàng #${String(ord.id).slice(-8)}`,
                    firstItemImage: firstItem?.image,
                    trackingCode: ord.ghnOrderCode || undefined,
                    shippingFee: Number(ord.shippingFee || 0),
                    createdAt: ord.createdAt,
                  })
                }
                className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {firstItem?.image ? (
                    <img
                      src={firstItem.image}
                      alt={firstItem.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-base shrink-0">
                      📦
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10px] font-black text-slate-700">
                        #{String(ord.id).slice(-10)}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${statusInfo.className}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-slate-800 truncate">
                      {firstItem?.name || 'Đơn hàng ZeroMall'}
                      {itemsCount > 1 ? ` (+${itemsCount - 1} SP khác)` : ''}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold">
                      Tổng: <strong className="text-emerald-700">{Number(ord.totalAmount || 0).toLocaleString('vi-VN')}đ</strong>
                      {ord.createdAt ? ` · ${new Date(ord.createdAt).toLocaleDateString('vi-VN')}` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-black text-emerald-600 group-hover:translate-x-0.5 transition shrink-0">
                  Chọn →
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
