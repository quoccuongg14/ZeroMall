import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../../../config/api.config'

interface TopupSubsidyFundModalProps {
  isOpen: boolean
  onClose: () => void
  platformWalletBalance: number
  fundBalance: number
  onTopupSuccess: () => Promise<void> | void
  triggerAuditLog: (action: string) => Promise<void>
}

export const TopupSubsidyFundModal: React.FC<TopupSubsidyFundModalProps> = ({
  isOpen,
  onClose,
  platformWalletBalance,
  fundBalance,
  onTopupSuccess,
  triggerAuditLog,
}) => {
  const [topupAmount, setTopupAmount] = useState<number | ''>(5000000)
  const [topupNote, setTopupNote] = useState('')
  const [topupSource, setTopupSource] = useState<'PLATFORM_WALLET' | 'EXTERNAL_CAPITAL'>('PLATFORM_WALLET')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(topupAmount)
    if (!amount || amount <= 0) {
      alert('Vui lòng nhập số tiền nạp quỹ lớn hơn 0đ!')
      return
    }
    if (topupSource === 'PLATFORM_WALLET' && amount > platformWalletBalance) {
      alert(
        `Số dư Ví Công Ty (PLATFORM) hiện có ${platformWalletBalance.toLocaleString('vi-VN')}đ, không đủ để trích ${amount.toLocaleString('vi-VN')}đ! Hãy chọn mức nhỏ hơn hoặc chuyển sang nguồn "Vốn Marketing Cty".`,
      )
      return
    }
    setIsSubmitting(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/platform/subsidy-fund/topup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          source: topupSource,
          note: topupNote.trim() || 'Admin nạp ngân sách Quỹ Voucher Sàn',
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Không thể nạp quỹ voucher')
      }
      const sourceLabel =
        topupSource === 'PLATFORM_WALLET' ? 'trích từ Ví Công Ty PLATFORM' : 'từ Vốn Marketing Công Ty'
      await triggerAuditLog(
        `Admin nạp ${amount.toLocaleString('vi-VN')}đ vào Quỹ Voucher Sàn (${sourceLabel})`,
      )
      await onTopupSuccess()
      setTopupNote('')
      onClose()
      alert(`Đã nạp thành công ${amount.toLocaleString('vi-VN')}đ vào Quỹ Voucher Sàn!`)
    } catch (err: any) {
      alert('Lỗi: ' + err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs text-slate-800"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <span>💰</span> Nạp Ngân Sách Quỹ Voucher Sàn
          </h3>
          <button
            type="button"
            onClick={() => !isSubmitting && onClose()}
            className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Nguồn tiền nạp quỹ</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTopupSource('PLATFORM_WALLET')}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  topupSource === 'PLATFORM_WALLET'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <p className="text-[11px] font-black">🏦 Trích Ví Công Ty</p>
                <p className="text-[10px] mt-0.5 font-semibold opacity-80">
                  Số dư: {platformWalletBalance.toLocaleString('vi-VN')}đ
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTopupSource('EXTERNAL_CAPITAL')}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  topupSource === 'EXTERNAL_CAPITAL'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <p className="text-[11px] font-black">💼 Vốn Marketing Cty</p>
                <p className="text-[10px] mt-0.5 font-semibold opacity-80">
                  Bơm ngân sách chiến dịch
                </p>
              </button>
            </div>
            {topupSource === 'PLATFORM_WALLET' && Number(topupAmount || 0) > platformWalletBalance && (
              <p className="text-[10px] text-rose-600 font-bold">
                Ví Công Ty (PLATFORM) hiện không đủ số dư để trích mức này.
              </p>
            )}
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs flex justify-between items-center">
            <span className="text-emerald-800 font-semibold">Quỹ Voucher khả dụng hiện tại:</span>
            <span className="font-black text-emerald-700 text-sm">
              {fundBalance.toLocaleString('vi-VN')}đ
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Chọn nhanh mức nạp</label>
            <div className="grid grid-cols-4 gap-2">
              {[1000000, 5000000, 10000000, 50000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTopupAmount(val)}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                    topupAmount === val
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {val >= 1000000 ? `${val / 1000000}Tr` : val}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Số tiền nạp (VNĐ)</label>
            <input
              type="number"
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-emerald-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
              placeholder="Nhập số tiền..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Ghi chú ngân sách (tùy chọn)</label>
            <input
              type="text"
              value={topupNote}
              onChange={(e) => setTopupNote(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600 focus:bg-white"
              placeholder="VD: Cấp ngân sách chiến dịch Sale Tháng 12..."
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => !isSubmitting && onClose()}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Đang nạp...' : 'Xác nhận nạp quỹ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
