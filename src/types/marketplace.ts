import type { DataRegion, FlowerTypeId } from './florihub';

export interface MarketListing {
  id: string;
  region: DataRegion;
  flowerType: FlowerTypeId;
  title: string;
  sellerName: string;
  village: string;
  price: number;
  kattePrice: number | null;
  unit: string;
  stockQty: number;
  freshnessSlot: string;
  description: string;
  imageUrl: string;
  ownerId: string | null;
  ownerEmail: string | null;
  createdAt: string;
}

export interface NewMarketListingInput {
  region: DataRegion;
  flowerType: FlowerTypeId;
  title: string;
  sellerName: string;
  village: string;
  price: number;
  kattePrice: number | null;
  unit: string;
  stockQty: number;
  freshnessSlot: string;
  description: string;
  imageUrl: string;
}

export interface CartItem {
  productId: string;
  title: string;
  flowerType: FlowerTypeId;
  village: string;
  sellerName: string;
  unit: string;
  price: number;
  kattePrice: number | null;
  imageUrl: string;
  quantity: number;
  region: DataRegion;
}

export interface StoreOrderItem {
  productId: string;
  title: string;
  quantity: number;
  price: number;
  unit: string;
  sellerName: string;
}

export interface StoreOrder {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: StoreOrderItem[];
  totalAmount: number;
  region: DataRegion;
  status: string;
  createdAt: string;
}

export type FeedbackCategory =
  | 'Website Design'
  | 'Bug / Issue'
  | 'Feature Idea'
  | 'Other';

export type FeedbackStatus = 'Open' | 'In Progress' | 'Resolved';

export interface SiteFeedback {
  id: string;
  reviewerName: string;
  reviewerRole: string;
  category: string;
  rating: number;
  pageSection: string;
  message: string;
  status: FeedbackStatus;
  createdAt: string;
}

export interface NewFeedbackInput {
  reviewerName: string;
  reviewerRole: string;
  category: FeedbackCategory;
  rating: number;
  pageSection: string;
  message: string;
}

export interface AppSettings {
  id: number;
  announcementBanner: string;
  allowPublicListings: boolean;
  allowFeedback: boolean;
  updatedAt: string;
}

export type LoginReason = 'buy' | 'sell' | 'admin';
export type PendingAuthAction = 'cart_checkout' | 'add_listing' | 'open_admin' | null;
