import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useCategoriesQuery } from '../../queries/productQueries'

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

const categoryIcons: Record<string, string> = {
  'thoi-trang-nam': '👕',
  'dien-thoai-phu-kien': '📱',
  'thiet-bi-dien-tu': '💻',
  'may-tinh-laptop': '🖥️',
  'dong-ho': '⌚',
  'may-anh': '📷',
  'giay-dep-nam': '👞',
  'gia-dung': '🔌',
  'the-thao': '⚽',
  'thoi-trang-nu': '👗',
  'me-va-be': '🍼',
  'nha-cua': '🏡',
  'sac-dep': '💄',
  'suc-khoe': '💊',
  'phu-kien-nu': '💍',
  'giay-dep-nu': '👠',
  'tui-vi-nu': '👜',
  'sach-vpp': '📚'
}

interface CategoriesProps {
  selectedCategory?: string | null
  onSelectCategory?: (category: any) => void
}

export const Categories: React.FC<CategoriesProps> = ({ selectedCategory, onSelectCategory }) => {
  const navigate = useNavigate()

  // TanStack Query Cache cho danh mục từ DB (tuyệt đối không dùng fallback tĩnh)
  const { data: remoteCategories, isLoading, isError, refetch } = useCategoriesQuery()
  const categoriesList = Array.isArray(remoteCategories) ? remoteCategories : []

  const handleCategoryClick = (cat: any) => {
    if (onSelectCategory) {
      onSelectCategory(cat)
    } else {
      const slug = cat.slug || toSlug(cat.name)
      navigate(`/category/${slug}`)
    }
  }

  return (
    <section className="bg-white border border-slate-200/60 rounded-xl shadow-sm p-5 text-left">
      <div className="border-b border-slate-100 pb-3 mb-4 flex justify-between items-center">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Khám Phá Danh Mục</h2>
        <button
          onClick={() => navigate('/category/all')}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 transition flex items-center gap-1 cursor-pointer"
        >
          Xem tất cả <span>➔</span>
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-3">
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 flex flex-col items-center justify-center rounded-xl bg-slate-50/50 border border-slate-100 animate-pulse"
            >
              <div className="w-12 h-12 rounded-full bg-slate-200" />
              <div className="h-3 w-16 bg-slate-200 rounded mt-3" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="py-8 flex flex-col items-center justify-center text-center gap-2 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
          <p className="text-xs font-medium text-slate-500">
            Không thể tải danh mục từ máy chủ. Vui lòng kiểm tra kết nối backend.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : categoriesList.length === 0 ? (
        <div className="py-8 text-center text-xs font-medium text-slate-400 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
          Chưa có danh mục nào trong hệ thống.
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-3">
          {categoriesList.map((cat, idx) => {
            const catSlug = cat.slug || toSlug(cat.name)
            const icon = categoryIcons[catSlug] || '📦'
            const isSelected = selectedCategory === cat.name || selectedCategory === catSlug
            return (
              <div
                key={cat.id || idx}
                onClick={() => handleCategoryClick(cat)}
                className={`p-4 flex flex-col items-center justify-center text-center cursor-pointer rounded-xl transition duration-200 group ${
                  isSelected
                    ? 'bg-emerald-50 border-2 border-emerald-500 shadow-md scale-105'
                    : 'bg-slate-50/50 border border-slate-100 hover:border-emerald-500/20 hover:shadow-md hover:bg-white'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl group-hover:scale-108 transition duration-200 shadow-3xs border border-slate-100">
                  {icon}
                </div>
                <span className={`text-[11px] font-semibold mt-2.5 transition line-clamp-2 min-h-[32px] flex items-center justify-center ${
                  isSelected ? 'text-emerald-700 font-extrabold' : 'text-slate-700 group-hover:text-emerald-600'
                }`}>
                  {cat.name}
                </span>
                {(catSlug === 'thoi-trang-nam' || catSlug === 'thoi-trang-nu' || cat.name?.toLowerCase().includes('thời trang')) && (
                  <span className="mt-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[8px] font-black px-1.5 py-0.5 rounded-full">
                    ✨ Thử đồ AI
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
