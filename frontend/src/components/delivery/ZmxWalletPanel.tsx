import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  RefreshCw,
  ReceiptText,
  Truck,
  Sparkles,
  TrendingDown,
  Calendar,
  ArrowUpDown,
  X,
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api.config'

interface ZmxSummary {
  shippingRevenue: number
  freeshipXtraFee: number
  freeshipXtraSubsidy: number
  totalRevenue: number
  walletBalance: number
}

interface ZmxTx {
  id: string
  amount: number
  type: string
  description: string
  status: string
  createdAt: string
}

const ZMX_TX_META: Record<string, { label: string; isCredit: boolean; badge: string }> = {
  SHIPPING_REVENUE: {
    label: 'Cước vận chuyển',
    isCredit: true,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  FREESHIP_XTRA_FEE: {
    label: 'Phí 7% Freeship Xtra',
    isCredit: true,
    badge: 'bg-teal-50 text-teal-700 border-teal-200/80',
  },
  FREESHIP_XTRA_SUBSIDY: {
    label: 'Trợ giá Freeship Xtra',
    isCredit: false,
    badge: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  DEPOSIT: {
    label: 'Nạp vốn ZMX',
    isCredit: true,
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
}

const formatMoney = (val: number) => `${Math.round(val || 0).toLocaleString('vi-VN')}đ`

const getCurrentMonthKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export const ZmxWalletPanel: React.FC = () => {
  const currentMonthKey = useMemo(() => getCurrentMonthKey(), [])
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey())
  const [summary, setSummary] = useState<ZmxSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [isStatementOpen, setIsStatementOpen] = useState(false)
  const [txList, setTxList] = useState<ZmxTx[]>([])
  const [loadingTx, setLoadingTx] = useState(false)

  const monthOptions = useMemo(() => {
    const opts: { value: string; label: string }[] = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const baseLabel = `Tháng ${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
      opts.push({
        value: val,
        label: i === 0 ? `${baseLabel} (Tháng này)` : baseLabel,
      })
    }
    opts.push({ value: 'ALL', label: 'Tất cả thời gian' })
    return opts
  }, [])

  const loadSummary = useCallback(async () => {
    setLoading(true)
    try {
      let url = `${API_BASE_URL}/payments/platform/finance-summary`
      if (selectedMonth !== 'ALL') {
        const [yearStr, monthStr] = selectedMonth.split('-')
        const year = Number(yearStr)
        const month = Number(monthStr)
        if (!Number.isNaN(year) && !Number.isNaN(month)) {
          const from = new Date(year, month - 1, 1, 0, 0, 0, 0).toISOString()
          const to = new Date(year, month, 0, 23, 59, 59, 999).toISOString()
          url += `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
        }
      }
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setSummary(data?.zmxLogistics || null)
      }
    } catch (err) {
      console.error('[ZmxWalletPanel] Failed to load ZMX finance summary:', err)
    } finally {
      setLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  const openStatement = async () => {
    setIsStatementOpen(true)
    setLoadingTx(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/wallet/ZMX_LOGISTICS/transactions`)
      if (res.ok) {
        const data = await res.json()
        setTxList(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('[ZmxWalletPanel] Failed to load ZMX transactions:', err)
    } finally {
      setLoadingTx(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Card Trái (Độc lập): Ví ZeroExpress (ZMX_LOGISTICS) */}
        <section className="xl:col-span-4 bg-white border border-slate-200/80 rounded-2xl shadow-2xs p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight truncate">
                    Ví ZeroExpress
                  </h3>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] font-semibold shrink-0">
                    ZMX_LOGISTICS
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  Tách biệt Ví Sàn &amp; COD
                </p>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide block">
              Số dư khả dụng
            </span>
            <p
              className="text-2xl font-bold text-slate-900 mt-1 tabular-nums tracking-tight truncate"
              title={formatMoney(summary?.walletBalance || 0)}
            >
              {loading && !summary ? '...' : formatMoney(summary?.walletBalance || 0)}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={loadSummary}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Làm mới
            </button>
            <button
              type="button"
              onClick={openStatement}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <ReceiptText className="w-3.5 h-3.5" />
              Sao kê Ví ZMX
            </button>
          </div>
        </section>

        {/* Card Phải: Dòng Tiền Vận Tải ZMX (kèm bộ lọc tháng ở góc) */}
        <section className="xl:col-span-8 bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden flex flex-col justify-between">
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ArrowUpDown className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight truncate">
                  Dòng Tiền Vận Tải ZMX
                </h3>
                <p className="text-[11px] text-slate-400 font-medium truncate">
                  {selectedMonth === currentMonthKey
                    ? 'Số liệu ghi nhận thực tế trong tháng này'
                    : selectedMonth === 'ALL'
                    ? 'Tổng hợp toàn bộ lịch sử hạch toán ZMX'
                    : `Số liệu ghi nhận tháng ${selectedMonth.split('-')[1]}/${selectedMonth.split('-')[0]}`}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-slate-700 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Lọc dòng tiền ZMX theo tháng"
                className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer pr-1"
              >
                {monthOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && !summary ? (
            <div className="px-5 py-8 border-t border-slate-100 text-center text-xs text-slate-400">
              Đang đồng bộ dòng tiền Ví ZeroExpress...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-t border-slate-100 flex-1">
              <div className="p-5 flex flex-col justify-center min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Cước vận chuyển</span>
                </div>
                <p
                  className="text-xl font-bold text-slate-900 mt-2 tabular-nums truncate"
                  title={`+${formatMoney(summary?.shippingRevenue || 0)}`}
                >
                  +{formatMoney(summary?.shippingRevenue || 0)}
                </p>
                <span className="text-[11px] text-slate-400 mt-1">
                  Hạch toán từ đơn đã hoàn tất
                </span>
              </div>

              <div className="p-5 flex flex-col justify-center min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">Phí 7% Freeship Xtra</span>
                </div>
                <p
                  className="text-xl font-bold text-emerald-600 mt-2 tabular-nums truncate"
                  title={`+${formatMoney(summary?.freeshipXtraFee || 0)}`}
                >
                  +{formatMoney(summary?.freeshipXtraFee || 0)}
                </p>
                <span className="text-[11px] text-slate-400 mt-1">
                  Thu từ shop tham gia gói Xtra
                </span>
              </div>

              <div className="p-5 flex flex-col justify-center min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <TrendingDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Trợ giá mã Xtra</span>
                </div>
                <p
                  className="text-xl font-bold text-slate-700 mt-2 tabular-nums truncate"
                  title={`-${formatMoney(summary?.freeshipXtraSubsidy || 0)}`}
                >
                  -{formatMoney(summary?.freeshipXtraSubsidy || 0)}
                </p>
                <span className="text-[11px] text-slate-400 mt-1">
                  Chi bù cước mã Freeship Xtra
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modal Sao kê chi tiết Ví ZMX_LOGISTICS */}
      {isStatementOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[82vh] shadow-2xl overflow-hidden flex flex-col text-left">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Sao kê Ví ZeroExpress (ZMX_LOGISTICS)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Số dư khả dụng:{' '}
                  <strong className="text-emerald-600 tabular-nums">
                    {formatMoney(summary?.walletBalance || 0)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsStatementOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loadingTx ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Đang tải sao kê Ví ZeroExpress...
                </p>
              ) : txList.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Chưa có giao dịch cước hoặc Freeship Xtra nào được ghi nhận vào Ví ZMX.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {txList.map((tx) => {
                    const meta = ZMX_TX_META[tx.type] || {
                      label: tx.type,
                      isCredit: true,
                      badge: 'bg-slate-100 text-slate-700 border-slate-200',
                    }
                    return (
                      <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${meta.badge}`}>
                              {meta.label}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(tx.createdAt).toLocaleString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-slate-700 font-medium truncate">{tx.description}</p>
                        </div>
                        <span
                          className={`font-bold shrink-0 tabular-nums ${
                            meta.isCredit ? 'text-emerald-600' : 'text-amber-700'
                          }`}
                        >
                          {meta.isCredit ? '+' : '-'}
                          {formatMoney(Math.abs(Number(tx.amount || 0)))}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
