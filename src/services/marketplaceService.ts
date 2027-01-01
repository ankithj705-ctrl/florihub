import { supabase } from '../lib/supabase';
import type { DataRegion, FlowerTypeId } from '../types/florihub';
import type {
  AppSettings,
  FeedbackStatus,
  MarketListing,
  NewFeedbackInput,
  NewMarketListingInput,
  SiteFeedback,
  StoreOrder,
  StoreOrderItem,
} from '../types/marketplace';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 1,
  announcementBanner: '',
  allowPublicListings: true,
  allowFeedback: true,
  updatedAt: '',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your environment variables.');
  }
  return supabase;
}

function normalizeFlowerType(raw: unknown): FlowerTypeId {
  const v = String(raw ?? 'mallige').toLowerCase();
  if (v === 'jajji' || v === 'marigold' || v === 'garlands') return v;
  return 'mallige';
}

function normalizeRegion(raw: unknown): DataRegion {
  return String(raw ?? 'udupi').toLowerCase() === 'mangalore' ? 'mangalore' : 'udupi';
}

function mapListingRow(row: Record<string, unknown>): MarketListing {
  return {
    id: String(row.id ?? ''),
    region: normalizeRegion(row.region),
    flowerType: normalizeFlowerType(row.flower_type),
    title: String(row.title ?? 'Fresh Flower Lot'),
    sellerName: String(row.seller_name ?? 'Local Grower'),
    village: String(row.village ?? 'Shankarapura'),
    price: Number(row.price ?? 0),
    kattePrice: row.katte_price == null ? null : Number(row.katte_price),
    unit: String(row.unit ?? 'Atte'),
    stockQty: Number(row.stock_qty ?? 0),
    freshnessSlot: String(row.freshness_slot ?? 'Dawn Fresh (5:30 AM)'),
    description: String(row.description ?? ''),
    imageUrl: String(row.image_url ?? ''),
    ownerId: row.owner_id ? String(row.owner_id) : null,
    ownerEmail: row.owner_email ? String(row.owner_email) : null,
    createdAt: String(row.created_at ?? ''),
  };
}

function mapFeedbackRow(row: Record<string, unknown>): SiteFeedback {
  const rawStatus = String(row.status ?? 'Open');
  const status: FeedbackStatus =
    rawStatus === 'In Progress' || rawStatus === 'Resolved' ? rawStatus : 'Open';
  return {
    id: String(row.id ?? ''),
    reviewerName: String(row.reviewer_name ?? 'Anonymous'),
    reviewerRole: String(row.reviewer_role ?? 'Customer'),
    category: String(row.category ?? 'Website Design'),
    rating: Number(row.rating ?? 5),
    pageSection: String(row.page_section ?? 'Overall App'),
    message: String(row.message ?? ''),
    status,
    createdAt: String(row.created_at ?? ''),
  };
}

function mapOrderRow(row: Record<string, unknown>): StoreOrder {
  const rawItems = Array.isArray(row.items) ? row.items : [];
  const items: StoreOrderItem[] = rawItems.map((it) => {
    const o = (it ?? {}) as Record<string, unknown>;
    return {
      productId: String(o.productId ?? ''),
      title: String(o.title ?? 'Flower Item'),
      quantity: Number(o.quantity ?? 1),
      price: Number(o.price ?? 0),
      unit: String(o.unit ?? 'Atte'),
      sellerName: String(o.sellerName ?? 'FloriHub'),
    };
  });
  return {
    id: String(row.id ?? ''),
    buyerId: String(row.buyer_id ?? ''),
    buyerName: String(row.buyer_name ?? 'Buyer'),
    buyerEmail: String(row.buyer_email ?? ''),
    items,
    totalAmount: Number(row.total_amount ?? 0),
    region: normalizeRegion(row.region),
    status: String(row.status ?? 'Placed'),
    createdAt: String(row.created_at ?? ''),
  };
}

export async function fetchMarketListings(): Promise<MarketListing[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('market_listings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('market_listings fetch warning:', error.message);
    return [];
  }
  return (data ?? []).map((row) => mapListingRow(row as Record<string, unknown>));
}

export async function uploadProductImage(file: File, userId: string): Promise<string> {
  const client = requireClient();
  const ext = ALLOWED_MIME_TYPES.get(file.type);
  if (!ext) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await client.storage
    .from('product-images')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }
  const { data } = client.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

export async function createMarketListing(
  input: NewMarketListingInput,
  ownerId: string,
  ownerEmail: string
): Promise<MarketListing> {
  const client = requireClient();
  const { data, error } = await client
    .from('market_listings')
    .insert({
      region: input.region,
      flower_type: input.flowerType,
      title: input.title.trim(),
      seller_name: input.sellerName.trim(),
      village: input.village.trim(),
      price: input.price,
      katte_price: input.kattePrice,
      unit: input.unit.trim(),
      stock_qty: input.stockQty,
      freshness_slot: input.freshnessSlot.trim(),
      description: input.description.trim(),
      image_url: input.imageUrl.trim() || null,
      owner_id: ownerId,
      owner_email: ownerEmail,
    })
    .select('*')
    .single();
  if (error) {
    throw new Error(error.message);
  }
  return mapListingRow(data as Record<string, unknown>);
}

export async function deleteMarketListing(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('market_listings').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function createStoreOrder(params: {
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: StoreOrderItem[];
  totalAmount: number;
  region: DataRegion;
}): Promise<StoreOrder> {
  const client = requireClient();
  const { data, error } = await client
    .from('store_orders')
    .insert({
      buyer_id: params.buyerId,
      buyer_name: params.buyerName,
      buyer_email: params.buyerEmail,
      items: params.items,
      total_amount: params.totalAmount,
      region: params.region,
      status: 'Placed',
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapOrderRow(data as Record<string, unknown>);
}

export async function fetchStoreOrders(): Promise<StoreOrder[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('store_orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapOrderRow(row as Record<string, unknown>));
}

export async function submitSiteFeedback(input: NewFeedbackInput): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('site_feedback').insert({
    reviewer_name: input.reviewerName.trim(),
    reviewer_role: input.reviewerRole.trim(),
    category: input.category,
    rating: input.rating,
    page_section: input.pageSection,
    message: input.message.trim(),
    status: 'Open',
  });
  if (error) throw new Error(error.message);
}

export async function fetchSiteFeedback(): Promise<SiteFeedback[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('site_feedback')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapFeedbackRow(row as Record<string, unknown>));
}

export async function updateFeedbackStatus(
  id: string,
  status: FeedbackStatus
): Promise<void> {
  const client = requireClient();
  const { error } = await client
    .from('site_feedback')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteSiteFeedback(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('site_feedback').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAppSettings(): Promise<AppSettings> {
  if (!supabase) return DEFAULT_APP_SETTINGS;
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error || !data) return DEFAULT_APP_SETTINGS;
  const row = data as Record<string, unknown>;
  return {
    id: 1,
    announcementBanner: String(row.announcement_banner ?? ''),
    allowPublicListings: row.allow_public_listings !== false,
    allowFeedback: row.allow_feedback !== false,
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function updateAppSettings(patch: {
  announcementBanner: string;
  allowPublicListings: boolean;
  allowFeedback: boolean;
}): Promise<AppSettings> {
  const client = requireClient();
  const { data, error } = await client
    .from('app_settings')
    .upsert({
      id: 1,
      announcement_banner: patch.announcementBanner.trim(),
      allow_public_listings: patch.allowPublicListings,
      allow_feedback: patch.allowFeedback,
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  const row = data as Record<string, unknown>;
  return {
    id: 1,
    announcementBanner: String(row.announcement_banner ?? ''),
    allowPublicListings: row.allow_public_listings !== false,
    allowFeedback: row.allow_feedback !== false,
    updatedAt: String(row.updated_at ?? ''),
  };
}
