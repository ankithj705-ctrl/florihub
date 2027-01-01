import React from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  FLOWER_LIST,
  formatINR,
  getRateDifferencePercent,
  getRegionMeta,
} from '../data/catalog';
import {
  getFlowerFallbackSvg,
  getFlowerImage,
  sanitizeImageUrl,
} from '../data/productImages';
import { deleteMarketListing } from '../services/marketplaceService';
import type { DataRegion, FloriHubState, FlowerTypeId } from '../types/florihub';
import type { MarketListing } from '../types/marketplace';

interface MarketplacePageProps {
  state: FloriHubState;
  listings: MarketListing[];
  listingsLoading: boolean;
  onOpenAddListing: () => void;
  onListingDeleted: (id: string) => void;
  onToast: (message: string) => void;
}

interface DisplayCardItem {
  productId: string;
  flowerType: FlowerTypeId;
  title: string;
  subtitle: string;
  sellerName: string;
  village: string;
  region: DataRegion;
  price: number;
  kattePrice: number | null;
  unit: string;
  freshnessSlot: string;
  imageUrl: string;
  giTag?: string;
  stockQty?: number;
  isCommunity: boolean;
  ownerId: string | null;
  rawListingId?: string;
}

const CATEGORY_TABS: { id: 'all' | FlowerTypeId; label: string }[] = [
  { id: 'all', label: 'All Flowers' },
  { id: 'mallige', label: 'Udupi Mallige' },
  { id: 'jajji', label: 'Jajji' },
  { id: 'marigold', label: 'Marigold' },
  { id: 'garlands', label: 'Garlands' },
];

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  state,
  listings,
  listingsLoading,
  onOpenAddListing,
  onListingDeleted,
  onToast,
}) => {
  const auth = useAuth();
  const cart = useCart();
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState<'all' | FlowerTypeId>('all');
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const regionMeta = getRegionMeta(state.selectedRegion);
  const activeRegions: DataRegion[] =
    state.selectedRegion === 'all' ? ['udupi', 'mangalore'] : [state.selectedRegion];

  const catalogCards: DisplayCardItem[] = React.useMemo(() => {
    const out: DisplayCardItem[] = [];
    for (const reg of activeRegions) {
      const village = reg === 'udupi' ? 'Shankarapura' : 'Car Street Hub';
      for (const f of FLOWER_LIST) {
        const rateObj = state.ratesByRegion[reg]?.[f.id];
        const price = rateObj?.floriHubRate ?? f.floriHubRate;
        const katte = rateObj?.katteRate ?? f.katteRate;
        out.push({
          productId: `catalog-${reg}-${f.id}`,
          flowerType: f.id,
          title:
            state.preferredLanguage === 'kn'
              ? f.nameKn
              : reg === 'udupi' && f.id === 'mallige'
                ? 'Udupi Mallige (GI No. 70)'
                : `${f.nameEn} (${reg === 'udupi' ? 'Udupi' : 'DK'})`,
          subtitle: state.preferredLanguage === 'kn' ? f.subtitleKn : f.subtitleEn,
          sellerName: 'FloriHub Direct Collective',
          village,
          region: reg,
          price,
          kattePrice: katte,
          unit: f.baseUnit,
          freshnessSlot: `Dawn Harvest • ${f.freshnessHours}h Fresh`,
          imageUrl: getFlowerImage(f.id),
          giTag: reg === 'udupi' ? f.giTag : undefined,
          isCommunity: false,
          ownerId: null,
        });
      }
    }
    return out;
  }, [activeRegions, state.preferredLanguage, state.ratesByRegion]);

  const communityCards: DisplayCardItem[] = React.useMemo(() => {
    return listings
      .filter((l) =>
        state.selectedRegion === 'all' ? true : l.region === state.selectedRegion
      )
      .map((l) => ({
        productId: `listing-${l.id}`,
        flowerType: l.flowerType,
        title: l.title,
        subtitle: l.description || `${l.stockQty} ${l.unit} ready for morning pickup`,
        sellerName: l.sellerName,
        village: l.village,
        region: l.region,
        price: l.price,
        kattePrice: l.kattePrice,
        unit: l.unit,
        freshnessSlot: l.freshnessSlot,
        imageUrl: sanitizeImageUrl(l.imageUrl) || getFlowerImage(l.flowerType),
        stockQty: l.stockQty,
        isCommunity: true,
        ownerId: l.ownerId,
        rawListingId: l.id,
      }));
  }, [listings, state.selectedRegion]);

  const filteredCards = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...communityCards, ...catalogCards].filter((card) => {
      if (category !== 'all' && card.flowerType !== category) return false;
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.subtitle.toLowerCase().includes(q) ||
        card.village.toLowerCase().includes(q) ||
        card.sellerName.toLowerCase().includes(q)
      );
    });
  }, [catalogCards, communityCards, category, search]);

  const handleAddToCart = (card: DisplayCardItem) => {
    cart.addItem({
      productId: card.productId,
      title: card.title,
      flowerType: card.flowerType,
      village: card.village,
      sellerName: card.sellerName,
      unit: card.unit,
      price: card.price,
      kattePrice: card.kattePrice,
      imageUrl: card.imageUrl,
      region: card.region,
    });
    onToast(`Added "${card.title}" to cart.`);
  };

  const handleOrderNow = (card: DisplayCardItem) => {
    cart.addItem({
      productId: card.productId,
      title: card.title,
      flowerType: card.flowerType,
      village: card.village,
      sellerName: card.sellerName,
      unit: card.unit,
      price: card.price,
      kattePrice: card.kattePrice,
      imageUrl: card.imageUrl,
      region: card.region,
    });
    if (!auth.user) {
      auth.openLoginModal('buy', 'cart_checkout');
    } else {
      cart.openDrawer();
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    setDeletingId(listingId);
    try {
      await deleteMarketListing(listingId);
      onListingDeleted(listingId);
      onToast('Listing deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete listing.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Amazon-style Search & Hero Banner */}
      <section className="rounded-3xl bg-botanical-900 p-5 text-white shadow-card sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Direct Farm-to-Buyer Marketplace &bull; {regionMeta.shortLabel}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Fresh Coastal Karnataka Flowers at Assured Prices
            </h1>
            <p className="text-xs leading-relaxed text-emerald-100 sm:text-sm">
              Browse GI-tagged Udupi Mallige and Tulunadu lots freely. Sign in with Google only when you place an order or list your harvest as a seller.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddListing}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white shadow-md transition-colors hover:bg-amber-600"
          >
            <Plus className="h-5 w-5" />
            Become a Seller / Add Listing
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Udupi Mallige, Jajji, Shankarapura, garlands, seller..."
              className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  category === tab.id
                    ? 'bg-amber-400 text-botanical-900'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-sm font-bold text-botanical-900">
          Showing {filteredCards.length} product{filteredCards.length === 1 ? '' : 's'}
          {listingsLoading ? ' (syncing grower listings…)' : ''}
        </p>
        <p className="text-xs text-ink-muted">
          {communityCards.length} seller-posted lot{communityCards.length === 1 ? '' : 's'} &bull;{' '}
          {catalogCards.length} hub catalog item{catalogCards.length === 1 ? '' : 's'}
        </p>
      </div>

      {/* Responsive Product Grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-3xl border border-jasmine-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-botanical-900">No matching flowers found</p>
          <p className="mt-1 text-xs text-ink-muted">
            Clear your search or switch to &ldquo;All Flowers&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCards.map((card) => {
            const fallback = getFlowerFallbackSvg(card.flowerType);
            const diffPct =
              card.kattePrice && card.kattePrice > 0
                ? getRateDifferencePercent(card.price, card.kattePrice)
                : 0;
            const canDelete =
              Boolean(card.rawListingId) &&
              Boolean(auth.user) &&
              (auth.isAdmin || auth.user?.id === card.ownerId);

            return (
              <article
                key={card.productId}
                className="flex flex-col overflow-hidden rounded-2xl border border-jasmine-300 bg-white shadow-card transition-shadow hover:shadow-md"
              >
                <div className="relative h-48 w-full overflow-hidden bg-jasmine-50">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    onError={(e) => {
                      e.currentTarget.src = fallback;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
                    {card.giTag && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-botanical-900 shadow-xs">
                        <CheckCircle2 className="h-3 w-3" />
                        {card.giTag}
                      </span>
                    )}
                    {card.isCommunity && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-botanical-900/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        <Tag className="h-3 w-3" />
                        Grower Lot
                      </span>
                    )}
                  </div>
                  {canDelete && card.rawListingId && (
                    <button
                      type="button"
                      disabled={deletingId === card.rawListingId}
                      onClick={() => void handleDeleteListing(card.rawListingId!)}
                      className="absolute right-2.5 top-2.5 rounded-full bg-white/95 p-1.5 text-red-700 shadow-xs hover:bg-red-50 disabled:opacity-50"
                      title="Delete listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-1 text-base font-extrabold text-botanical-900">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">
                    {card.subtitle}
                  </p>

                  <div className="mt-3 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-extrabold text-botanical-900">
                        {formatINR(card.price)}
                      </span>
                      <span className="text-xs font-semibold text-ink-muted">
                        / {card.unit}
                      </span>
                      {card.kattePrice && (
                        <span className="text-[11px] font-medium text-ink-subtle">
                          Katte: {formatINR(card.kattePrice)}
                        </span>
                      )}
                    </div>
                    {diffPct > 0 && (
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        +{diffPct}% assured over Katte
                      </span>
                    )}
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-ink-muted">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-botanical-700" />
                      <span className="truncate">{card.freshnessSlot}</span>
                    </div>
                    <div className="truncate font-semibold text-botanical-900">
                      {card.village} &bull; {card.sellerName}
                      {card.stockQty ? ` (${card.stockQty} ${card.unit})` : ''}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(card)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-jasmine-400 bg-jasmine-50 px-2 py-2 text-xs font-bold text-botanical-900 transition-colors hover:bg-jasmine-200"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOrderNow(card)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-amber-500 px-2 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-600"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Order Now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
