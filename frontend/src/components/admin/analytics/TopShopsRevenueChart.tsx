import React, { useMemo } from 'react'
import { formatVnd, getOrderCommAmount, getOrderItemSubtotal } from './reportMetrics'

interface TopShopsRevenueChartProps {
  validGmvOrders: any[]
  shopNameMap: Record<string, string>
  filterLabel: string
}

interface ShopRevenueRow {
  shopId: string
  shopName: string
  gmv: number
  orderCount: number
  commission: number
}

export const TopShopsRevenueChart: React.FC<TopShopsRevenueChartProps> = ({
  validGmvOrders,
  shopNameMap,
  filterLabel,
}) => {
  const topShops: ShopRevenueRow[] = useMemo(() => {
    const map = new Map<string, { gmv: number; orderCount: number; commission: number }>()

    for (const o of validGmvOrders) {
      const shopId = String(o?.shopId || o?.items?.[0]?.shopId || '').trim()
      if (!shopId) continue
      if (!map.has(shopId)) {
        map.set(shopId, { gmv: 0, orderCount: 0, commission: 0 })
      }
      const entry = map.get(shopId)!
      entry.gmv += getOrderItemSubtotal(o)
      entry.orderCount += 1
      if (o?.status === 'COMPLETED') {
        entry.commission += getOrderCommAmount(o)
      }
    }

    return Array.from(map.entries())
      .map(([shopId, stats]) => ({
        shopId,
        shopName: shopNameMap[shopId] || `Shop #${shopId.slice(0, 8)}`,
        gmv: stats.gmv,
        orderCount: stats.orderCount,
        commission: stats.commission,
      }))
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 6)
  }, [validGmvOrders, shopNameMap])

  const maxGmv = topShops.length > 0 ? Math.max(topShops[0].gmv, 1) : 1

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-3xs flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏪</span> Top Gian Hàng Dẫn Đầu GMV
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Xếp hạng doanh số &amp; hoa hồng đóng góp ({filterLabel})
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
          Top {topShops.length}
        </span>
      </div>

      {topShops.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Chưa có dữ liệu gian hàng trong kỳ lọc.
        </div>
      ) : (
        <div className="space-y-3">
          {topShops.map((shop, idx) => {
            const widthPct = Math.max(4, Math.round((shop.gmv / maxGmv) * 100))
            return (
              <div key={shop.shopId} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-800 truncate" title={shop.shopName}>
                      {shop.shopName}
                    </span>
                  </div>
                  <span className="font-black text-emerald-700 shrink-0 tabular-nums">
                    {formatVnd(shop.gmv)}
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      idx === 0 ? 'bg-emerald-600' : 'bg-emerald-500/80'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                  <span>{shop.orderCount} đơn phát sinh</span>
                  <span>Hoa hồng: +{formatVnd(shop.commission)}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
