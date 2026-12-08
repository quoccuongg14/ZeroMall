import type { Product, VariationGroup, VariationRow } from '../components/buyer/FlashSale'

export interface BodyProfile {
  heightCm: number
  weightKg: number
  gender: 'male' | 'female'
}

export interface SizePredictionResult {
  applicable: boolean
  recommendedSize: string
  alternativeSize: string | null
  groupName: string
  groupIndex: number
  availableOptions: string[]
  inStock: boolean
  chestCm: number
  waistCm: number
  hipCm: number
  bmi: number
  note: string
}

const SIZE_LETTERS_MALE = ['S', 'M', 'L', 'XL', 'XXL']
const SIZE_LETTERS_FEMALE = ['S', 'M', 'L', 'XL']

const getUserProfileKey = (userId?: string) =>
  userId ? `zm_body_profile_${userId}` : null

export function getSavedBodyProfileOrNull(userId?: string): BodyProfile | null {
  try {
    const userKey = getUserProfileKey(userId)
    if (userKey) {
      const raw = localStorage.getItem(userKey)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      const h = Number(parsed?.heightCm)
      const w = Number(parsed?.weightKg)
      if (!h || !w || isNaN(h) || isNaN(w)) return null
      return {
        heightCm: Math.min(220, Math.max(120, h)),
        weightKg: Math.min(150, Math.max(30, w)),
        gender: parsed?.gender === 'female' ? 'female' : 'male',
      }
    }

    const rawH = localStorage.getItem('zeromall_tryon_user_height')
    const rawW = localStorage.getItem('zeromall_tryon_user_weight')
    const h = Number(rawH)
    const w = Number(rawW)
    if (!rawH || !rawW || isNaN(h) || isNaN(w) || h <= 0 || w <= 0) return null
    const g = localStorage.getItem('zeromall_tryon_user_gender') === 'female' ? 'female' : 'male'
    return {
      heightCm: Math.min(220, Math.max(120, h)),
      weightKg: Math.min(150, Math.max(30, w)),
      gender: g,
    }
  } catch {
    return null
  }
}

export function hasSavedBodyProfile(userId?: string): boolean {
  return getSavedBodyProfileOrNull(userId) !== null
}

export function loadSavedBodyProfile(userId?: string): BodyProfile {
  const exact = getSavedBodyProfileOrNull(userId)
  if (exact) return exact
  try {
    const h = Number(localStorage.getItem('zeromall_tryon_user_height')) || 175
    const w = Number(localStorage.getItem('zeromall_tryon_user_weight')) || 68
    const g = localStorage.getItem('zeromall_tryon_user_gender') === 'female' ? 'female' : 'male'
    return {
      heightCm: Math.min(220, Math.max(120, h)),
      weightKg: Math.min(150, Math.max(30, w)),
      gender: g,
    }
  } catch {
    return { heightCm: 175, weightKg: 68, gender: 'male' }
  }
}

export function saveBodyProfile(profile: Partial<BodyProfile>, userId?: string): void {
  try {
    if (profile.heightCm !== undefined) {
      localStorage.setItem('zeromall_tryon_user_height', String(profile.heightCm))
    }
    if (profile.weightKg !== undefined) {
      localStorage.setItem('zeromall_tryon_user_weight', String(profile.weightKg))
    }
    if (profile.gender !== undefined) {
      localStorage.setItem('zeromall_tryon_user_gender', profile.gender)
    }

    const userKey = getUserProfileKey(userId)
    if (userKey && profile.heightCm && profile.weightKg) {
      localStorage.setItem(
        userKey,
        JSON.stringify({
          heightCm: Math.min(220, Math.max(120, Number(profile.heightCm))),
          weightKg: Math.min(150, Math.max(30, Number(profile.weightKg))),
          gender: profile.gender === 'female' ? 'female' : 'male',
        }),
      )
    }
  } catch {
    // Bỏ qua lỗi quota storage
  }
}

export function parseProductVariations(product: Product): {
  groups: VariationGroup[]
  rows: VariationRow[]
} {
  let groups: VariationGroup[] = []
  let rows: VariationRow[] = []

  try {
    const rawG: any = product.variationGroups
    groups = typeof rawG === 'string' ? JSON.parse(rawG) : Array.isArray(rawG) ? rawG : []
  } catch {
    groups = []
  }

  try {
    const rawR: any = product.variationRows
    rows = typeof rawR === 'string' ? JSON.parse(rawR) : Array.isArray(rawR) ? rawR : []
  } catch {
    rows = []
  }

  if (groups.length === 0 && Array.isArray(product.variants) && product.variants.length > 0) {
    groups = [{ name: 'Phân loại', options: product.variants }]
  }

  return { groups, rows }
}

function estimateMeasurements(heightCm: number, weightKg: number, gender: 'male' | 'female') {
  const hM = Math.max(1, heightCm / 100)
  const bmi = Number((weightKg / (hM * hM)).toFixed(1))

  if (gender === 'female') {
    return {
      bmi,
      chestCm: Number((0.48 * heightCm + 0.18 * weightKg).toFixed(1)),
      waistCm: Number((0.33 * heightCm + 0.25 * weightKg).toFixed(1)),
      hipCm: Number((0.44 * heightCm + 0.42 * weightKg).toFixed(1)),
    }
  }

  return {
    bmi,
    chestCm: Number((0.53 * heightCm + 0.1 * weightKg).toFixed(1)),
    waistCm: Number((0.38 * heightCm + 0.22 * weightKg).toFixed(1)),
    hipCm: Number((0.45 * heightCm + 0.25 * weightKg).toFixed(1)),
  }
}

function checkOptionStock(opt: string, groupIdx: number, rows: VariationRow[]): boolean {
  if (rows.length === 0) return true
  const optLower = opt.trim().toLowerCase()
  return rows.some((r) => {
    const parts = (r.name || r.key || '')
      .split(/[-,/]/)
      .map((s) => s.trim().toLowerCase())
    const matches = parts[groupIdx] === optLower || (r.name || r.key || '').toLowerCase() === optLower
    return matches && (parseInt(String(r.stock), 10) || 0) > 0
  })
}

/**
 * Dự đoán Size phù hợp nhất với chiều cao, cân nặng, giới tính và đúng danh sách Size thực tế của sản phẩm
 */
export function predictProductSize(params: {
  product: Product
  heightCm: number
  weightKg: number
  gender: 'male' | 'female'
  isOuterLayer?: boolean
}): SizePredictionResult {
  const { product, heightCm, weightKg, gender, isOuterLayer = false } = params
  const h = Math.min(220, Math.max(120, Number(heightCm) || 175))
  const w = Math.min(150, Math.max(30, Number(weightKg) || 68))

  const effectiveGender: 'male' | 'female' = (() => {
    const nl = (product.name || '').toLowerCase()
    const dl = (product.description || '').toLowerCase()
    const cl = (product.category || '').toLowerCase()
    if (/(unisex|nam nữ|nam & nữ|cả nam và nữ)/.test(`${nl} ${dl}`)) return gender
    if ((nl.includes('nữ') || cl.includes('nữ')) && !nl.includes('nam')) return 'female'
    if ((nl.includes('nam') || cl.includes('nam')) && !nl.includes('nữ')) return 'male'
    return gender
  })()

  const { bmi, chestCm, waistCm, hipCm } = estimateMeasurements(h, w, effectiveGender)
  const { groups, rows } = parseProductVariations(product)

  const nameLower = (product.name || '').toLowerCase()
  const catLower = (product.category || '').toLowerCase()
  const isClothing = /(áo|quần|đầm|váy|blazer|vest|bomber|hoodie|cardigan|sơ mi|polo|thun|jogger|short)/.test(nameLower)
    || catLower.includes('thời trang')

  let groupIdx = 0
  let targetGroup: VariationGroup | undefined = groups[0]
  let matchedSizeGroup = false
  for (let i = 0; i < groups.length; i++) {
    const gName = (groups[i]?.name || '').toLowerCase()
    if (/(size|kích|dài|vòng|mặt|cỡ)/.test(gName)) {
      groupIdx = i
      targetGroup = groups[i]
      matchedSizeGroup = true
      break
    }
  }

  const targetGroupNameLower = (targetGroup?.name || '').toLowerCase()
  const isColorOnlyGroup = !matchedSizeGroup && /(màu|color)/.test(targetGroupNameLower) && isClothing
  const availableOptions: string[] = !isColorOnlyGroup && Array.isArray(targetGroup?.options)
    ? targetGroup!.options.map(String)
    : []
  const groupName = !isColorOnlyGroup ? (targetGroup?.name || 'Kích thước') : 'Kích thước'

  // Giày dép: ước lượng theo chiều cao + giới tính và khớp size gần nhất trong kho
  if (catLower.includes('giày') || catLower.includes('dép') || /(giày|sneaker|boots|loafer|dép|sandal)/.test(nameLower)) {
    const estimatedShoe =
      effectiveGender === 'female'
        ? h < 153 ? 35 : h < 158 ? 36 : h < 164 ? 37 : h < 170 ? 38 : 39
        : h < 166 ? 39 : h < 171 ? 40 : h < 177 ? 41 : h < 183 ? 42 : 43

    const numericShoes = availableOptions
      .map((opt) => ({ opt, num: parseFloat(opt.replace(/[^0-9.]/g, '')) }))
      .filter((x) => !Number.isNaN(x.num))

    let matchedShoe = availableOptions[0] || String(estimatedShoe)
    let matchedDiff = 0
    if (numericShoes.length > 0) {
      numericShoes.sort((a, b) => Math.abs(a.num - estimatedShoe) - Math.abs(b.num - estimatedShoe))
      matchedShoe = numericShoes[0].opt
      matchedDiff = Math.abs(numericShoes[0].num - estimatedShoe)
    }

    const shoeNote =
      matchedDiff >= 2
        ? `Cỡ chân ước lượng theo ${h}cm (${effectiveGender === 'female' ? 'Nữ' : 'Nam'}) là ~size ${estimatedShoe}, mẫu này chỉ có gần nhất size ${matchedShoe}.`
        : `Cỡ chân ước lượng theo ${h}cm (${effectiveGender === 'female' ? 'Nữ' : 'Nam'}) ~size ${matchedShoe} (bạn có thể chọn lại theo chiều dài bàn chân thực tế).`

    return {
      applicable: false,
      recommendedSize: matchedShoe,
      alternativeSize: null,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: matchedShoe ? checkOptionStock(matchedShoe, groupIdx, rows) : true,
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: shoeNote,
    }
  }

  // Thắt lưng / Dây nịt
  if (/(thắt lưng|dây nịt)/.test(nameLower)) {
    let rec = waistCm < 76 ? '105cm' : waistCm < 84 ? '110cm' : waistCm < 92 ? '115cm' : '120cm'
    let alt: string | null = rec === '105cm' ? '110cm' : rec === '110cm' ? '115cm' : rec === '115cm' ? '120cm' : null
    if (availableOptions.length > 0 && !availableOptions.includes(rec)) {
      rec = availableOptions[Math.min(1, availableOptions.length - 1)]
      alt = null
    }
    return {
      applicable: true,
      recommendedSize: rec,
      alternativeSize: alt,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: checkOptionStock(rec, groupIdx, rows),
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: `Vòng eo ước tính ~${waistCm}cm phù hợp dây dài ${rec}` + (alt ? ` (chọn ${alt} nếu thích dư dây hơn)` : ''),
    }
  }

  // Đồng hồ
  if (catLower.includes('đồng hồ') || nameLower.includes('đồng hồ')) {
    let rec = availableOptions[0] || (effectiveGender === 'female' ? '28mm' : '40mm')
    let alt: string | null = null
    if (availableOptions.includes('28mm') && availableOptions.includes('32mm')) {
      rec = h >= 163 || w >= 55 ? '32mm' : '28mm'
      alt = rec === '32mm' ? '28mm' : '32mm'
    } else if (availableOptions.includes('40mm')) {
      rec = h >= 178 && w >= 72 && availableOptions.includes('42mm')
        ? '42mm'
        : h < 166 && w < 58 && availableOptions.includes('38mm')
          ? '38mm'
          : '40mm'
      alt = rec !== '40mm' ? '40mm' : null
    }
    return {
      applicable: true,
      recommendedSize: rec,
      alternativeSize: alt,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: checkOptionStock(rec, groupIdx, rows),
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: `Mặt ${rec} cân đối cổ tay cho thể trạng ${h}cm • ${w}kg.`,
    }
  }

  // Vòng tay
  if (nameLower.includes('vòng tay')) {
    let rec = effectiveGender === 'male' || w >= 68 ? '18cm' : w >= 52 ? '17cm' : '16cm'
    if (availableOptions.length > 0 && !availableOptions.includes(rec)) {
      rec = availableOptions[Math.min(1, availableOptions.length - 1)]
    }
    return {
      applicable: true,
      recommendedSize: rec,
      alternativeSize: null,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: checkOptionStock(rec, groupIdx, rows),
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: `Chu vi ${rec} vừa vặn cổ tay với thể trạng ${h}cm • ${w}kg.`,
    }
  }

  // Phụ kiện khác / Túi / Ví / Mũ / Kính / Dây chuyền
  if (!isClothing) {
    const defaultOpt = availableOptions[0] || 'Freesize'
    return {
      applicable: false,
      recommendedSize: defaultOpt,
      alternativeSize: null,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: true,
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: defaultOpt === 'Freesize'
        ? 'Phụ kiện Freesize — không cần chọn size theo chiều cao & cân nặng.'
        : 'Chọn phân loại phù hợp trước khi thêm vào giỏ.',
    }
  }

  // Bảng chỉ số Size form Việt Nam
  let baseIdx = 1
  let nearUpper = false
  let letters = SIZE_LETTERS_MALE

  if (effectiveGender === 'female') {
    letters = SIZE_LETTERS_FEMALE
    const hIdx = h < 156 ? 0 : h < 162 ? 1 : h < 168 ? 2 : 3
    const wIdx = w < 46 ? 0 : w < 53 ? 1 : w < 61 ? 2 : 3
    baseIdx = hIdx > wIdx ? Math.floor((hIdx + wIdx) / 2) : wIdx
    nearUpper =
      (wIdx >= hIdx && ((baseIdx === 0 && w >= 44) || (baseIdx === 1 && w >= 51) || (baseIdx === 2 && w >= 58))) ||
      hIdx > wIdx
  } else {
    letters = SIZE_LETTERS_MALE
    const hIdx = h < 164 ? 0 : h < 171 ? 1 : h < 177 ? 2 : h < 183 ? 3 : 4
    const wIdx = w < 56 ? 0 : w < 65 ? 1 : w < 74 ? 2 : w < 84 ? 3 : 4
    baseIdx = hIdx > wIdx ? Math.floor((hIdx + wIdx) / 2) : wIdx
    nearUpper =
      (wIdx >= hIdx &&
        ((baseIdx === 0 && w >= 54) || (baseIdx === 1 && w >= 63) || (baseIdx === 2 && w >= 71) || (baseIdx === 3 && w >= 80))) ||
      hIdx > wIdx
  }

  const normalizeSizeOpt = (s: string) => s.replace(/^size\s+/i, '').trim()

  // Quần có size số (26..34 quy đổi trực tiếp từ vòng eo thực tế)
  const numericOpts = availableOptions.filter((o) => /^\d+$/.test(normalizeSizeOpt(o)))
  if (numericOpts.length > 0 || (/(quần jean|quần tây|quần âu|quần kaki)/.test(nameLower) && availableOptions.length === 0)) {
    const opts = numericOpts.length > 0
      ? numericOpts
      : effectiveGender === 'female'
        ? ['26', '27', '28', '29', '30']
        : ['29', '30', '31', '32', '34']

    const targetPantNum =
      waistCm <= 64 ? 26
      : waistCm <= 67.5 ? 27
      : waistCm <= 71.5 ? 28
      : waistCm <= 75.5 ? 29
      : waistCm <= 79.5 ? 30
      : waistCm <= 83.5 ? 31
      : waistCm <= 87.5 ? 32
      : 34

    let bestIdx = 0
    let bestDiff = Infinity
    opts.forEach((o, i) => {
      const diff = Math.abs(Number(normalizeSizeOpt(o)) - targetPantNum)
      if (diff < bestDiff) {
        bestDiff = diff
        bestIdx = i
      }
    })

    const rec = opts[bestIdx]
    const alt = nearUpper && bestIdx + 1 < opts.length ? opts[bestIdx + 1] : bestIdx > 0 && !nearUpper ? opts[bestIdx - 1] : null
    const pantNote =
      bestDiff >= 2
        ? `Vòng eo ~${waistCm}cm (${h}cm • ${w}kg) chuẩn size ${targetPantNum} — mẫu này chỉ có từ size ${rec} (có thể cần dùng thêm thắt lưng).`
        : `Vòng eo ~${waistCm}cm (${h}cm • ${w}kg) mặc đẹp size ${rec}` +
          (alt && Number(normalizeSizeOpt(alt)) > Number(normalizeSizeOpt(rec)) ? ` • Muốn thoải mái chọn ${alt}.` : '.')

    return {
      applicable: true,
      recommendedSize: rec,
      alternativeSize: alt,
      groupName,
      groupIndex: groupIdx,
      availableOptions,
      inStock: checkOptionStock(rec, groupIdx, rows),
      chestCm,
      waistCm,
      hipCm,
      bmi,
      note: pantNote,
    }
  }

  // Áo / Áo Khoác / Đầm / Váy / Jogger dùng size chữ
  const isOuter = isOuterLayer || /(áo khoác|bomber|blazer|vest|hoodie|cardigan|jacket)/.test(nameLower)
  const effIdx = Math.min(letters.length - 1, baseIdx + (isOuter && nearUpper ? 1 : 0))
  let rec = letters[effIdx]

  if (availableOptions.length > 0) {
    const exactMatch = availableOptions.find((o) => normalizeSizeOpt(o).toUpperCase() === rec.toUpperCase())
    if (exactMatch) {
      rec = exactMatch
    } else if (rec === 'XXL') {
      const xlMatch = availableOptions.find((o) => normalizeSizeOpt(o).toUpperCase() === 'XL')
      rec = xlMatch || availableOptions[Math.min(effIdx, availableOptions.length - 1)]
    } else {
      rec = availableOptions[Math.min(effIdx, availableOptions.length - 1)]
    }
  }

  let alt: string | null = null
  if (effIdx + 1 < letters.length) {
    const nextLetter = letters[effIdx + 1]
    if ((availableOptions.length === 0 || availableOptions.includes(nextLetter)) && (isOuter || nearUpper)) {
      alt = nextLetter
    }
  }

  return {
    applicable: true,
    recommendedSize: rec,
    alternativeSize: alt,
    groupName,
    groupIndex: groupIdx,
    availableOptions,
    inStock: checkOptionStock(rec, groupIdx, rows),
    chestCm,
    waistCm,
    hipCm,
    bmi,
    note:
      `${h}cm • ${w}kg (ngực ~${chestCm}cm, eo ~${waistCm}cm) → Size ${rec}` +
      (isOuter ? ' (đã tính độ rộng mặc lớp ngoài)' : '') +
      (alt ? ` • Thích rộng chọn ${alt}.` : '.'),
  }
}
