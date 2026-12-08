import React, { useState, useEffect } from 'react'
import { TRYON_SERVICE_URL } from '../../../config/api.config'
import type { Product } from '../FlashSale'
import { ProductOutfitModal, type ScoredOutfitBundle, type OutfitItem } from './ProductOutfitModal'
import { BodyProfileSetupModal } from './BodyProfileSetupModal'
import { isFashionProduct } from '../ai/tryon/tryonUtils'
import {
  type BodyProfile,
  getSavedBodyProfileOrNull,
  saveBodyProfile,
} from '../../../utils/sizePredictor'

// Re-export types for backward compatibility
export type { ScoredOutfitBundle, OutfitItem }

interface ProductOutfitRecommendationsProps {
  product: Product
  user?: any
  onRequireLogin?: () => void
  onAddToCart?: (product: Product, quantity: number, variant: string) => void
  onOpenTryOnModal?: (bundle?: ScoredOutfitBundle) => void
}

export const ProductOutfitRecommendations: React.FC<ProductOutfitRecommendationsProps> = ({
  product,
  user,
  onRequireLogin,
  onAddToCart,
  onOpenTryOnModal,
}) => {
  const [outfits, setOutfits] = useState<ScoredOutfitBundle[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [isBodyModalOpen, setIsBodyModalOpen] = useState<boolean>(false)
  const [bodyProfile, setBodyProfile] = useState<BodyProfile | null>(() =>
    getSavedBodyProfileOrNull(user?.id),
  )

  const isFashion = isFashionProduct(product)

  useEffect(() => {
    setBodyProfile(getSavedBodyProfileOrNull(user?.id))
  }, [user?.id])

  useEffect(() => {
    if (!product || !isFashion || !user || !bodyProfile) {
      setIsLoading(false)
      return
    }

    const fetchTopOutfits = async () => {
      setIsLoading(true)
      try {
        const { heightCm: height, weightKg: weight, gender } = bodyProfile

        const cacheKey = `zm_outfits_v3_${product.id}_${gender}_${height}_${weight}`
        const cached = sessionStorage.getItem(cacheKey)
        if (cached) {
          try {
            const parsed = JSON.parse(cached)
            if (Array.isArray(parsed) && parsed.length > 0) {
              setOutfits(parsed)
              setIsLoading(false)
              return
            }
          } catch {
            // ignore bad sessionStorage JSON
          }
        }

        const res = await fetch(`${TRYON_SERVICE_URL}/api/tryon/generate-top-outfits`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product: {
              ...product,
              price: product.price || product.flashPrice,
            },
            height_cm: height,
            weight_kg: weight,
            gender,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          if (data.success && Array.isArray(data.outfits)) {
            setOutfits(data.outfits)
            try {
              sessionStorage.setItem(cacheKey, JSON.stringify(data.outfits))
            } catch {
              // ignore storage quota errors
            }
          }
        }
      } catch (e) {
        console.warn('[ProductOutfitRecommendations] Failed to fetch top outfits:', e)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTopOutfits()
  }, [product?.id, isFashion, user?.id, bodyProfile])

  if (!isFashion) {
    return null
  }

  const handleOpenOutfitModal = () => {
    if (!user) {
      if (onRequireLogin) {
        onRequireLogin()
      } else {
        alert('Vui lòng đăng nhập để xem Gợi Ý Phối Cả Set!')
      }
      return
    }
    if (!bodyProfile) {
      setIsBodyModalOpen(true)
      return
    }
    setIsModalOpen(true)
  }

  const handleSaveBodyProfile = (profile: BodyProfile) => {
    saveBodyProfile(profile, user?.id)
    setBodyProfile(profile)
    setIsBodyModalOpen(false)
    setIsModalOpen(true)
  }

  return (
    <>
      <div
        onClick={handleOpenOutfitModal}
        className="bg-white hover:bg-slate-50/80 border border-indigo-200/80 hover:border-indigo-400/90 rounded-2xl p-3 sm:p-3.5 shadow-2xs my-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-all duration-200 group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 flex items-center justify-center text-lg text-indigo-600 shrink-0 group-hover:scale-105 transition-transform">
            ✨
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-xs sm:text-sm text-slate-800 group-hover:text-indigo-600 transition-colors">
                Gợi Ý 100 Set Phối Đồ AI Stylist
              </span>
              <span className="bg-amber-50 text-amber-700 border border-amber-200/80 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <span>⚡</span> 100 Set Simulation Engine
              </span>
              {bodyProfile ? (
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[10px] font-bold px-2 py-0.5 rounded-full hidden md:inline">
                  {bodyProfile.heightCm}cm • {bodyProfile.weightKg}kg ({bodyProfile.gender === 'female' ? 'Nữ' : 'Nam'})
                </span>
              ) : (
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[10px] font-bold px-2 py-0.5 rounded-full hidden md:inline">
                  Cá Nhân Hóa Theo Số Đo
                </span>
              )}
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                Ưu Đãi Combo -8%
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              {bodyProfile
                ? `Mô phỏng 100 set phù hợp với vóc dáng ${bodyProfile.heightCm}cm • ${bodyProfile.weightKg}kg • Xem ngay 5 set đẹp nhất & giảm 8%`
                : 'Nhập chiều cao, cân nặng & giới tính để AI phối 100 set đồ chuẩn dáng nhất cho bạn & ưu đãi giảm 8%'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleOpenOutfitModal()
            }}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold rounded-xl text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-[0.98]"
          >
            <span>{user ? (bodyProfile ? '⚡' : '📏') : '🔒'}</span>
            {!user
              ? 'Đăng Nhập Xem 5 Set ➔'
              : !bodyProfile
              ? 'Nhập Số Đo & Xem Set ➔'
              : 'Xem 5 Set Phối Đồ ➔'}
          </button>
        </div>
      </div>

      {/* Modal nhập số đo vóc dáng (nếu chưa có hoặc muốn đổi) */}
      <BodyProfileSetupModal
        isOpen={isBodyModalOpen}
        onClose={() => setIsBodyModalOpen(false)}
        initialProfile={bodyProfile}
        onSave={handleSaveBodyProfile}
      />

      {/* Modal hiển thị chi tiết 100 Set Phối Đồ AI */}
      <ProductOutfitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={product}
        outfits={outfits}
        isLoading={isLoading}
        bodyProfile={bodyProfile}
        onEditBodyProfile={() => {
          setIsModalOpen(false)
          setIsBodyModalOpen(true)
        }}
        onAddToCart={onAddToCart}
        onOpenTryOnModal={onOpenTryOnModal}
      />
    </>
  )
}
