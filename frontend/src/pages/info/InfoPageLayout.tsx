import React, { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Building2,
  Briefcase,
  FileText,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  ShoppingBag,
  Store,
  RefreshCcw,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react'

export interface InfoNavItem {
  path: string
  label: string
  icon: React.ReactNode
}

export const ABOUT_NAV_ITEMS: InfoNavItem[] = [
  { path: '/about', label: 'Giới Thiệu Về ZeroMall Việt Nam', icon: <Building2 className="w-4 h-4" /> },
  { path: '/careers', label: 'Tuyển Dụng', icon: <Briefcase className="w-4 h-4" /> },
  { path: '/terms', label: 'Điều Khoản ZeroMall', icon: <FileText className="w-4 h-4" /> },
  { path: '/privacy', label: 'Chính Sách Bảo Mật', icon: <ShieldCheck className="w-4 h-4" /> },
]

export const SUPPORT_NAV_ITEMS: InfoNavItem[] = [
  { path: '/help', label: 'Trung Tâm Trợ Giúp ZeroMall', icon: <HelpCircle className="w-4 h-4" /> },
  { path: '/blog', label: 'ZeroMall Blog', icon: <BookOpen className="w-4 h-4" /> },
  { path: '/guide/buying', label: 'Hướng Dẫn Mua Hàng & Đặt Hàng', icon: <ShoppingBag className="w-4 h-4" /> },
  { path: '/guide/selling', label: 'Hướng Dẫn Bán Hàng Cho Shop', icon: <Store className="w-4 h-4" /> },
  { path: '/policy/payment-return', label: 'Thanh Toán & Trả Hàng', icon: <RefreshCcw className="w-4 h-4" /> },
]

interface InfoPageLayoutProps {
  group: 'about' | 'support'
  title: string
  subtitle: string
  updatedAt?: string
  children: React.ReactNode
}

export const InfoPageLayout: React.FC<InfoPageLayoutProps> = ({
  group,
  title,
  subtitle,
  updatedAt,
  children,
}) => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.title = `${title} | ZeroMall`
  }, [pathname, title])

  const groupLabel = group === 'about' ? 'Về ZeroMall' : 'Chăm Sóc Khách Hàng'

  const renderNavSection = (heading: string, items: InfoNavItem[]) => (
    <div className="space-y-1">
      <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
        {heading}
      </p>
      {items.map((item) => {
        const active = pathname === item.path
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
              active
                ? 'bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className={active ? 'text-emerald-600' : 'text-slate-400'}>{item.icon}</span>
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </div>
  )

  return (
    <div className="min-h-[70vh] bg-slate-50/70 text-slate-800 text-left">
      {/* Top Breadcrumb & Hero Strip */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
            <Link to="/" className="hover:text-emerald-600 transition font-medium">
              Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-500">{groupLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-900 font-semibold truncate">{title}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                {groupLabel}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {updatedAt && (
                <span className="text-xs text-slate-400">Cập nhật: {updatedAt}</span>
              )}
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Về trang mua sắm
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-4 space-y-6 lg:sticky lg:top-24 shadow-2xs">
            {renderNavSection('Về ZeroMall', ABOUT_NAV_ITEMS)}
            <div className="border-t border-slate-100 pt-5">
              {renderNavSection('Chăm Sóc Khách Hàng', SUPPORT_NAV_ITEMS)}
            </div>
          </aside>

          {/* Page Body */}
          <main className="lg:col-span-9 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
