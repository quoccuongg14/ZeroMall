import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../../config/api.config'
import { formatRawProduct, parseCurrencyNumber } from '../../../utils/productFormatter'
import { useFreeshipShopIdsQuery } from '../../../queries/productQueries'
import type { Product } from '../FlashSale'

interface SimilarProductsSectionProps {
  product: any
}

const STOP_WORDS = new Set([
  'cho', 'cua', 'voi', 'va', 'nhu', 'mau', 'size', 'cao', 'cap', 'dep',
  'moi', 'chat', 'dang', 'form', 'hang', 'chinh', 'phong', 'cach', 'han',
  'quoc', 'sieu', 'nhe', 'mem', 'mat', 'thoang', 'nam', 'nu', 'unisex',
])

const toSlug = (str: string) => {
  if (!str) return ''
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/([^0-9a-z-\s])/g, '')
    .replace(/(\s+)/g, '-')
    .replace(/^-+|-+$/g, '')
}

function extractTitleTokens(name?: string): string[] {
  if (!name) return []
  return Array.from(
    new Set(
      name
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    )
  ).slice(0, 8)
}

export const SimilarProductsSection: React.FC<SimilarProductsSectionProps> = ({ product }) => {
  const navigate = useNavigate()
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  const { data: freeshipSet } = useFreeshipShopIdsQuery()
  const freeshipShopIds = freeshipSet || new Set<string>()

  useEffect(() => {
    if (!product?.id) return

    let cancelled = false
    const fetchSimilar = async () => {
      setLoading(true)
      try {
        const categoryParam = product.category
          ? `category=${encodeURIComponent(product.category)}&`
          : ''
        const res = await fetch(`${API_BASE_URL}/products?${categoryParam}page=1&limit=36`)
        if (!res.ok) {
          if (!cancelled) setItems([])
          return
        }

        const data = await res.json()
        const rawList: any[] = Array.isArray(data) ? data : data?.products || []

        const currentTokens = extractTitleTokens(product.name)
        const currentPrice = parseCurrencyNumber(product.flashPrice || product.price || product.originalPrice)

        const scored = rawList
          .filter((p) => {
            if (!p || p.id === product.id) return false
            if (p.status === 'hidden' || p.isViolated) return false
            const stockVal = p.stock !== undefined ? Number(p.stock) : 99
            return stockVal > 0
          })
          .map((raw) => {
            const formatted = formatRawProduct(raw)
            const lowerTitle = (raw.name || '').toLowerCase()
            let score = 0

            for (const token of currentTokens) {
              if (lowerTitle.includes(token)) score += 25
            }

            const candidatePrice = parseCurrencyNumber(formatted.flashPrice || formatted.price)
            if (currentPrice > 0 && candidatePrice > 0) {
              const ratio = candidatePrice / currentPrice
              if (ratio >= 0.5 && ratio <= 2.0) score += 18
              else if (ratio >= 0.3 && ratio <= 3.0) score += 8
            }

            score += Math.min(12, Math.log10((Number(raw.sales) || 0) + 1) * 4)

            return { formatted, score }
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 18)
          .map((entry) => entry.formatted)

        if (!cancelled) setItems(scored)
      } catch (err) {
        console.error('Error fetching similar products:', err)
        if (!cancelled) setItems([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchSimilar()
    return () => {
      cancelled = true
    }
  }, [product?.id, product?.category, product?.name, product?.price, product?.flashPrice])

  if (!loading && items.length === 0) return null

  const categorySlug = product?.category ? toSlug(product.category) : 'all'

  return (
    <section className="mt-6 bg-white border border-slate-200/60 rounded-xl shadow-sm p-5 text-left">
      <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xs sm:text-sm font-black text-slate-600 uppercase tracking-wider">
            Có Thể Bạn Cũng Thích
          </h2>
          {product?.category && (
            <span className="hidden sm:inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate(`/category/${categorySlug}`)}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 transition flex items-center gap-1 cursor-pointer"
        >
          Xem thêm <span>➔</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 animate-pulse space-y-2.5"
            >
              <div className="aspect-square bg-slate-200/70 rounded-lg" />
              <div className="h-3 bg-slate-200/70 rounded w-3/4" />
              <div className="h-3 bg-slate-200/70 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {items.map((p) => {
            const origVal = parseCurrencyNumber(p.originalPrice)
            const flashVal = parseCurrencyNumber(p.flashPrice || p.price)
            const discountPct =
              origVal > flashVal && origVal > 0 ? Math.round((1 - flashVal / origVal) * 100) : 0
            const isMall = flashVal > 200000
            const hasFreeship = Boolean(p.shopId && freeshipShopIds.has(p.shopId))

            return (
              <div
                key={p.id}
                onClick={() => {
                  navigate(`/product/${toSlug(p.name)}-i.${p.id}`)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="bg-white border border-slate-200/80 hover:border-emerald-500/50 rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg hover:-translate-y-1 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between relative group cursor-pointer"
              >
                <div className="relative aspect-square w-full bg-slate-50 overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300 ease-out"
                    loading="lazy"
                  />

                  <div className="absolute top-0 left-0 z-10">
                    {isMall ? (
                      <span className="bg-slate-900/90 text-emerald-400 border-r border-b border-emerald-500/30 text-[9px] font-black px-2.5 py-0.5 rounded-br-lg shadow-xs">
                        MALL
                      </span>
                    ) : (
                      <span className="bg-emerald-600/95 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-br-lg shadow-xs">
                        Yêu thích
                      </span>
                    )}
                  </div>

                  {discountPct > 0 && (
                    <div className="absolute top-0 right-0 bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-bl-lg shadow-xs">
                      -{discountPct}%
                    </div>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                  <div className="space-y-1.5">
                    <h3
                      className="text-[12px] font-medium text-slate-800 leading-snug line-clamp-2 min-h-[34px] group-hover:text-emerald-600 transition"
                      title={p.name}
                    >
                      {p.name}
                    </h3>

                    <div className="flex flex-wrap gap-1 items-center min-h-[18px]">
                      {hasFreeship && (
                        <span className="text-[8px] text-teal-700 border border-teal-500/40 px-1.5 py-0.2 rounded font-bold bg-teal-50">
                          Freeship Xtra
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-baseline flex-wrap gap-1.5">
                      <span className="text-sm font-bold text-emerald-600">
                        {p.flashPrice || p.price}
                      </span>
                      {p.originalPrice && p.originalPrice !== p.flashPrice && p.originalPrice !== p.price && (
                        <span className="text-[10px] text-slate-400 line-through font-medium">
                          {p.originalPrice}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                      <div className="flex items-center text-yellow-400">
                        {p.rating && p.rating > 0 ? (
                          <>
                            ★ <span className="text-slate-600 ml-0.5">{p.rating}</span>
                          </>
                        ) : (
                          <span className="text-slate-400">Mới</span>
                        )}
                      </div>
                      <span>
                        {p.sold > 0
                          ? `Đã bán ${p.sold >= 1000 ? `${(p.sold / 1000).toFixed(1)}k` : p.sold}`
                          : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
