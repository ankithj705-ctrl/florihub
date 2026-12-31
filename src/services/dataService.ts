import {
  AutoDispatch,
  BuybackPreOrder,
  DataRegion,
  FloriHubState,
  FlowerTypeId,
  HarvestPledge,
  Language,
  MarketRateRecord,
  PickupSlot,
  PriceHistoryPoint,
  RegionFilter,
  RegionRate,
  SettlementRecord,
  StallArrival,
  SurplusRescueLog,
  UnitType,
  Village,
} from '../types/florihub';
import {
  ALL_VILLAGES,
  CHENDU_PER_ATTE,
  FLOWERS,
  FLOWER_LIST,
  convertToBaseUnit,
  formatINR,
  formatQty,
  getRegionForVillage,
  getRegionMeta,
  isJasmineFlower,
  round2,
} from '../data/catalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * Supabase-powered data/service layer for FloriHub.
 *
 * Syncs live across all 5 region-aware tables (with Realtime postgres_changes):
 *   - market_rates
 *   - buyback_orders
 *   - harvest_pledges
 *   - auto_dispatches
 *   - surplus_routes
 *
 * Only lightweight UI preferences (selectedRegion, preferredLanguage) are
 * stored in localStorage. Database records are ALWAYS read/written via Supabase
 * when env vars are configured.
 */

const UI_PREFS_KEY = 'florihub_ui_prefs_v1';

interface DbMarketRateRow {
  id: string;
  region: string;
  rate_date: string;
  flower_type: string;
  katte_rate: number | string;
  florihub_fixed_rate: number | string;
  unit: string;
  created_at: string;
}

interface DbBuybackOrderRow {
  id: string;
  region: string;
  buyer_name: string;
  buyer_type: string | null;
  flower_type: string;
  unit: string;
  qty_required: number | string;
  qty_pledged: number | string | null;
  price_per_unit: number | string;
  deposit_locked: boolean | null;
  delivery_date: string | null;
  status: string | null;
  created_at: string;
}

interface DbHarvestPledgeRow {
  id: string;
  region: string;
  grower_name: string;
  village: string;
  flower_type: string;
  unit: string;
  quantity: number | string;
  slot_time: string;
  logged_by_volunteer: boolean | null;
  order_id: string | null;
  created_at: string;
}

interface DbAutoDispatchRow {
  id: string;
  region: string;
  driver_name: string;
  phone: string | null;
  village: string;
  slot_time: string;
  crate_count: number | string | null;
  status: string | null;
  created_at: string;
}

interface DbSurplusRouteRow {
  id: string;
  region: string;
  flower_type: string;
  surplus_qty: number | string;
  unit: string;
  destination: string;
  routed_at: string;
}

export interface NewPledgeInput {
  growerName: string;
  phone?: string;
  village: Village;
  flowerType: FlowerTypeId;
  quantity: number;
  unit: UnitType;
  pickupSlot: PickupSlot;
  loggedByVolunteer: boolean;
  volunteerName?: string;
  orderId?: string | null;
}

export interface NewPreOrderInput {
  region: DataRegion;
  buyerName: string;
  buyerCategory: string;
  location: string;
  flowerType: FlowerTypeId;
  quantity: number;
  deliveryDate: string;
  deliverySlot: string;
}

export interface NewDispatchInput {
  region: DataRegion;
  driverName: string;
  phone: string;
  village: Village;
  slotTime: PickupSlot;
  crateCount: number;
  status: AutoDispatch['status'];
}

export interface MicroLotPool {
  flowerType: FlowerTypeId;
  totalBaseQuantity: number;
  chenduEquivalent?: number;
  unit: UnitType;
  pledgeCount: number;
  villages: Village[];
  crateCount: number;
  estimatedValue: number;
  preOrderedQty: number;
  fulfillmentPct: number;
  surplusQty: number;
  rescuedQty: number;
  netSurplusQty: number;
}

const DEFAULT_FLOWER_LABELS: Record<FlowerTypeId, string> = {
  mallige: 'Udupi Mallige',
  jajji: 'Jajji (Pink Jasmine)',
  marigold: 'Marigold (Chendu Hoovu)',
  garlands: 'Festival Garlands',
};

// ---------------- UI Preferences (NOT DB records) ----------------

export function loadUiPrefs(): { selectedRegion: RegionFilter; preferredLanguage: Language } {
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return { selectedRegion: 'mangalore', preferredLanguage: 'en' };
    const parsed = JSON.parse(raw) as Partial<{
      selectedRegion: RegionFilter;
      preferredLanguage: Language;
    }>;
    const region: RegionFilter =
      parsed.selectedRegion === 'mangalore' ||
      parsed.selectedRegion === 'udupi' ||
      parsed.selectedRegion === 'all'
        ? parsed.selectedRegion
        : 'mangalore';
    const lang: Language = parsed.preferredLanguage === 'kn' ? 'kn' : 'en';
    return { selectedRegion: region, preferredLanguage: lang };
  } catch {
    return { selectedRegion: 'mangalore', preferredLanguage: 'en' };
  }
}

export function saveUiPrefs(prefs: {
  selectedRegion: RegionFilter;
  preferredLanguage: Language;
}): void {
  try {
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export function createEmptyState(
  selectedRegion: RegionFilter,
  preferredLanguage: Language
): FloriHubState {
  const defaultRates = (reg: DataRegion): Record<FlowerTypeId, RegionRate> => ({
    mallige: {
      floriHubRate: reg === 'mangalore' ? 700 : 680,
      katteRate: reg === 'mangalore' ? 535 : 520,
    },
    jajji: {
      floriHubRate: reg === 'mangalore' ? 560 : 530,
      katteRate: reg === 'mangalore' ? 425 : 400,
    },
    marigold: {
      floriHubRate: reg === 'mangalore' ? 68 : 64,
      katteRate: reg === 'mangalore' ? 50 : 47,
    },
    garlands: {
      floriHubRate: reg === 'mangalore' ? 145 : 138,
      katteRate: reg === 'mangalore' ? 108 : 102,
    },
  });

  return {
    selectedRegion,
    preferredLanguage,
    marketRates: [],
    ratesByRegion: {
      mangalore: defaultRates('mangalore'),
      udupi: defaultRates('udupi'),
    },
    pledges: [],
    preOrders: [],
    stallArrivals: [],
    dispatches: [],
    rescues: [],
    settlements: [],
    priceHistoryByRegion: {
      mangalore: { mallige: [], jajji: [], marigold: [], garlands: [] },
      udupi: { mallige: [], jajji: [], marigold: [], garlands: [] },
    },
    lastUpdatedAt: new Date().toISOString(),
    dbFlowerFormat: { ...DEFAULT_FLOWER_LABELS },
  };
}

// ---------------- Normalizers ----------------

function toNumber(v: number | string | null | undefined, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function normalizeRegion(raw: string | null | undefined): DataRegion {
  return String(raw || '').toLowerCase().includes('udupi') ? 'udupi' : 'mangalore';
}

export function normalizeFlowerType(raw: string | null | undefined): FlowerTypeId {
  const s = String(raw || '').toLowerCase();
  if (s.includes('jajji') || s.includes('pink')) return 'jajji';
  if (s.includes('marigold') || s.includes('chendu hoovu') || s.includes('sevanthige'))
    return 'marigold';
  if (s.includes('garland') || s.includes('maale') || s.includes('haar')) return 'garlands';
  return 'mallige';
}

export function normalizeUnit(raw: string | null | undefined, flowerType: FlowerTypeId): UnitType {
  const s = String(raw || '').toLowerCase();
  if (s.includes('chendu')) return 'Chendu';
  if (s.includes('atte')) return 'Atte';
  if (s.includes('kg')) return 'kg';
  if (s.includes('garland') || s.includes('piece') || s.includes('maale')) return 'garland';
  return FLOWERS[flowerType].baseUnit;
}

function normalizeDispatchStatus(raw: string | null | undefined): AutoDispatch['status'] {
  const s = String(raw || '').toLowerCase();
  if (s.includes('deliver') || s.includes('complete')) return 'Delivered';
  if (s.includes('route') || s.includes('dispatch') || s.includes('transit')) return 'En Route';
  return 'Scheduled';
}

function normalizeVillage(raw: string | null | undefined, region: DataRegion): Village {
  const s = String(raw || '').trim();
  const match = ALL_VILLAGES.find((v) => v.toLowerCase() === s.toLowerCase());
  if (match) return match;
  return region === 'udupi' ? 'Shankarapura' : 'Adyar';
}

/**
 * Converts a quantity from `fromUnit` into `targetUnit`.
 * Exact Coastal Karnataka rule: 4 Chendu = 1 Atte for jasmine (Mallige & Jajji).
 */
export function convertQuantityBetweenUnits(
  flowerType: FlowerTypeId,
  quantity: number,
  fromUnit: UnitType,
  targetUnit: UnitType
): number {
  if (quantity <= 0 || Number.isNaN(quantity)) return 0;
  if (fromUnit === targetUnit) return round2(quantity);

  // Convert via canonical base unit first
  const baseQty = convertToBaseUnit(flowerType, quantity, fromUnit);

  if (isJasmineFlower(flowerType)) {
    if (targetUnit === 'Atte') return round2(baseQty);
    if (targetUnit === 'Chendu') return round2(baseQty * CHENDU_PER_ATTE);
    if (targetUnit === 'kg') return round2(baseQty / 2.5);
  }

  if (flowerType === 'garlands') {
    if (targetUnit === 'garland') return round2(baseQty);
    if (targetUnit === 'kg') return round2(baseQty / 3);
  }

  return round2(baseQty);
}

function formatDateShort(isoDate: string): { date: string; day: string } {
  const d = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(d.getTime())) return { date: isoDate, day: '' };
  return {
    date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
  };
}

function makeBatchCode(region: DataRegion, flowerType: FlowerTypeId, slot: string): string {
  const reg = region === 'mangalore' ? 'DK' : 'UD';
  const prefix =
    flowerType === 'mallige'
      ? 'MLG'
      : flowerType === 'jajji'
        ? 'JAJ'
        : flowerType === 'marigold'
          ? 'MRG'
          : 'GRL';
  const suffix = slot.includes('4:30') ? 'A' : slot.includes('5:00') ? 'B' : 'C';
  return `FH-${reg}-${prefix}-${suffix}`;
}

function deriveStallArrivals(
  pledges: HarvestPledge[],
  dispatches: AutoDispatch[]
): StallArrival[] {
  return pledges.map((plg) => {
    const fl = FLOWERS[plg.flowerType];
    const matched =
      dispatches.find((d) => d.region === plg.region && d.villageCluster.includes(plg.village)) ??
      dispatches.find((d) => d.region === plg.region);
    const crateCount = Math.max(1, Math.ceil(plg.baseQuantity / fl.unitsPerCrate));

    return {
      id: `arr-${plg.id}`,
      region: plg.region,
      stallName:
        plg.region === 'mangalore'
          ? `Car Street Stall Drop • ${plg.village}`
          : `Rathabeedi Stall Drop • ${plg.village}`,
      ownerName: plg.growerName,
      marketLane:
        plg.region === 'mangalore'
          ? 'Car Street Flower Market, Mangalore'
          : 'Rathabeedi Flower Market, Udupi',
      flowerType: plg.flowerType,
      originVillages: [plg.village],
      quantity: plg.baseQuantity,
      unit: fl.baseUnit,
      chenduCount: isJasmineFlower(plg.flowerType)
        ? Math.round(plg.baseQuantity * CHENDU_PER_ATTE)
        : undefined,
      crateCount,
      driverName:
        matched?.driverName ||
        (plg.region === 'mangalore' ? 'Unassigned (DK Cluster)' : 'Unassigned (Udupi Cluster)'),
      autoNumber: matched?.autoNumber || 'Auto Pool',
      arrivalSlot: plg.pickupSlot.includes('4:30')
        ? '5:45 AM'
        : plg.pickupSlot.includes('5:00')
          ? '6:00 AM'
          : '6:15 AM',
      status:
        matched?.status === 'Delivered'
          ? 'Received & Verified'
          : matched?.status === 'En Route'
            ? 'En Route'
            : 'Confirmed',
    };
  });
}

function deriveSettlements(pledges: HarvestPledge[]): SettlementRecord[] {
  const map = new Map<string, SettlementRecord>();

  for (const p of pledges) {
    const fl = FLOWERS[p.flowerType];
    const key = `${p.region}|${p.growerName.toLowerCase()}|${p.village}|${p.flowerType}`;
    const existing = map.get(key);
    if (existing) {
      const nextQty = round2(existing.totalBaseQuantity + p.baseQuantity);
      const nextGross = existing.grossAmount + p.estimatedValue;
      existing.totalBaseQuantity = nextQty;
      existing.grossAmount = nextGross;
      existing.netPayout = nextGross;
    } else {
      map.set(key, {
        id: `set-${p.id}`,
        region: p.region,
        weekLabel: 'Live Supabase Ledger',
        growerName: p.growerName,
        village: p.village,
        flowerType: p.flowerType,
        totalBaseQuantity: p.baseQuantity,
        unit: fl.baseUnit,
        grossAmount: p.estimatedValue,
        commissionFee: 0,
        netPayout: p.estimatedValue,
        paymentMode: 'Direct UPI',
        status: 'Pending',
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.netPayout - a.netPayout);
}

// ---------------- Fetch All 5 Tables from Supabase ----------------

export async function fetchFloriHubState(
  selectedRegion: RegionFilter,
  preferredLanguage: Language
): Promise<FloriHubState> {
  if (!supabase || !isSupabaseConfigured) {
    return createEmptyState(selectedRegion, preferredLanguage);
  }

  // Always fetch all 5 tables cleanly so switching regions is instant & Realtime stays in sync.
  const [ratesRes, ordersRes, pledgesRes, dispatchesRes, rescuesRes] = await Promise.all([
    supabase.from('market_rates').select('*').order('rate_date', { ascending: true }),
    supabase.from('buyback_orders').select('*').order('created_at', { ascending: false }),
    supabase.from('harvest_pledges').select('*').order('created_at', { ascending: false }),
    supabase.from('auto_dispatches').select('*').order('created_at', { ascending: false }),
    supabase.from('surplus_routes').select('*').order('routed_at', { ascending: false }),
  ]);

  const firstErr =
    ratesRes.error ||
    ordersRes.error ||
    pledgesRes.error ||
    dispatchesRes.error ||
    rescuesRes.error;
  if (firstErr) {
    throw new Error(firstErr.message);
  }

  const base = createEmptyState(selectedRegion, preferredLanguage);
  const dbFlowerFormat: Record<FlowerTypeId, string> = { ...DEFAULT_FLOWER_LABELS };

  // 1. market_rates
  const marketRates: MarketRateRecord[] = ((ratesRes.data ?? []) as DbMarketRateRow[]).map((r) => {
    const flowerType = normalizeFlowerType(r.flower_type);
    const region = normalizeRegion(r.region);
    if (r.flower_type?.trim()) dbFlowerFormat[flowerType] = r.flower_type.trim();
    return {
      id: r.id,
      region,
      rateDate: r.rate_date,
      flowerType,
      katteRate: toNumber(r.katte_rate),
      floriHubRate: toNumber(r.florihub_fixed_rate),
      unit: normalizeUnit(r.unit, flowerType),
      createdAt: r.created_at,
    };
  });

  // Populate latest rates & 7-day history per region & flower
  const regions: DataRegion[] = ['mangalore', 'udupi'];
  const flowerIds: FlowerTypeId[] = ['mallige', 'jajji', 'marigold', 'garlands'];

  for (const reg of regions) {
    for (const flId of flowerIds) {
      const series = marketRates
        .filter((m) => m.region === reg && m.flowerType === flId)
        .sort((a, b) => a.rateDate.localeCompare(b.rateDate));

      if (series.length > 0) {
        const latest = series[series.length - 1];
        base.ratesByRegion[reg][flId] = {
          floriHubRate: latest.floriHubRate,
          katteRate: latest.katteRate,
          rateDate: latest.rateDate,
          unit: latest.unit,
        };
        base.priceHistoryByRegion[reg][flId] = series.slice(-7).map((pt) => {
          const fmt = formatDateShort(pt.rateDate);
          return {
            date: fmt.date,
            day: fmt.day,
            katte: pt.katteRate,
            florihub: pt.floriHubRate,
          };
        });
      }
    }
  }

  // 2. buyback_orders
  const preOrders: BuybackPreOrder[] = ((ordersRes.data ?? []) as DbBuybackOrderRow[]).map((o) => {
    const region = normalizeRegion(o.region);
    const flowerType = normalizeFlowerType(o.flower_type);
    if (o.flower_type?.trim()) dbFlowerFormat[flowerType] = o.flower_type.trim();
    const unit = normalizeUnit(o.unit, flowerType);
    const qtyRequired = toNumber(o.qty_required);
    const qtyPledged = toNumber(o.qty_pledged, 0);
    const pricePerUnit = toNumber(o.price_per_unit, base.ratesByRegion[region][flowerType].floriHubRate);
    const totalValue = Math.round(qtyRequired * pricePerUnit);
    const depositLocked = o.deposit_locked !== false;

    const status =
      o.status?.trim() ||
      (qtyPledged >= qtyRequired && qtyRequired > 0
        ? 'Fully Matched'
        : qtyPledged > 0
          ? 'Partially Matched'
          : 'Confirmed');

    return {
      id: o.id,
      region,
      buyerName: o.buyer_name,
      buyerCategory: o.buyer_type?.trim() || 'Bulk Buyer',
      location: region === 'mangalore' ? 'Mangalore, DK' : 'Udupi',
      flowerType,
      quantity: qtyRequired,
      qtyPledged,
      unit,
      fixedRate: pricePerUnit,
      totalValue,
      depositAmount: depositLocked ? Math.round(totalValue * 0.2) : 0,
      depositStatus: depositLocked ? '20% Locked (Demo)' : 'Pending',
      deliveryDate: o.delivery_date || new Date().toISOString().slice(0, 10),
      deliverySlot: '6:15 AM',
      status,
      createdAt: o.created_at,
    };
  });

  // 3. harvest_pledges
  const pledges: HarvestPledge[] = ((pledgesRes.data ?? []) as DbHarvestPledgeRow[]).map((p) => {
    const region = normalizeRegion(p.region);
    const flowerType = normalizeFlowerType(p.flower_type);
    const unit = normalizeUnit(p.unit, flowerType);
    const quantity = toNumber(p.quantity);
    const baseQuantity = convertToBaseUnit(flowerType, quantity, unit);
    const activeRate = base.ratesByRegion[region][flowerType].floriHubRate;
    const village = normalizeVillage(p.village, region);
    const slot = (p.slot_time?.trim() || '5:00 AM – 5:30 AM') as PickupSlot;

    return {
      id: p.id,
      region,
      batchCode: makeBatchCode(region, flowerType, slot),
      growerName: p.grower_name,
      phone: '',
      village,
      flowerType,
      quantity,
      unit,
      baseQuantity,
      estimatedValue: Math.round(baseQuantity * activeRate),
      pickupSlot: slot,
      loggedByVolunteer: Boolean(p.logged_by_volunteer),
      volunteerName: p.logged_by_volunteer ? 'SHG / Volunteer' : undefined,
      orderId: p.order_id,
      createdAt: p.created_at,
      status: 'Pooled',
    };
  });

  // 4. auto_dispatches
  const dispatches: AutoDispatch[] = ((dispatchesRes.data ?? []) as DbAutoDispatchRow[]).map(
    (d) => {
      const region = normalizeRegion(d.region);
      const village = normalizeVillage(d.village, region);
      return {
        id: d.id,
        region,
        driverName: d.driver_name,
        autoNumber: region === 'mangalore' ? 'KA-19 AUTO' : 'KA-20 AUTO',
        phone: d.phone?.trim() || '—',
        village: d.village,
        villageCluster: [village],
        pickupSlot: d.slot_time || '5:00 AM – 5:30 AM',
        crateCount: Math.max(0, Math.round(toNumber(d.crate_count, 0))),
        destination:
          region === 'mangalore'
            ? 'Car Street Flower Market, Mangalore'
            : 'Rathabeedi Market, Udupi',
        status: normalizeDispatchStatus(d.status),
        alertCount: 0,
        createdAt: d.created_at,
      };
    }
  );

  // 5. surplus_routes
  const rescues: SurplusRescueLog[] = ((rescuesRes.data ?? []) as DbSurplusRouteRow[]).map((r) => {
    const region = normalizeRegion(r.region);
    const flowerType = normalizeFlowerType(r.flower_type);
    const unit = normalizeUnit(r.unit, flowerType);
    const qty = toNumber(r.surplus_qty);
    const dest = String(r.destination || '');
    const isOil = dest.toLowerCase().includes('oil') || dest.toLowerCase().includes('extract');
    const rate = base.ratesByRegion[region][flowerType].floriHubRate;

    return {
      id: r.id,
      region,
      flowerType,
      quantity: qty,
      unit,
      route: isOil ? 'Essential-Oil Extraction' : 'Organic Composting',
      partnerFacility: dest || (isOil ? 'Essential-Oil Extraction Unit' : 'Composting Unit'),
      rescuedAt: r.routed_at,
      estimatedLossPreventedInr: Math.round(qty * rate * (isOil ? 0.85 : 0.45)),
      note: isOil
        ? 'Excess fresh blooms routed to extraction.'
        : 'Surplus stock diverted to organic composting.',
    };
  });

  return {
    ...base,
    marketRates,
    pledges,
    preOrders,
    dispatches,
    rescues,
    stallArrivals: deriveStallArrivals(pledges, dispatches),
    settlements: deriveSettlements(pledges),
    dbFlowerFormat,
    lastUpdatedAt: new Date().toISOString(),
  };
}

// ---------------- Realtime Subscription across all 5 tables ----------------

export function subscribeToAllTables(
  onTableChange: (table: string, eventType: string) => void
): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};

  const tables = [
    'market_rates',
    'buyback_orders',
    'harvest_pledges',
    'auto_dispatches',
    'surplus_routes',
  ];

  let channel = supabase.channel('florihub-live-sync');
  for (const tbl of tables) {
    channel = channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: tbl },
      (payload) => {
        onTableChange(tbl, payload.eventType);
      }
    );
  }

  channel.subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}

// ---------------- Order Recalculation (4 Chendu = 1 Atte) ----------------

/**
 * Recalculates buyback_orders.qty_pledged in Supabase from ALL linked harvest_pledges,
 * converting units cleanly (including exact 4 Chendu = 1 Atte when order unit is Atte).
 */
export async function recalculateOrderQtyPledged(orderId: string): Promise<void> {
  if (!supabase || !orderId) return;

  const { data: orderRow, error: orderErr } = await supabase
    .from('buyback_orders')
    .select('id, flower_type, unit, qty_required')
    .eq('id', orderId)
    .maybeSingle();

  if (orderErr) throw new Error(`Order lookup failed: ${orderErr.message}`);
  if (!orderRow) return;

  const orderFlower = normalizeFlowerType(orderRow.flower_type);
  const orderUnit = normalizeUnit(orderRow.unit, orderFlower);
  const qtyRequired = toNumber(orderRow.qty_required);

  const { data: linkedPledges, error: pledgeErr } = await supabase
    .from('harvest_pledges')
    .select('quantity, unit, flower_type')
    .eq('order_id', orderId);

  if (pledgeErr) throw new Error(`Linked pledges lookup failed: ${pledgeErr.message}`);

  const totalPledged = round2(
    ((linkedPledges ?? []) as { quantity: number | string; unit: string; flower_type: string }[]).reduce(
      (sum, p) => {
        const pFlower = normalizeFlowerType(p.flower_type);
        const pUnit = normalizeUnit(p.unit, pFlower);
        const pQty = toNumber(p.quantity);
        return sum + convertQuantityBetweenUnits(pFlower, pQty, pUnit, orderUnit);
      },
      0
    )
  );

  const nextStatus =
    qtyRequired > 0 && totalPledged >= qtyRequired
      ? 'Fully Matched'
      : totalPledged > 0
        ? 'Partially Matched'
        : 'Confirmed';

  const { error: updateErr } = await supabase
    .from('buyback_orders')
    .update({ qty_pledged: totalPledged, status: nextStatus })
    .eq('id', orderId);

  if (updateErr) throw new Error(`Failed to update order fulfillment: ${updateErr.message}`);
}

// ---------------- CRUD Mutations ----------------

export async function createHarvestPledge(
  state: FloriHubState,
  input: NewPledgeInput
): Promise<DbHarvestPledgeRow> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const region = getRegionForVillage(input.village);
  const flowerLabel = state.dbFlowerFormat[input.flowerType] || FLOWERS[input.flowerType].nameEn;

  const { data, error } = await supabase
    .from('harvest_pledges')
    .insert({
      region,
      grower_name: input.growerName.trim(),
      village: input.village,
      flower_type: flowerLabel,
      unit: input.unit,
      quantity: input.quantity,
      slot_time: input.pickupSlot,
      logged_by_volunteer: input.loggedByVolunteer,
      order_id: input.orderId || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (input.orderId) {
    await recalculateOrderQtyPledged(input.orderId);
  }

  return data as DbHarvestPledgeRow;
}

export async function deleteHarvestPledge(
  pledgeId: string,
  linkedOrderId?: string | null
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('harvest_pledges').delete().eq('id', pledgeId);
  if (error) throw new Error(error.message);

  if (linkedOrderId) {
    await recalculateOrderQtyPledged(linkedOrderId);
  }
}

export async function createBuybackOrder(
  state: FloriHubState,
  input: NewPreOrderInput
): Promise<DbBuybackOrderRow> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const flower = FLOWERS[input.flowerType];
  const flowerLabel = state.dbFlowerFormat[input.flowerType] || flower.nameEn;
  const rate = getEffectiveRate(state, input.region, input.flowerType);

  const { data, error } = await supabase
    .from('buyback_orders')
    .insert({
      region: input.region,
      buyer_name: input.buyerName.trim(),
      buyer_type: input.buyerCategory,
      flower_type: flowerLabel,
      unit: flower.baseUnit,
      qty_required: round2(input.quantity),
      qty_pledged: 0,
      price_per_unit: rate.floriHubRate,
      deposit_locked: true,
      delivery_date: input.deliveryDate,
      status: 'Confirmed',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as DbBuybackOrderRow;
}

export async function deleteBuybackOrder(orderId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Unlink any child pledges safely before removing the order
  await supabase.from('harvest_pledges').update({ order_id: null }).eq('order_id', orderId);

  const { error } = await supabase.from('buyback_orders').delete().eq('id', orderId);
  if (error) throw new Error(error.message);
}

export async function createAutoDispatch(input: NewDispatchInput): Promise<DbAutoDispatchRow> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('auto_dispatches')
    .insert({
      region: input.region,
      driver_name: input.driverName.trim(),
      phone: input.phone.trim(),
      village: input.village,
      slot_time: input.slotTime,
      crate_count: Math.max(0, Math.round(input.crateCount)),
      status: input.status,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as DbAutoDispatchRow;
}

export async function updateAutoDispatchStatus(
  dispatchId: string,
  nextStatus: AutoDispatch['status']
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('auto_dispatches')
    .update({ status: nextStatus })
    .eq('id', dispatchId);

  if (error) throw new Error(error.message);
}

export async function deleteAutoDispatch(dispatchId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('auto_dispatches').delete().eq('id', dispatchId);
  if (error) throw new Error(error.message);
}

export async function createSurplusRoute(
  state: FloriHubState,
  region: DataRegion,
  flowerType: FlowerTypeId,
  quantity: number,
  route: SurplusRescueLog['route']
): Promise<DbSurplusRouteRow> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const flower = FLOWERS[flowerType];
  const flowerLabel = state.dbFlowerFormat[flowerType] || flower.nameEn;
  const destination =
    route === 'Essential-Oil Extraction'
      ? region === 'mangalore'
        ? 'Essential-Oil Extraction • Baikampady, Mangalore'
        : 'Essential-Oil Extraction • Manipal Rd, Udupi'
      : region === 'mangalore'
        ? 'Organic Composting • SCEM Adyar Campus'
        : 'Organic Composting • Shirva SHG Unit';

  const { data, error } = await supabase
    .from('surplus_routes')
    .insert({
      region,
      flower_type: flowerLabel,
      surplus_qty: round2(Math.max(0.5, quantity)),
      unit: flower.baseUnit,
      destination,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as DbSurplusRouteRow;
}

export async function deleteSurplusRoute(rescueId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('surplus_routes').delete().eq('id', rescueId);
  if (error) throw new Error(error.message);
}

// ---------------- Selectors & Aggregations ----------------

export function filterByRegion<T extends { region: DataRegion }>(
  items: T[],
  region: RegionFilter
): T[] {
  if (region === 'all') return items;
  return items.filter((item) => item.region === region);
}

export function getEffectiveRate(
  state: FloriHubState,
  region: RegionFilter,
  flowerType: FlowerTypeId
): RegionRate {
  if (region === 'mangalore' || region === 'udupi') {
    return state.ratesByRegion[region][flowerType];
  }
  const m = state.ratesByRegion.mangalore[flowerType];
  const u = state.ratesByRegion.udupi[flowerType];
  return {
    floriHubRate: Math.round((m.floriHubRate + u.floriHubRate) / 2),
    katteRate: Math.round((m.katteRate + u.katteRate) / 2),
  };
}

export function getEffectivePriceHistory(
  state: FloriHubState,
  region: RegionFilter,
  flowerType: FlowerTypeId
): PriceHistoryPoint[] {
  if (region === 'mangalore' || region === 'udupi') {
    return state.priceHistoryByRegion[region][flowerType];
  }
  const m = state.priceHistoryByRegion.mangalore[flowerType];
  const u = state.priceHistoryByRegion.udupi[flowerType];
  if (m.length === 0) return u;
  if (u.length === 0) return m;
  return m.map((pt, idx) => ({
    date: pt.date,
    day: pt.day,
    katte: Math.round((pt.katte + (u[idx]?.katte ?? pt.katte)) / 2),
    florihub: Math.round((pt.florihub + (u[idx]?.florihub ?? pt.florihub)) / 2),
  }));
}

export function computeMicroLotPools(
  state: FloriHubState,
  region: RegionFilter = state.selectedRegion
): MicroLotPool[] {
  const regionPledges = filterByRegion(state.pledges, region);
  const regionPreOrders = filterByRegion(state.preOrders, region);
  const regionRescues = filterByRegion(state.rescues, region);

  return FLOWER_LIST.map((flower) => {
    const id = flower.id;
    const pledges = regionPledges.filter((p) => p.flowerType === id);
    const totalBaseQuantity = round2(pledges.reduce((s, p) => s + p.baseQuantity, 0));
    const villages = Array.from(new Set(pledges.map((p) => p.village)));
    const estimatedValue = pledges.reduce((s, p) => s + p.estimatedValue, 0);
    const crateCount = totalBaseQuantity > 0 ? Math.ceil(totalBaseQuantity / flower.unitsPerCrate) : 0;

    const preOrderedQty = round2(
      regionPreOrders
        .filter((o) => o.flowerType === id)
        .reduce((s, o) => s + o.quantity, 0)
    );

    const rescuedQty = round2(
      regionRescues
        .filter((r) => r.flowerType === id)
        .reduce((s, r) => s + r.quantity, 0)
    );

    const fulfillmentPct =
      preOrderedQty > 0 ? Math.min(100, Math.round((totalBaseQuantity / preOrderedQty) * 100)) : 100;

    const surplusQty = round2(Math.max(0, totalBaseQuantity - preOrderedQty));
    const netSurplusQty = round2(Math.max(0, surplusQty - rescuedQty));

    return {
      flowerType: id,
      totalBaseQuantity,
      chenduEquivalent: isJasmineFlower(id)
        ? Math.round(totalBaseQuantity * CHENDU_PER_ATTE)
        : undefined,
      unit: flower.baseUnit,
      pledgeCount: pledges.length,
      villages,
      crateCount,
      estimatedValue,
      preOrderedQty,
      fulfillmentPct,
      surplusQty,
      rescuedQty,
      netSurplusQty,
    };
  });
}

export function computeDriverCrateLoad(state: FloriHubState, dispatch: AutoDispatch): {
  crates: number;
  pledgeCount: number;
  summary: string;
} {
  const matched = state.pledges.filter(
    (p) => p.region === dispatch.region && dispatch.villageCluster.includes(p.village)
  );
  const autoCrates = matched.reduce((sum, p) => {
    const perCrate = FLOWERS[p.flowerType].unitsPerCrate;
    return sum + Math.max(0.25, p.baseQuantity / perCrate);
  }, 0);

  const byFlower = matched.reduce<Record<string, number>>((acc, p) => {
    acc[p.flowerType] = round2((acc[p.flowerType] || 0) + p.baseQuantity);
    return acc;
  }, {});

  const parts = Object.entries(byFlower).map(([k, v]) => {
    const fl = FLOWERS[k as FlowerTypeId];
    return `${formatQty(v)} ${fl.baseUnit} ${fl.nameEn.split(' ')[0]}`;
  });

  // Respect explicit Supabase crate_count if set higher than 0
  const displayCrates =
    dispatch.crateCount > 0 ? dispatch.crateCount : matched.length > 0 ? Math.max(1, Math.ceil(autoCrates)) : 0;

  return {
    crates: displayCrates,
    pledgeCount: matched.length,
    summary: parts.length > 0 ? parts.join(' • ') : `${dispatch.village} cluster`,
  };
}

export function buildDriverWhatsAppMessage(
  dispatch: AutoDispatch,
  load: { crates: number; pledgeCount: number; summary: string }
): string {
  return [
    `🌸 *FloriHub Morning Dispatch Alert*`,
    `Region: ${dispatch.region === 'mangalore' ? 'Mangalore (DK)' : 'Udupi (Coastal Belt)'}`,
    `Driver: ${dispatch.driverName} (${dispatch.phone})`,
    `Slot: ${dispatch.pickupSlot}`,
    `Route: ${dispatch.village} → ${dispatch.destination}`,
    `Load: ${load.crates} crate(s) | ${load.pledgeCount} linked pledge(s)`,
    `Items: ${load.summary}`,
    `Fee to Grower: ₹0 | Verified Association Run`,
    `ನಮಸ್ಕಾರ — ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಹೂವಿನ ಕ್ರೇಟ್‌ಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ.`,
  ].join('\n');
}

export function buildSettlementWhatsAppSummary(
  state: FloriHubState,
  region: RegionFilter = state.selectedRegion
): string {
  const meta = getRegionMeta(region);
  const pools = computeMicroLotPools(state, region);
  const malligePool = pools.find((p) => p.flowerType === 'mallige');
  const jajjiPool = pools.find((p) => p.flowerType === 'jajji');
  const rows = filterByRegion(state.settlements, region);
  const totalGross = rows.reduce((s, r) => s + r.grossAmount, 0);
  const batchCode =
    region === 'mangalore'
      ? 'FH-DK-MNG-2026-W52'
      : region === 'udupi'
        ? 'FH-GI70-UDUPI-2026-W52'
        : 'FH-TULUNADU-2026-W52';

  return [
    `🌸 *FloriHub Live Settlement & Batch Slip*`,
    `Region: ${meta.label}`,
    `Batch: ${batchCode}`,
    `Mallige Pooled: ${formatQty(malligePool?.totalBaseQuantity ?? 0)} Atte (${malligePool?.chenduEquivalent ?? 0} Chendu)`,
    `Jajji Pooled: ${formatQty(jajjiPool?.totalBaseQuantity ?? 0)} Atte (${jajjiPool?.chenduEquivalent ?? 0} Chendu)`,
    `Grower Payouts: ${formatINR(totalGross)}`,
    `Platform / Hidden Commission: ₹0 (100% passed to growers)`,
    `Verified Live via Supabase • Team Spark (SCEM SIP)`,
  ].join('\n');
}
