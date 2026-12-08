import React, { useCallback, useEffect, useState } from 'react'
import { API_BASE_URL } from '../../../config/api.config'

interface PlatformFundHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  fundBalance: number
  allocatedOnHold: number
  totalWalletEquity: number
}

interface FundTx {
  id: string
  amount: number
  type: string
  description: string
  status: string
  createdAt: string
}

const TX_TYPE_META: Record<string, { label: string; isCredit: boolean; badge: string }> = {
  SUBSIDY_FUND_TOPUP: { label: 'Nạp Quỹ Sàn', isCredit: true, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  FUND_TOPUP: { label: 'Nạp Quỹ Sàn', isCredit: true, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  DEPOSIT: { label: 'Nạp Quỹ Sàn', isCredit: true, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  VOUCHER_ALLOCATE: { label: 'Cấp ngân sách mã', isCredit: false, badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  VOUCHER_RELEASE: { label: 'Thu hồi ngân sách dư', isCredit: true, badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  VOUCHER_SUBSIDY: { label: 'Trợ giá Voucher', isCredit: false, badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  FREESHIP_SUBSIDY: { label: 'Trợ giá Freeship', isCredit: false, badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
}

export const PlatformFundHistoryModal: React.FC<PlatformFundHistoryModalProps> = ({
  isOpen,
  onClose,
  fundBalance,
  allocatedOnHold,
  totalWalletEquity,
}) => {
  const [txList, setTxList] = useState<FundTx[]>([])
  const [loadingTx, setLoadingTx] = useState(false)

  const loadTransactions = useCallback(async () => {
    setLoadingTx(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/wallet/PLATFORM_SUBSIDY/transactions`)
      if (res.ok) {
        const data = await res.json()
        setTxList(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('[PlatformFundHistoryModal] Failed to load subsidy transactions:', err)
    } finally {
      setLoadingTx(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      loadTransactions()
    }
  }, [isOpen, loadTransactions])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h4 className="text-sm font-black text-slate-900">📜 Lịch Sử Dòng Tiền Quỹ Voucher Sàn</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Biến động nạp quỹ, trích cấp ngân sách cho mã và thu hồi quỹ dư
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadTransactions}
              disabled={loadingTx}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-600 cursor-pointer disabled:opacity-50"
            >
              {loadingTx ? 'Đang tải...' : '↻ Làm mới'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 font-bold text-lg px-2 cursor-pointer"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50/50 border-b border-slate-100 grid grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Khả dụng</span>
            <p className="font-black text-emerald-700 mt-0.5">{fundBalance.toLocaleString('vi-VN')}đ</p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Đang trích cấp</span>
            <p className="font-black text-sky-700 mt-0.5">{allocatedOnHold.toLocaleString('vi-VN')}đ</p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Tổng két quỹ</span>
            <p className="font-black text-slate-900 mt-0.5">{totalWalletEquity.toLocaleString('vi-VN')}đ</p>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {loadingTx ? (
            <p className="py-12 text-center text-xs text-slate-400">Đang tải lịch sử sổ quỹ...</p>
          ) : txList.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400">
              Chưa có giao dịch nạp hoặc trừ quỹ nào được ghi nhận.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {txList.map((tx) => {
                const meta = TX_TYPE_META[tx.type] || {
                  label: tx.type,
                  isCredit: false,
                  badge: 'bg-slate-100 text-slate-700 border-slate-200',
                }
                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badge}`}>
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(tx.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-slate-700 font-medium break-words">{tx.description}</p>
                    </div>
                    <span
                      className={`font-black shrink-0 ${
                        meta.isCredit ? 'text-emerald-600' : 'text-amber-700'
                      }`}
                    >
                      {meta.isCredit ? '+' : '-'}
                      {Math.abs(Number(tx.amount || 0)).toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
