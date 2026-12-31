import {
  DataRegion,
  FlowerProduct,
  FlowerTypeId,
  MangaloreArea,
  PickupSlot,
  RegionFilter,
  UdupiVillage,
  UnitType,
  Village,
} from '../types/florihub';

export const CHENDU_PER_ATTE = 4;

export const REGION_OPTIONS: {
  id: RegionFilter;
  label: string;
  shortLabel: string;
  badge: string;
  hubLabel: string;
}[] = [
  {
    id: 'mangalore',
    label: 'Mangalore (Dakshina Kannada)',
    shortLabel: 'Mangalore (DK)',
    badge: 'DK Belt',
    hubLabel: 'Car Street Flower Market, Mangalore',
  },
  {
    id: 'udupi',
    label: 'Udupi (Coastal Belt)',
    shortLabel: 'Udupi Belt',
    badge: 'GI No. 70',
    hubLabel: 'Shankarapura & Rathabeedi, Udupi',
  },
  {
    id: 'all',
    label: 'All Tulunadu',
    shortLabel: 'All Tulunadu',
    badge: 'DK + Udupi',
    hubLabel: 'Mangalore & Udupi Combined Hub',
  },
];

export function getRegionMeta(region: RegionFilter) {
  return REGION_OPTIONS.find((r) => r.id === region) ?? REGION_OPTIONS[0];
}

export const MANGALORE_AREAS: MangaloreArea[] = [
  'Adyar',
  'Vamanjoor',
  'Mulki',
  'Surathkal',
  'Bantwal',
  'Puttur',
  'Moodbidri',
];

export const UDUPI_VILLAGES: UdupiVillage[] = [
  'Shankarapura',
  'Shirva',
  'Innanje',
  'Katapady',
];

export const ALL_VILLAGES: Village[] = [...MANGALORE_AREAS, ...UDUPI_VILLAGES];

export function getVillagesForRegion(region: RegionFilter): Village[] {
  if (region === 'mangalore') return MANGALORE_AREAS;
  if (region === 'udupi') return UDUPI_VILLAGES;
  return ALL_VILLAGES;
}

export function getRegionForVillage(village: Village): DataRegion {
  return (UDUPI_VILLAGES as string[]).includes(village) ? 'udupi' : 'mangalore';
}

export const VILLAGE_LABELS_KN: Record<Village, string> = {
  // Mangalore (Dakshina Kannada)
  Adyar: 'ಅಡ್ಯಾರ್',
  Vamanjoor: 'ವಾಮಂಜೂರು',
  Mulki: 'ಮುಲ್ಕಿ',
  Surathkal: 'ಸುರತ್ಕಲ್',
  Bantwal: 'ಬಂಟ್ವಾಳ',
  Puttur: 'ಪುತ್ತೂರು',
  Moodbidri: 'ಮೂಡುಬಿದಿರೆ',
  // Udupi (Coastal Belt)
  Shankarapura: 'ಶಂಕರಪುರ',
  Shirva: 'ಶಿರ್ವ',
  Innanje: 'ಇನ್ನಂಜೆ',
  Katapady: 'ಕಾಟಪಾಡಿ',
};

export const PICKUP_SLOTS: PickupSlot[] = [
  '4:30 AM – 5:00 AM',
  '5:00 AM – 5:30 AM',
  '5:30 AM – 6:00 AM',
];

export const FLOWERS: Record<FlowerTypeId, FlowerProduct> = {
  mallige: {
    id: 'mallige',
    nameEn: 'Udupi Mallige',
    nameKn: 'ಉಡುಪಿ ಮಲ್ಲಿಗೆ',
    subtitleEn: 'GI No. 70 Coastal Jasmine',
    subtitleKn: 'ಜಿಐ ಸಂಖ್ಯೆ 70 ಕರಾವಳಿ ಮಲ್ಲಿಗೆ',
    giTag: 'GI No. 70',
    baseUnit: 'Atte',
    allowedUnits: ['Atte', 'Chendu', 'kg'],
    floriHubRate: 680,
    katteRate: 520,
    unitsPerCrate: 12,
    freshnessHours: 8,
    color: '#1F6E50',
  },
  jajji: {
    id: 'jajji',
    nameEn: 'Jajji (Pink Jasmine)',
    nameKn: 'ಜಾಜಿ (ಗುಲಾಬಿ ಮಲ್ಲಿಗೆ)',
    subtitleEn: 'Fragrant DK & Tulunadu Jajji',
    subtitleKn: 'ಸುವಾಸನೆಯುಕ್ತ ದ.ಕ. ಮತ್ತು ತುಳುನಾಡು ಜಾಜಿ',
    baseUnit: 'Atte',
    allowedUnits: ['Atte', 'Chendu', 'kg'],
    floriHubRate: 540,
    katteRate: 410,
    unitsPerCrate: 12,
    freshnessHours: 9,
    color: '#BE185D',
  },
  marigold: {
    id: 'marigold',
    nameEn: 'Marigold (Chendu Hoovu)',
    nameKn: 'ಚೆಂಡು ಹೂವು',
    subtitleEn: 'Temple & Stage Decor Grade',
    subtitleKn: 'ದೇವಸ್ಥಾನ ಮತ್ತು ಅಲಂಕಾರಿಕ ದರ್ಜೆ',
    baseUnit: 'kg',
    allowedUnits: ['kg'],
    floriHubRate: 65,
    katteRate: 48,
    unitsPerCrate: 18,
    freshnessHours: 18,
    color: '#D97706',
  },
  garlands: {
    id: 'garlands',
    nameEn: 'Festival Garlands',
    nameKn: 'ಹಬ್ಬದ ಹೂಮಾಲೆಗಳು',
    subtitleEn: 'Hand-tied Pooja & Mandapa Maale',
    subtitleKn: 'ಪೂಜೆ ಮತ್ತು ಮಂಟಪಕ್ಕಾಗಿ ಕೈಯಿಂದ ಕಟ್ಟಿದ ಮಾಲೆಗಳು',
    baseUnit: 'garland',
    allowedUnits: ['garland', 'kg'],
    floriHubRate: 140,
    katteRate: 105,
    unitsPerCrate: 15,
    freshnessHours: 14,
    color: '#B45309',
  },
};

export const FLOWER_LIST: FlowerProduct[] = [
  FLOWERS.mallige,
  FLOWERS.jajji,
  FLOWERS.marigold,
  FLOWERS.garlands,
];

export const UNIT_LABELS_KN: Record<UnitType, string> = {
  Chendu: 'ಚೆಂಡು',
  Atte: 'ಅಟ್ಟೆ',
  kg: 'ಕೆ.ಜಿ',
  garland: 'ಮಾಲೆ',
};

export function isJasmineFlower(flowerType: FlowerTypeId): boolean {
  return flowerType === 'mallige' || flowerType === 'jajji';
}

/**
 * Converts a grower-entered quantity and unit into the flower's canonical baseUnit.
 * Exact Coastal Karnataka convention: 4 Chendu = 1 Atte for Udupi Mallige & Jajji.
 */
export function convertToBaseUnit(
  flowerType: FlowerTypeId,
  quantity: number,
  unit: UnitType
): number {
  if (quantity <= 0 || Number.isNaN(quantity)) return 0;

  if (isJasmineFlower(flowerType)) {
    if (unit === 'Atte') return round2(quantity);
    if (unit === 'Chendu') return round2(quantity / CHENDU_PER_ATTE);
    if (unit === 'kg') return round2(quantity * 2.5);
  }

  if (flowerType === 'garlands') {
    if (unit === 'garland') return round2(quantity);
    if (unit === 'kg') return round2(quantity * 3);
  }

  return round2(quantity);
}

export function formatUnitLabel(unit: UnitType, count: number, lang: 'en' | 'kn' = 'en'): string {
  if (lang === 'kn') return UNIT_LABELS_KN[unit];
  if (unit === 'garland') return count === 1 ? 'garland' : 'garlands';
  return unit;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatQty(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getRateDifferencePercent(floriHubRate: number, katteRate: number): number {
  if (katteRate <= 0) return 0;
  return Math.round(((floriHubRate - katteRate) / katteRate) * 100);
}
