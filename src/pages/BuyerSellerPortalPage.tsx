import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { FLOWERS, FLOWER_LIST, formatINR, formatQty, getRegionMeta } from '../data/catalog';
import { InlineConfirmDelete } from '../components/InlineConfirmDelete';
import {
  NewPreOrderInput,
  computeMicroLotPools,
  filterByRegion,
  getEffectiveRate,
} from '../services/dataService';
import { BuybackPreOrder, DataRegion, FloriHubState, FlowerTypeId } from '../types/florihub';

interface BuyerSellerPortalPageProps {
  state: FloriHubState;
  activeTab: 'bulk' | 'stall';
  onTabChange: (tab: 'bulk' | 'stall') => void;
  onAddPreOrder: (input: NewPreOrderInput) => Promise<void>;
  onDeletePreOrder: (orderId: string) => Promise<void>;
  onToggleArrivalVerified: (arrivalId: string) => void;
}

const BUYER_CATEGORIES: BuybackPreOrder['buyerCategory'][] = [
  'Temple Trust',
  'Wedding & Events',
  'Export Buyer',
  'Hotel / Florist',
];

export const BuyerSellerPortalPage: React.FC<BuyerSellerPortalPageProps> = ({
  state,
  activeTab,
  onTabChange,
  onAddPreOrder,
  onDeletePreOrder,
  onToggleArrivalVerified,
}) => {
  const region = state.selectedRegion;
  const regionMeta = getRegionMeta(region);
  const pools = computeMicroLotPools(state, region);
  const regionPreOrders = filterByRegion(state.preOrders, region);
  const regionArrivals = filterByRegion(state.stallArrivals, region);

  // Bulk Pre-order form state
  const [orderRegion, setOrderRegion] = React.useState<DataRegion>(
    region === 'all' ? 'mangalore' : region
  );
  React.useEffect(() => {
    if (region !== 'all') setOrderRegion(region);
  }, [region]);

  const [buyerName, setBuyerName] = React.useState('');
  const [buyerCategory, setBuyerCategory] =
    React.useState<BuybackPreOrder['buyerCategory']>('Wedding & Events');
  const [location, setLocation] = React.useState('');
  const [flowerType, setFlowerType] = React.useState<FlowerTypeId>('mallige');
  const [quantity, setQuantity] = React.useState(6);
  const [deliveryDate, setDeliveryDate] = React.useState('2027-01-01');
  const [deliverySlot, setDeliverySlot] = React.useState('6:15 AM');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selectedFlower = FLOWERS[flowerType];
  const activeRate = getEffectiveRate(state, orderRegion, flowerType);
  const calcTotal = Math.round(Math.max(0, quantity) * activeRate.floriHubRate);
  const calcDeposit = Math.round(calcTotal * 0.2);

  const handleSubmitPreOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      setError('Please enter buyer, temple, or event name.');
      return;
    }
    if (quantity <= 0) {
      setError('Quantity must be greater than 0.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAddPreOrder({
        region: orderRegion,
        buyerName: buyerName.trim(),
        buyerCategory,
        location:
          location.trim() ||
          (orderRegion === 'mangalore' ? 'Mangalore, DK' : 'Udupi'),
        flowerType,
        quantity,
        deliveryDate,
        deliverySlot,
      });
      setBuyerName('');
      setLocation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save buyback order.');
    } finally {
      setSubmitting(false);
    }
  };

  const verifiedCount = regionArrivals.filter((a) => a.status === 'Received & Verified').length;

  return (
    <div className="space-y-6">
      {/* Page Header & Tabs */}
      <div className="rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-botanical-900 sm:text-3xl">
              Buyer &amp; Stall Seller Portal
            </h1>
            <p className="text-sm text-ink-muted">
              Advance demand matching for bulk buyers and exact morning arrival visibility for Car Street shops.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-botanical-200 bg-botanical-50 px-3.5 py-1.5 text-xs font-extrabold text-botanical-800">
            <ShieldCheck className="h-4 w-4 text-botanical-700" />
            ₹0 Hidden Fee Guarantee
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl bg-jasmine-200/80 p-1.5 sm:grid-cols-2" role="tablist">
          <motion.button
            type="button"
            role="tab"
            whileTap={{ scale: 0.98 }}
            aria-selected={activeTab === 'bulk'}
            onClick={() => onTabChange('bulk')}
            className={`relative flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors ${
              activeTab === 'bulk'
                ? 'text-white'
                : 'text-ink-muted hover:bg-white/70 hover:text-botanical-900'
            }`}
          >
            {activeTab === 'bulk' && (
              <motion.span
                layoutId="buyer-portal-tab-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-botanical-800 shadow-sm"
              />
            )}
            <ShoppingBag className="relative z-10 h-4 w-4 shrink-0" />
            <span className="relative z-10">Bulk / Event Buyers</span>
            <span
              className={`relative z-10 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                activeTab === 'bulk' ? 'bg-marigold-400 text-botanical-950' : 'bg-white text-ink-muted'
              }`}
            >
              {regionPreOrders.length}
            </span>
          </motion.button>

          <motion.button
            type="button"
            role="tab"
            whileTap={{ scale: 0.98 }}
            aria-selected={activeTab === 'stall'}
            onClick={() => onTabChange('stall')}
            className={`relative flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors ${
              activeTab === 'stall'
                ? 'text-white'
                : 'text-ink-muted hover:bg-white/70 hover:text-botanical-900'
            }`}
          >
            {activeTab === 'stall' && (
              <motion.span
                layoutId="buyer-portal-tab-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-botanical-800 shadow-sm"
              />
            )}
            <Store className="relative z-10 h-4 w-4 shrink-0" />
            <span className="relative z-10">Car Street Stall Sellers</span>
            <span
              className={`relative z-10 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                activeTab === 'stall' ? 'bg-marigold-400 text-botanical-950' : 'bg-white text-ink-muted'
              }`}
            >
              {regionArrivals.length}
            </span>
          </motion.button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
      {/* TAB A: BULK / EVENT BUYERS */}
      {activeTab === 'bulk' && (
        <motion.div
          key="bulk-tab"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="space-y-6"
        >
          {/* Live Fulfillment Bars */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {pools.map((pool) => {
              const fl = FLOWERS[pool.flowerType];
              const rate = getEffectiveRate(state, region, pool.flowerType);
              const pct = pool.preOrderedQty > 0 ? Math.min(100, Math.round((pool.totalBaseQuantity / pool.preOrderedQty) * 100)) : 100;
              return (
                <div
                  key={pool.flowerType}
                  className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-botanical-900">{fl.nameEn}</h3>
                      <p className="text-xs text-ink-muted">
                        Fixed: <span className="font-mono font-bold">{formatINR(rate.floriHubRate)}</span> / {fl.baseUnit}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                        pct >= 100
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-marigold-100 text-marigold-800'
                      }`}
                    >
                      {pct}% Matched
                    </span>
                  </div>

                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-jasmine-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 100 ? 'bg-botanical-600' : 'bg-marigold-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
                    <span>
                      Pledged:{' '}
                      <strong className="font-mono text-ink">
                        {formatQty(pool.totalBaseQuantity)} {fl.baseUnit}
                      </strong>
                    </span>
                    <span>
                      Pre-ordered:{' '}
                      <strong className="font-mono text-ink">
                        {formatQty(pool.preOrderedQty)} {fl.baseUnit}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Assured Buyback Pre-Order Form */}
            <form
              onSubmit={handleSubmitPreOrder}
              className="space-y-4 rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card lg:col-span-5"
            >
              <div className="border-b border-jasmine-200 pb-3">
                <h2 className="text-lg font-extrabold text-botanical-900">
                  Place Assured Buyback Pre-Order
                </h2>
                <p className="text-xs text-ink-muted">
                  Simulated 20% deposit holds your fixed morning price. No live payment API connected.
                </p>
              </div>

              {region === 'all' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Region</label>
                  <select
                    value={orderRegion}
                    onChange={(e) => setOrderRegion(e.target.value as DataRegion)}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-bold"
                  >
                    <option value="mangalore">Mangalore (Dakshina Kannada)</option>
                    <option value="udupi">Udupi (Coastal Belt)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Buyer / Temple / Event Name
                </label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g., Alva’s Cultural Mandapa"
                  className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3.5 text-sm font-medium focus:border-botanical-600"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Category</label>
                  <select
                    value={buyerCategory}
                    onChange={(e) => setBuyerCategory(e.target.value as BuybackPreOrder['buyerCategory'])}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-medium"
                  >
                    {BUYER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Kankanady, Mangalore"
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Flower Type</label>
                  <select
                    value={flowerType}
                    onChange={(e) => setFlowerType(e.target.value as FlowerTypeId)}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-medium"
                  >
                    {FLOWER_LIST.map((fl) => {
                      const flRate = getEffectiveRate(state, orderRegion, fl.id);
                      return (
                        <option key={fl.id} value={fl.id}>
                          {fl.nameEn} ({formatINR(flRate.floriHubRate)}/{fl.baseUnit})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Quantity ({selectedFlower.baseUnit})
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 font-mono text-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Delivery Date</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">Morning Slot</label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 text-sm font-medium"
                  >
                    <option>6:00 AM</option>
                    <option>6:15 AM</option>
                    <option>6:30 AM</option>
                    <option>7:00 AM</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-botanical-200 bg-botanical-50 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                  <span>Order Total (Fixed Rate)</span>
                  <span className="font-mono text-base font-extrabold text-botanical-900">
                    {formatINR(calcTotal)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-botanical-200 pt-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-marigold-100 px-2.5 py-0.5 text-[11px] font-bold text-marigold-800">
                    <Lock className="h-3 w-3" />
                    20% Locked Deposit (Demo)
                  </span>
                  <span className="font-mono text-sm font-bold text-marigold-800">
                    {formatINR(calcDeposit)}
                  </span>
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[50px] w-full rounded-xl bg-botanical-800 px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-botanical-700 disabled:opacity-60"
              >
                {submitting ? 'Saving Order…' : 'Confirm Buyback Pre-Order'}
              </button>
            </form>

            {/* Active Pre-Orders List */}
            <div className="space-y-3 lg:col-span-7">
              <h2 className="text-lg font-extrabold text-botanical-900">
                Active Buyback Pre-Orders ({regionMeta.shortLabel})
              </h2>
              {regionPreOrders.length === 0 && (
                <div className="rounded-2xl border border-dashed border-jasmine-400 bg-white p-6 text-center text-sm text-ink-muted">
                  No buyback orders in {regionMeta.label} yet. Use the form to add one live to Supabase.
                </div>
              )}
              {regionPreOrders.map((po) => {
                const fl = FLOWERS[po.flowerType];
                const matchPct =
                  po.quantity > 0
                    ? Math.min(100, Math.round((po.qtyPledged / po.quantity) * 100))
                    : 0;
                return (
                  <div
                    key={po.id}
                    className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-botanical-950">
                            {po.buyerName}
                          </h3>
                          <span className="rounded bg-botanical-50 px-2 py-0.5 text-[11px] font-bold text-botanical-800">
                            {po.buyerCategory}
                          </span>
                          <span className="rounded bg-jasmine-200 px-2 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                            {po.region}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {po.location} &bull; Delivery: {po.deliveryDate}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-lg font-extrabold text-botanical-900 tabular-nums">
                          {formatINR(po.totalValue)}
                        </div>
                        <div className="font-mono text-xs font-semibold text-ink-muted">
                          {formatQty(po.quantity)} {po.unit} {fl.nameEn.split(' ')[0]}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-marigold-100 px-2.5 py-0.5 text-[11px] font-bold text-marigold-800">
                          <Lock className="h-3 w-3" />
                          {po.depositAmount > 0
                            ? `20% Locked: ${formatINR(po.depositAmount)}`
                            : po.depositStatus}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            matchPct >= 100
                              ? 'bg-emerald-100 text-emerald-800'
                              : matchPct > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-jasmine-200 text-ink-muted'
                          }`}
                        >
                          {po.status} ({matchPct}%)
                        </span>
                      </div>
                      <InlineConfirmDelete
                        label="Delete Order"
                        confirmLabel="Confirm"
                        onConfirm={() => onDeletePreOrder(po.id)}
                      />
                    </div>

                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[11px] font-semibold text-ink-muted">
                        <span>
                          Linked Pledges:{' '}
                          <strong className="font-mono text-botanical-900">
                            {formatQty(po.qtyPledged)} / {formatQty(po.quantity)} {po.unit}
                          </strong>
                        </span>
                        <span className="font-mono">{matchPct}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-jasmine-200">
                        <div
                          className={`h-full rounded-full transition-all ${
                            matchPct >= 100 ? 'bg-botanical-600' : 'bg-marigold-500'
                          }`}
                          style={{ width: `${matchPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB B: CAR STREET STALL SELLERS */}
      {activeTab === 'stall' && (
        <motion.div
          key="stall-tab"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="space-y-5"
        >
          {/* Trust Banner */}
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-botanical-600 bg-botanical-900 p-5 text-white shadow-card sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-marigold-400 px-3 py-0.5 text-xs font-extrabold text-botanical-950">
                <ShieldCheck className="h-3.5 w-3.5" />
                ₹0 Hidden Fee • Car Street Stall Promise
              </div>
              <h2 className="text-xl font-extrabold">
                Confirmed Morning Arrivals — {regionMeta.hubLabel}
              </h2>
              <p className="text-xs text-botanical-100 sm:text-sm">
                Know exact flower counts, village origin, and auto-rickshaw arrival slot before sunrise. No brokerage, no app fee.
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-white/10 px-4 py-3 text-center">
              <div className="font-mono text-2xl font-extrabold text-marigold-300 tabular-nums">
                {verifiedCount}/{regionArrivals.length}
              </div>
              <div className="text-[11px] font-semibold text-botanical-100">Verified Received</div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {regionArrivals.map((arr) => {
              const fl = FLOWERS[arr.flowerType];
              const isVerified = arr.status === 'Received & Verified';
              return (
                <div
                  key={arr.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-5 shadow-card transition-colors ${
                    isVerified
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-jasmine-300 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-botanical-950">
                          {arr.stallName}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {arr.ownerName} &bull; {arr.marketLane}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-botanical-200 bg-botanical-50 px-2.5 py-0.5 text-[11px] font-bold text-botanical-800">
                        ₹0 Fee
                      </span>
                    </div>

                    {/* Exact Count Block */}
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-jasmine-100 p-3 text-center">
                      <div>
                        <div className="text-[10px] font-bold uppercase text-ink-subtle">Flower</div>
                        <div className="mt-0.5 text-sm font-extrabold text-botanical-900">
                          {fl.nameEn.split(' ')[0]}
                        </div>
                      </div>
                      <div className="border-x border-jasmine-300">
                        <div className="text-[10px] font-bold uppercase text-ink-subtle">
                          Exact Count
                        </div>
                        <div className="mt-0.5 font-mono text-sm font-extrabold text-botanical-900">
                          {formatQty(arr.quantity)} {arr.unit}
                        </div>
                        {arr.chenduCount && (
                          <div className="font-mono text-[10px] font-semibold text-botanical-700">
                            ({arr.chenduCount} Chendu)
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase text-ink-subtle">Crates</div>
                        <div className="mt-0.5 font-mono text-sm font-extrabold text-botanical-900">
                          {arr.crateCount}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-ink-muted">
                      <div className="flex items-center justify-between">
                        <span>Origin Village(s)</span>
                        <span className="font-semibold text-ink">
                          {arr.originVillages.join(', ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1">
                          <Truck className="h-3.5 w-3.5 text-botanical-700" />
                          Auto Driver
                        </span>
                        <span className="font-semibold text-ink">
                          {arr.driverName} ({arr.autoNumber})
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Confirmed Slot</span>
                        <span className="font-mono font-bold text-botanical-900">
                          {arr.arrivalSlot}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-jasmine-200 pt-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        isVerified
                          ? 'bg-emerald-100 text-emerald-800'
                          : arr.status === 'En Route'
                            ? 'bg-marigold-100 text-marigold-800'
                            : 'bg-botanical-100 text-botanical-800'
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <PackageCheck className="h-3.5 w-3.5" />
                      )}
                      {arr.status}
                      {arr.verifiedAt ? ` • ${arr.verifiedAt}` : ''}
                    </span>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onToggleArrivalVerified(arr.id)}
                      className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                        isVerified
                          ? 'border border-jasmine-300 bg-white text-ink-muted hover:bg-jasmine-100'
                          : 'bg-botanical-800 text-white hover:bg-botanical-700'
                      }`}
                    >
                      {isVerified ? 'Undo Verify' : 'Confirm Received'}
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
