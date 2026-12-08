import React, { useCallback, useEffect, useState } from 'react'
import { API_BASE_URL } from '../../config/api.config'

interface PenaltyRecord {
  id: string
  points: number
  reasonType: string
  orderId?: string | null
  description: string
  actor: string
  createdAt: string
}

export interface ShopPenaltySummary {
  shopId: string
  shopName: string
  penaltyPoints: number
  penaltyTier: 'GOOD' | 'WARNING' | 'RESTRICTED' | 'SEVERE'
  lateDispatchCount: number
  sellerCancelCount: number
  lostDisputeCount: number
  flashSaleAllowed: boolean
  flashSaleBlockedUntil: string | null
  lastPenaltyAt: string | null
  thresholds: {
    warning: number
    restrictFlashSale: number
    severe: number
  }
  records: PenaltyRecord[]
}

const TIER_META: Record<
  ShopPenaltySummary['penaltyTier'],
  { label: string; badgeCls: string; borderCls: string }
> = {
  GOOD: {
    label: '✅ Vận Hành Tốt',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    borderCls: 'border-emerald-200/70',
  },
  WARNING: {
    label: '⚠️ Cảnh Báo Vận Hành',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    borderCls: 'border-amber-200',
  },
  RESTRICTED: {
    label: '🚫 Hạn Chế Flash Sale (≥ 6đ)',
    badgeCls: 'bg-orange-50 text-orange-800 border-orange-200',
    borderCls: 'border-orange-300',
  },
  SEVERE: {
    label: '🚨 Nguy Cơ Đình Chỉ (≥ 12đ)',
    badgeCls: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
    borderCls: 'border-rose-300',
  },
}

const REASON_LABELS: Record<string, string> = {
  SLA_48H_EXPIRED: 'Quá hạn SLA 48h',
  SELLER_CANCEL: 'Shop tự hủy đơn',
  DISPUTE_LOST: 'Thua tranh chấp',
  CS_MANUAL_PENALTY: 'CSKH phạt bổ sung',
  CS_APPEAL_FORGIVE: 'CSKH gỡ điểm',
}

interface ShopPenaltyCardProps {
  shopId?: string | null
}

/**
 * Hiển thị Chỉ số Tín nhiệm & Điểm "Sao Quả Tạ" trên Dashboard Người bán.
 */
export const ShopPenaltyCard: React.FC<ShopPenaltyCardProps> = ({ shopId }) => {
  const [summary, setSummary] = useState<ShopPenaltySummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const fetchSummary = useCallback(async () => {
    if (!shopId) return
    setLoading(true)
    try {
      const res = await fetch(
        `${API_BASE_URL}/auth/shops/${encodeURIComponent(shopId)}/penalty-summary`,
      )
      if (res.ok) {
        setSummary(await res.json())
      }
    } catch (e) {
      console.error('[ShopPenaltyCard] Error loading penalty summary:', e)
    } finally {
      setLoading(false)
    }
  }, [shopId])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  if (!shopId || (!summary && loading)) {
    return null
  }
  if (!summary) return null

  const tier = TIER_META[summary.penaltyTier] || TIER_META.GOOD
  const progressPct = Math.min(100, Math.round((summary.penaltyPoints / 12) * 100))

  return (
    <div
      className={`bg-white border ${tier.borderCls} rounded-2xl p-5 shadow-2xs space-y-4 text-left`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span>⭐</span> Điểm Sao Quả Tạ &amp; SLA Vận Hành Shop
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${tier.badgeCls}`}
            >
              {tier.label}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Chuẩn bị &amp; bàn giao đơn trong <b>48 giờ</b>. Từ <b>6 điểm</b> sẽ tự động khóa quyền đăng ký Flash Sale.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black font-mono">
            {summary.penaltyPoints} / 12 điểm
          </div>
          <button
            type="button"
            onClick={fetchSummary}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1 rounded-lg border border-slate-200 cursor-pointer"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Thanh tiến trình ngưỡng phạt */}
      <div className="space-y-1.5">
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              summary.penaltyPoints >= 12
                ? 'bg-rose-600'
                : summary.penaltyPoints >= 6
                ? 'bg-orange-500'
                : summary.penaltyPoints >= 3
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-bold text-slate-400">
          <span>0đ (Tốt)</span>
          <span>3đ (Cảnh báo)</span>
          <span>6đ (Khóa Flash Sale)</span>
          <span>12đ (Nghiêm trọng)</span>
        </div>
      </div>

      {/* 3 chỉ số lỗi & quyền Flash Sale */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Quá hạn SLA 48h</p>
          <p className="text-base font-black text-slate-800 mt-0.5">
            {summary.lateDispatchCount} đơn
          </p>
          <p className="text-[10px] text-rose-600 font-semibold">+2 điểm / đơn</p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Shop tự hủy đơn</p>
          <p className="text-base font-black text-slate-800 mt-0.5">
            {summary.sellerCancelCount} đơn
          </p>
          <p className="text-[10px] text-amber-700 font-semibold">+1 điểm / đơn</p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Thua tranh chấp</p>
          <p className="text-base font-black text-slate-800 mt-0.5">
            {summary.lostDisputeCount} đơn
          </p>
          <p className="text-[10px] text-rose-600 font-semibold">+2 điểm / đơn</p>
        </div>

        <div
          className={`p-3 border rounded-xl ${
            summary.flashSaleAllowed
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <p className="text-[10px] text-slate-500 font-bold uppercase">Quyền Flash Sale</p>
          <p
            className={`text-sm font-black mt-0.5 ${
              summary.flashSaleAllowed ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {summary.flashSaleAllowed ? '✅ Bình thường' : '🚫 Đang bị khóa'}
          </p>
          {!summary.flashSaleAllowed && summary.flashSaleBlockedUntil && (
            <p className="text-[10px] text-rose-700 font-medium mt-0.5">
              Đến{' '}
              {new Date(summary.flashSaleBlockedUntil).toLocaleDateString('vi-VN')}
            </p>
          )}
        </div>
      </div>

      {/* Lịch sử ghi nhận điểm phạt */}
      {summary.records.length > 0 && (
        <div className="pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
          >
            {showHistory
              ? '▲ Ẩn lịch sử Sao Quả Tạ'
              : `▼ Xem ${summary.records.length} biến động Sao Quả Tạ gần nhất`}
          </button>

          {showHistory && (
            <div className="mt-3 overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500 font-bold">
                    <th className="py-2 px-3">Thời Gian</th>
                    <th className="py-2 px-3">Loại</th>
                    <th className="py-2 px-3">Chi Tiết</th>
                    <th className="py-2 px-3 text-right">Điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.records.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-2 px-3 text-[11px] text-slate-500 font-mono whitespace-nowrap">
                        {new Date(rec.createdAt).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-2 px-3 font-bold text-slate-700 whitespace-nowrap">
                        {REASON_LABELS[rec.reasonType] || rec.reasonType}
                      </td>
                      <td className="py-2 px-3 text-slate-600">
                        {rec.description}
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-black font-mono ${
                          rec.points > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {rec.points > 0 ? `+${rec.points}` : rec.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
