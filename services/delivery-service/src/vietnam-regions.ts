export function normalizeLocationText(val?: string | null): string {
  return (val || '')
    .toLowerCase()
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\b(tp\.?|thanh pho|thi tran)\b/g, ' ')
    .replace(/(?<!\bha\s)\btinh\b/g, ' ')
    .replace(/\b(quan|huyen|thi xa|phuong|xa)\b(?!\s*\d+)/g, ' ')
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const PROVINCE_TO_SOC_CODE: Record<string, string> = {
  // 8 SOC đã có sẵn
  'ha noi': 'HN01',
  'hai phong': 'HUB692',
  'nghe an': 'NA01',
  'da nang': 'DNG01',
  'khanh hoa': 'KH01',
  'dak lak': 'DLK01',
  'ho chi minh': 'HCM01',
  'hcm': 'HCM01',
  'tp hcm': 'HCM01',
  'sai gon': 'HCM01',
  'can tho': 'CT01',

  // 55 SOC cấp tỉnh (mỗi tỉnh 1 Tổng kho SOC -> HUB -> Shipper)
  'hoa binh': 'SOC-HB01',
  'dong nai': 'SOC-DN01',
  'ha giang': 'SOC-HG01',
  'cao bang': 'SOC-CB01',
  'bac kan': 'SOC-BK01',
  'tuyen quang': 'SOC-TQ01',
  'lao cai': 'SOC-LC01',
  'dien bien': 'SOC-DB01',
  'lai chau': 'SOC-LCH01',
  'son la': 'SOC-SL01',
  'yen bai': 'SOC-YB01',
  'thai nguyen': 'SOC-TN01',
  'lang son': 'SOC-LS01',
  'bac giang': 'SOC-BG01',
  'phu tho': 'SOC-PT01',
  'vinh phuc': 'SOC-VP01',
  'bac ninh': 'SOC-BN01',
  'hung yen': 'SOC-HY01',
  'ha nam': 'SOC-HNM01',
  'ninh binh': 'SOC-NB01',
  'quang ninh': 'SOC-QN01',
  'hai duong': 'SOC-HDG01',
  'thai binh': 'SOC-TBH01',
  'nam dinh': 'SOC-ND01',
  'thanh hoa': 'SOC-TH01',
  'ha tinh': 'SOC-HT01',
  'quang binh': 'SOC-QB01',
  'quang tri': 'SOC-QT01',
  'hue': 'SOC-HUE01',
  'thua thien hue': 'SOC-HUE01',
  'quang nam': 'SOC-QNM01',
  'quang ngai': 'SOC-QNG01',
  'binh dinh': 'SOC-BDH01',
  'phu yen': 'SOC-PY01',
  'ninh thuan': 'SOC-NT01',
  'binh thuan': 'SOC-BTH01',
  'kon tum': 'SOC-KT01',
  'gia lai': 'SOC-GL01',
  'dak nong': 'SOC-DNO01',
  'lam dong': 'SOC-LD01',
  'binh phuoc': 'SOC-BP01',
  'tay ninh': 'SOC-TNH01',
  'binh duong': 'SOC-BD01',
  'ba ria vung tau': 'SOC-BRVT01',
  'vung tau': 'SOC-BRVT01',
  'long an': 'SOC-LA01',
  'tien giang': 'SOC-TG01',
  'ben tre': 'SOC-BTR01',
  'tra vinh': 'SOC-TV01',
  'vinh long': 'SOC-VL01',
  'dong thap': 'SOC-DT01',
  'an giang': 'SOC-AG01',
  'kien giang': 'SOC-KG01',
  'hau giang': 'SOC-HGI01',
  'soc trang': 'SOC-STG01',
  'bac lieu': 'SOC-BL01',
  'ca mau': 'SOC-CM01',
};

const SORTED_PROVINCE_KEYS = Object.keys(PROVINCE_TO_SOC_CODE).sort(
  (a, b) => b.length - a.length,
);

export function resolveSocCodeForProvince(provinceOrAddress?: string | null): string {
  const norm = normalizeLocationText(provinceOrAddress);
  if (!norm) return 'HCM01';

  if (PROVINCE_TO_SOC_CODE[norm]) {
    return PROVINCE_TO_SOC_CODE[norm];
  }

  for (const key of SORTED_PROVINCE_KEYS) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(norm)) {
      return PROVINCE_TO_SOC_CODE[key];
    }
  }

  return 'HCM01';
}
