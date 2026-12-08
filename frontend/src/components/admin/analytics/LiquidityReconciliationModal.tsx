import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../../../config/api.config'
import { type LiquidityReconciliationData, formatVnd } from './reportMetrics'

interface LiquidityReconciliationModalProps {
  isOpen: boolean
  onClose: () => void
  data: LiquidityReconciliationData | null
  loading: boolean
  error: string | null
  onRefresh: () => Promise<void>
}

const STATUS_META: Record<
  LiquidityReconciliationData['status'],
  { label: string; badgeClass: string; boxClass: string }
> = {
  BALANCED: {
    label: '✅ Đang cân bằng (Lệch 0đ)',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    boxClass: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
  },
  SURPLUS: {
    label: '📈 Ngân hàng đang dư',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    boxClass: 'bg-sky-50/80 border-sky-200 text-sky-900',
  },
  DEFICIT: {
    label: '🚨 Cảnh báo bị lệch thiếu',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    boxClass: 'bg-rose-50 border-rose-300 text-rose-900',
  },
  PENDING_BANK_INPUT: {
    label: '⏳ Đang khởi tạo mốc...',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    boxClass: 'bg-amber-50/80 border-amber-200 text-amber-900',
  },
}

/**
 * Modal Đối soát Ngân hàng & Hệ thống (giao diện tối giản, tự động theo dõi lệch).
 */
export const LiquidityReconciliationModal: React.FC<LiquidityReconciliationModalProps> = ({
  isOpen,
  onClose,
  data,
  loading,
  error,
  onRefresh,
}) => {
  const [showDetails, setShowDetails] = useState(false)
  const [showBankForm, setShowBankForm] = useState(false)
  const [bankInput, setBankInput] = useState('')
  const [bankNoteInput, setBankNoteInput] = useState('')
  const [savingBank, setSavingBank] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    if (data?.assets.actualBankBalance !== null && data?.assets.actualBankBalance !== undefined) {
      setBankInput(String(data.assets.actualBankBalance))
    }
    if (data?.assets.bankNote !== undefined) {
      setBankNoteInput(data.assets.bankNote)
    }
  }, [isOpen, data])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingBank) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, savingBank, onClose])

  if (!isOpen) return null

  const handleSaveBankBalance = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanNum = Number(bankInput.replace(/[^0-9]/g, ''))
    if (bankInput.trim() === '' || isNaN(cleanNum) || cleanNum < 0) {
      alert('Vui lòng nhập số dư Ngân hàng Công ty hợp lệ (>= 0đ).')
      return
    }

    let actorName = 'Admin ZeroMall'
    try {
      const rawUser = localStorage.getItem('user')
      if (rawUser) {
        const parsed = JSON.parse(rawUser)
        actorName = parsed.name || parsed.email || actorName
      }
    } catch {
      // ignore localStorage parse error
    }

    setSavingBank(true)
    try {
      const res = await fetch(`${API_BASE_URL}/payments/platform/bank-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actualBankBalance: cleanNum,
          note: bankNoteInput.trim(),
          actorName,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Không thể lưu số dư sao kê')
      }
      setShowBankForm(false)
      await onRefresh()
    } catch (err: any) {
      alert(err?.message || 'Lỗi lưu số dư ngân hàng')
    } finally {
      setSavingBank(false)
    }
  }

  const meta = data ? STATUS_META[data.status] : STATUS_META.PENDING_BANK_INPUT
  const variance = data?.totals.ledgerVariance ?? null
  const actualBank = data?.assets.actualBankBalance ?? null
  const expectedBank = data?.assets.expectedBankBalance ?? 0

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !savingBank && onClose()}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER GỌN */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg">⚖️</span>
            <h3 className="text-sm font-black text-slate-900">
              Đối soát Ngân hàng &amp; Hệ thống
            </h3>
            {data && (
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}>
                {meta.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              🔄 Kiểm tra lại
            </button>
            <button
              type="button"
              onClick={() => !savingBank && onClose()}
              className="text-slate-400 hover:text-slate-700 font-bold text-lg px-1.5 cursor-pointer"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {loading && !data ? (
            <div className="py-12 flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-bold text-slate-500">
                Đang kiểm tra cân bằng tiền ngân hàng &amp; sổ ví...
              </span>
            </div>
          ) : error || !data ? (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="text-xs text-rose-800 space-y-0.5">
                <p className="font-bold">⚠️ Không thể tải dữ liệu đối soát</p>
                <p className="text-rose-700">{error || 'Dữ liệu trống'}</p>
              </div>
              <button
                type="button"
                onClick={onRefresh}
                className="px-3 py-1.5 bg-white border border-rose-200 text-rose-700 font-bold text-xs rounded-xl hover:bg-rose-100 cursor-pointer"
              >
                🔄 Thử lại
              </button>
            </div>
          ) : (
            <>
              {/* KHỐI PHÉP TRỪ TRUNG TÂM */}
              <div className={`rounded-2xl border p-4 space-y-3 ${meta.boxClass}`}>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 text-center sm:text-left">
                  <div className="bg-white/90 rounded-xl p-3 border border-slate-200/80">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Tiền Ngân hàng + COD
                    </p>
                    <p className="text-base font-black font-mono text-slate-900 mt-0.5">
                      {data.totals.totalLiquidAssets !== null
                        ? formatVnd(data.totals.totalLiquidAssets)
                        : '—'}
                    </p>
                  </div>

                  <span className="text-base font-black text-slate-500 text-center">−</span>

                  <div className="bg-white/90 rounded-xl p-3 border border-slate-200/80">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Tổng tiền hệ thống ({data.totals.totalWalletsCount} ví)
                    </p>
                    <p className="text-base font-black font-mono text-slate-900 mt-0.5">
                      {formatVnd(data.totals.totalSystemLedger)}
                    </p>
                  </div>

                  <span className="text-base font-black text-slate-500 text-center">=</span>

                  <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs">
                    <p className="text-[11px] font-semibold text-slate-500">Chênh lệch</p>
                    <p className="text-base font-black font-mono mt-0.5">
                      {variance === null
                        ? '—'
                        : `${variance > 0 ? '+' : ''}${formatVnd(variance)}`}
                    </p>
                  </div>
                </div>

                <p className="text-xs font-medium">
                  {variance === 0
                    ? 'Hệ thống đang khớp tuyệt đối — tự động cập nhật & cảnh báo nếu phát sinh sai lệch sau này.'
                    : variance !== null && variance > 0
                    ? `Tiền thực tế đang dư ${formatVnd(variance)} so với tổng các ví (có thể do có lệnh rút chờ duyệt hoặc sao kê ngoài).`
                    : variance !== null && variance < 0
                    ? `Cảnh báo: Tiền thực tế đang thiếu ${formatVnd(Math.abs(variance))} so với tổng các ví — cần kiểm tra chi tiết kỹ thuật bên dưới.`
                    : 'Hệ thống đang khởi tạo mốc cân bằng.'}
                </p>
              </div>

              {/* TÓM TẮT 2 DÒNG CƠ CẤU TIỀN */}
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50/40 text-xs">
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-700 font-medium">
                    Tiền riêng của Sàn <span className="text-slate-400">(Ví Sàn + Quỹ Voucher)</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-700">
                    {formatVnd(data.companyEquity.total)}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-700 font-medium">
                    Tiền giữ hộ phải trả <span className="text-slate-400">(Shop + Khách + ZMX + Escrow)</span>
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatVnd(data.clientLiabilities.total)}
                  </span>
                </div>
              </div>

              {/* THANH NÚT PHỤ (GẬP MẶC ĐỊNH) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                >
                  {showDetails
                    ? '▲ Ẩn chi tiết kỹ thuật'
                    : '▼ Xem chi tiết kỹ thuật (COD, từng ví, Top Shop & kiểm toán)'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (bankInput === '' && expectedBank >= 0) {
                      setBankInput(String(expectedBank))
                    }
                    setShowBankForm((v) => !v)
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  {showBankForm ? 'Đóng form điều chỉnh' : 'Điều chỉnh từ sao kê thật'}
                </button>
              </div>

              {/* FORM ĐIỀU CHỈNH SAO KÊ THẬT (MẶC ĐỊNH ẨN) */}
              {showBankForm && (
                <form
                  onSubmit={handleSaveBankBalance}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800">
                      🏦 Cập nhật thủ công từ sao kê Ngân hàng Công ty
                    </p>
                    <button
                      type="button"
                      onClick={() => setBankInput(String(Math.max(0, expectedBank)))}
                      className="text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      ⚡ Chốt khớp hiện tại ({formatVnd(expectedBank)})
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={bankInput}
                      onChange={(e) => setBankInput(e.target.value)}
                      placeholder="Số dư ngân hàng (VNĐ)"
                      className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                      required
                    />
                    <input
                      type="text"
                      value={bankNoteInput}
                      onChange={(e) => setBankNoteInput(e.target.value)}
                      placeholder="Ghi chú (VD: Sao kê cuối ngày)"
                      className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={savingBank}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                    >
                      {savingBank ? 'Đang lưu...' : 'Lưu & Đối soát'}
                    </button>
                  </div>
                </form>
              )}

              {/* CHI TIẾT KỸ THUẬT (MẶC ĐỊNH ẨN) */}
              {showDetails && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* Cột tiền thật & rút tiền */}
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/40">
                      <p className="font-bold text-slate-800">🏦 Ngân hàng, COD &amp; Rút tiền</p>
                      <div className="space-y-1.5 text-[11px] text-slate-700">
                        <div className="flex justify-between">
                          <span>Số dư Ngân hàng đang ghi nhận:</span>
                          <b className="font-mono">{actualBank !== null ? formatVnd(actualBank) : '—'}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>COD chưa nộp ({data.assets.cod.driverHoldingCount} shipper, {data.assets.cod.hubHoldingCount} hub):</span>
                          <b className="font-mono">{formatVnd(data.assets.cod.unsettledCodTotal)}</b>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>COD đã nộp về sàn ({data.assets.cod.settledCount} đơn):</span>
                          <span className="font-mono">{formatVnd(data.assets.cod.settledCodTotal)}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>COD đang giao ({data.assets.cod.pendingCount} đơn):</span>
                          <span className="font-mono">{formatVnd(data.assets.cod.pendingCodTotal)}</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-slate-200/70">
                          <span>Đã duyệt rút Shop ({data.withdrawals.approvedCount} lệnh):</span>
                          <b className="font-mono text-emerald-700">{formatVnd(data.withdrawals.approvedTotal)}</b>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Chờ duyệt rút ({data.withdrawals.pendingCount} lệnh):</span>
                          <span className="font-mono">{formatVnd(data.withdrawals.pendingTotal)}</span>
                        </div>
                        {data.assets.bankUpdatedAt && (
                          <p className="text-[10px] text-slate-400 pt-1">
                            Cập nhật: {new Date(data.assets.bankUpdatedAt).toLocaleString('vi-VN')}
                            {data.assets.bankNote ? ` • ${data.assets.bankNote}` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Cột từng nhóm ví */}
                    <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/40">
                      <p className="font-bold text-slate-800">📒 Phân rã {data.totals.totalWalletsCount} ví hệ thống</p>
                      <div className="space-y-1.5 text-[11px] text-slate-700">
                        <div className="flex justify-between">
                          <span>Ví Doanh thu Sàn (PLATFORM):</span>
                          <b className="font-mono">{formatVnd(data.companyEquity.platformWallet.total)}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>Quỹ Voucher Sàn (SUBSIDY):</span>
                          <b className="font-mono">{formatVnd(data.companyEquity.subsidyFund.total)}</b>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-slate-200/70">
                          <span>∑ Ví Shop khả dụng ({data.clientLiabilities.shopWallets.count} shop):</span>
                          <b className="font-mono">{formatVnd(data.clientLiabilities.shopWallets.available)}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>∑ Ví Khách ZeroPay ({data.clientLiabilities.buyerWallets.count} ví):</span>
                          <b className="font-mono">{formatVnd(data.clientLiabilities.buyerWallets.total)}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>Ví ĐVVC ZMX Express:</span>
                          <b className="font-mono">{formatVnd(data.clientLiabilities.zmxLogistics?.total)}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>Escrow tạm giữ ({data.clientLiabilities.escrow.heldCount + data.clientLiabilities.escrow.disputeFrozenCount} đơn):</span>
                          <b className="font-mono">{formatVnd(data.clientLiabilities.escrow.total)}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>Tiền đơn đang giao ({data.clientLiabilities.inTransitPrepaid?.count || 0} đơn):</span>
                          <b className="font-mono">{formatVnd(data.clientLiabilities.inTransitPrepaid?.total)}</b>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Quỹ Nhà Tài Trợ ({data.clientLiabilities.sponsorPool.count} ví):</span>
                          <span className="font-mono">{formatVnd(data.clientLiabilities.sponsorPool.total)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pill kiểm toán */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold border ${
                        data.integrityChecks.negativeWalletsCount === 0
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {data.integrityChecks.negativeWalletsCount === 0
                        ? '✅ Không có ví âm tiền'
                        : `🚨 Có ${data.integrityChecks.negativeWalletsCount} ví âm tiền`}
                    </span>

                    <span className="px-2.5 py-1 rounded-lg font-bold border bg-slate-50 text-slate-700 border-slate-200">
                      Khả năng chi trả giữ hộ:{' '}
                      {data.totals.liquidityCoverageRatio !== null
                        ? `${data.totals.liquidityCoverageRatio}%`
                        : '—'}
                    </span>

                    {(!data.integrityChecks.authShopsSynced || !data.integrityChecks.deliveryCodSynced) && (
                      <span className="px-2.5 py-1 rounded-lg font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        ⚠️ Chưa đồng bộ:{' '}
                        {!data.integrityChecks.authShopsSynced ? 'auth-service ' : ''}
                        {!data.integrityChecks.deliveryCodSynced ? 'delivery-service' : ''}
                      </span>
                    )}
                  </div>

                  {/* Top ví Shop */}
                  {data.topShopWallets.length > 0 && (
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-xs text-left text-slate-700">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                            <th className="py-2 px-3">Top Ví Shop</th>
                            <th className="py-2 px-3 text-right">Khả dụng</th>
                            <th className="py-2 px-3 text-right">Tạm giữ</th>
                            <th className="py-2 px-3 text-right">Tổng</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.topShopWallets.map((sw) => (
                            <tr key={sw.shopId} className="hover:bg-slate-50/70">
                              <td className="py-1.5 px-3 font-semibold text-slate-900">
                                {sw.shopName}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono text-emerald-700">
                                {formatVnd(sw.balance)}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono text-amber-700">
                                {formatVnd(sw.onHoldBalance)}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                                {formatVnd(sw.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
