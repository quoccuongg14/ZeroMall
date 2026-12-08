import React, { useEffect, useState } from 'react'
import type { BodyProfile } from '../../../utils/sizePredictor'

interface BodyProfileSetupModalProps {
  isOpen: boolean
  onClose: () => void
  initialProfile?: BodyProfile | null
  onSave: (profile: BodyProfile) => void
}

export const BodyProfileSetupModal: React.FC<BodyProfileSetupModalProps> = ({
  isOpen,
  onClose,
  initialProfile,
  onSave,
}) => {
  const [gender, setGender] = useState<'male' | 'female'>(initialProfile?.gender || 'male')
  const [heightInput, setHeightInput] = useState<string>(
    initialProfile?.heightCm ? String(initialProfile.heightCm) : '',
  )
  const [weightInput, setWeightInput] = useState<string>(
    initialProfile?.weightKg ? String(initialProfile.weightKg) : '',
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setGender(initialProfile?.gender || 'male')
      setHeightInput(initialProfile?.heightCm ? String(initialProfile.heightCm) : '')
      setWeightInput(initialProfile?.weightKg ? String(initialProfile.weightKg) : '')
      setError(null)
    }
  }, [isOpen, initialProfile])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const hNum = Number(heightInput)
  const wNum = Number(weightInput)
  const isValidLive =
    !isNaN(hNum) && hNum >= 120 && hNum <= 220 && !isNaN(wNum) && wNum >= 30 && wNum <= 150
  const bmi = isValidLive ? Number((wNum / Math.pow(hNum / 100, 2)).toFixed(1)) : null
  const bmiLabel =
    bmi === null
      ? ''
      : bmi < 18.5
      ? 'Mảnh mai / Thon gọn'
      : bmi < 23.5
      ? 'Cân đối'
      : bmi < 27
      ? 'Đầy đặn'
      : 'Ngoại cỡ / Thoải mái'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (isNaN(hNum) || hNum < 120 || hNum > 220) {
      setError('Vui lòng nhập chiều cao hợp lệ từ 120cm đến 220cm.')
      return
    }
    if (isNaN(wNum) || wNum < 30 || wNum > 150) {
      setError('Vui lòng nhập cân nặng hợp lệ từ 30kg đến 150kg.')
      return
    }

    onSave({
      heightCm: Math.round(hNum),
      weightKg: Math.round(wNum),
      gender,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <span>📏</span> Nhập Số Đo Vóc Dáng Của Bạn
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              AI Stylist cần chiều cao, cân nặng và giới tính thật của bạn để gợi ý set đồ &amp; chọn đúng size vừa vặn nhất.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold text-lg px-1 cursor-pointer"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          {/* Chọn giới tính */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Giới tính (Phong cách đồ)</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer ${
                  gender === 'male'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-800 ring-1 ring-indigo-500'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <span>👔</span> Nam
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer ${
                  gender === 'female'
                    ? 'bg-rose-50 border-rose-500 text-rose-800 ring-1 ring-rose-500'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <span>👗</span> Nữ
              </button>
            </div>
          </div>

          {/* Chiều cao & Cân nặng */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Chiều cao (cm) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min={120}
                max={220}
                placeholder="VD: 168"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Cân nặng (kg) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min={30}
                max={150}
                placeholder="VD: 58"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          {bmi !== null && (
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-center justify-between text-xs">
              <span className="text-indigo-800 font-semibold">
                Chỉ số vóc dáng (BMI): <strong className="font-black">{bmi}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                {bmiLabel}
              </span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black shadow-sm cursor-pointer transition"
            >
              ✨ Lưu Số Đo &amp; Xem Gợi Ý Phối Set →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
