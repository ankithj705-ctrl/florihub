export type PageId =
  | 'home'
  | 'grower'
  | 'buyer'
  | 'dispatch'
  | 'settlements';

export type DemoRole =
  | 'overview'
  | 'grower'
  | 'buyer'
  | 'seller'
  | 'association'
  | 'export';

/** Concrete geographical region stored on Supabase rows */
export type DataRegion = 'mangalore' | 'udupi';

/** Global region filter including combined Tulunadu view */
export type RegionFilter = 'mangalore' | 'udupi' | 'all';

export type FlowerTypeId = 'mallige' | 'jajji' | 'marigold' | 'garlands';

export type UnitType = 'Chendu' | 'Atte' | 'kg' | 'garland';

export type MangaloreArea =
  | 'Adyar'
  | 'Vamanjoor'
  | 'Mulki'
  | 'Surathkal'
  | 'Bantwal'
  | 'Puttur'
  | 'Moodbidri';

export type UdupiVillage =
  | 'Shankarapura'
  | 'Shirva'
  | 'Innanje'
  | 'Katapady';

export type Village = MangaloreArea | UdupiVillage;

export type PickupSlot =
  | '4:30 AM – 5:00 AM'
  | '5:00 AM – 5:30 AM'
  | '5:30 AM – 6:00 AM';

export type Language = 'en' | 'kn';

export interface FlowerProduct {
  id: FlowerTypeId;
  nameEn: string;
  nameKn: string;
  subtitleEn: string;
  subtitleKn: string;
  giTag?: string;
  /** Primary display & pricing unit */
  baseUnit: UnitType;
  /** Allowed units for grower pledge form */
  allowedUnits: UnitType[];
  /** Default fallback rate if market_rates table has no row yet */
  floriHubRate: number;
  katteRate: number;
  /** Units contained in 1 ventilated crate */
  unitsPerCrate: number;
  freshnessHours: number;
  color: string;
}

export interface RegionRate {
  floriHubRate: number;
  katteRate: number;
  rateDate?: string;
  unit?: UnitType;
}

export interface MarketRateRecord {
  id: string;
  region: DataRegion;
  rateDate: string;
  flowerType: FlowerTypeId;
  katteRate: number;
  floriHubRate: number;
  unit: UnitType;
  createdAt: string;
}

export interface HarvestPledge {
  id: string;
  region: DataRegion;
  batchCode: string;
  growerName: string;
  phone: string;
  village: Village;
  flowerType: FlowerTypeId;
  quantity: number;
  unit: UnitType;
  baseQuantity: number;
  estimatedValue: number;
  pickupSlot: PickupSlot;
  loggedByVolunteer: boolean;
  volunteerName?: string;
  orderId?: string | null;
  createdAt: string;
  status: 'Pledged' | 'Pooled' | 'Dispatched' | 'Delivered';
}

export interface BuybackPreOrder {
  id: string;
  region: DataRegion;
  buyerName: string;
  buyerCategory: string;
  location: string;
  flowerType: FlowerTypeId;
  quantity: number;
  qtyPledged: number;
  unit: UnitType;
  fixedRate: number;
  totalValue: number;
  depositAmount: number;
  depositStatus: string;
  deliveryDate: string;
  deliverySlot: string;
  status: string;
  createdAt: string;
}

export interface StallArrival {
  id: string;
  region: DataRegion;
  stallName: string;
  ownerName: string;
  marketLane: string;
  flowerType: FlowerTypeId;
  originVillages: Village[];
  quantity: number;
  unit: UnitType;
  chenduCount?: number;
  crateCount: number;
  driverName: string;
  autoNumber: string;
  arrivalSlot: string;
  status: 'Confirmed' | 'En Route' | 'Received & Verified';
  verifiedAt?: string;
}

export interface AutoDispatch {
  id: string;
  region: DataRegion;
  driverName: string;
  autoNumber: string;
  phone: string;
  village: string;
  villageCluster: Village[];
  pickupSlot: string;
  crateCount: number;
  destination: string;
  status: 'Scheduled' | 'En Route' | 'Delivered';
  lastAlertSentAt?: string;
  alertCount: number;
  createdAt?: string;
}

export interface SurplusRescueLog {
  id: string;
  region: DataRegion;
  flowerType: FlowerTypeId;
  quantity: number;
  unit: UnitType;
  route: 'Essential-Oil Extraction' | 'Organic Composting';
  partnerFacility: string;
  rescuedAt: string;
  estimatedLossPreventedInr: number;
  note: string;
}

export interface SettlementRecord {
  id: string;
  region: DataRegion;
  weekLabel: string;
  growerName: string;
  village: Village;
  flowerType: FlowerTypeId;
  totalBaseQuantity: number;
  unit: UnitType;
  grossAmount: number;
  commissionFee: 0;
  netPayout: number;
  paymentMode: 'Direct UPI' | 'SHG Bank Transfer' | 'Cooperative Cash Slip';
  status: 'Pending' | 'Settled';
  settledDate?: string;
}

export interface PriceHistoryPoint {
  date: string;
  day: string;
  katte: number;
  florihub: number;
}

export interface FloriHubState {
  selectedRegion: RegionFilter;
  preferredLanguage: Language;
  marketRates: MarketRateRecord[];
  ratesByRegion: Record<DataRegion, Record<FlowerTypeId, RegionRate>>;
  pledges: HarvestPledge[];
  preOrders: BuybackPreOrder[];
  stallArrivals: StallArrival[];
  dispatches: AutoDispatch[];
  rescues: SurplusRescueLog[];
  settlements: SettlementRecord[];
  priceHistoryByRegion: Record<DataRegion, Record<FlowerTypeId, PriceHistoryPoint[]>>;
  lastUpdatedAt: string;
  /** Detected raw flower_type style from DB so inserts match existing conventions */
  dbFlowerFormat: Record<FlowerTypeId, string>;
}
