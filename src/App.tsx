import React from 'react';
import { AddListingModal } from './components/AddListingModal';
import { CartDrawer } from './components/CartDrawer';
import { FeedbackModal } from './components/FeedbackModal';
import { GoogleLoginModal } from './components/GoogleLoginModal';
import { StoreToolbar, type StoreViewMode } from './components/StoreToolbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { supabase } from './lib/supabase';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { DEFAULT_APP_SETTINGS, fetchAppSettings, fetchMarketListings } from './services/marketplaceService';
import type { AppSettings, MarketListing } from './types/marketplace';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { getRegionMeta } from './data/catalog';
import { isSupabaseConfigured, supabaseEnvError } from './lib/supabase';
import { BuyerSellerPortalPage } from './pages/BuyerSellerPortalPage';
import { DispatchBoardPage } from './pages/DispatchBoardPage';
import { GrowerPortalPage } from './pages/GrowerPortalPage';
import { HomePage } from './pages/HomePage';
import { SettlementsSlipPage } from './pages/SettlementsSlipPage';
import {
  NewDispatchInput,
  NewPledgeInput,
  NewPreOrderInput,
  createAutoDispatch,
  createBuybackOrder,
  createEmptyState,
  createHarvestPledge,
  createSurplusRoute,
  deleteAutoDispatch,
  deleteBuybackOrder,
  deleteHarvestPledge,
  deleteSurplusRoute,
  fetchFloriHubState,
  loadUiPrefs,
  saveUiPrefs,
  subscribeToAllTables,
  updateAutoDispatchStatus,
} from './services/dataService';
import {
  AutoDispatch,
  DataRegion,
  DemoRole,
  FloriHubState,
  FlowerTypeId,
  Language,
  PageId,
  RegionFilter,
  SurplusRescueLog,
} from './types/florihub';

function roleToPageAndTab(role: DemoRole): { page: PageId; buyerTab?: 'bulk' | 'stall' } {
  switch (role) {
    case 'grower':
      return { page: 'grower' };
    case 'buyer':
      return { page: 'buyer', buyerTab: 'bulk' };
    case 'seller':
      return { page: 'buyer', buyerTab: 'stall' };
    case 'association':
      return { page: 'dispatch' };
    case 'export':
      return { page: 'settlements' };
    case 'overview':
    default:
      return { page: 'home' };
  }
}

function AppContent() {
  const initialPrefs = React.useMemo(() => loadUiPrefs(), []);
  const auth = useAuth();
  const cart = useCart();
  const [storeView, setStoreView] = React.useState<StoreViewMode>('store');
  const [addListingOpen, setAddListingOpen] = React.useState(false);
  const [feedbackOpen, setFeedbackOpen] = React.useState(false);
  const [marketListings, setMarketListings] = React.useState<MarketListing[]>([]);
  const [listingsLoading, setListingsLoading] = React.useState(false);
  const [appSettings, setAppSettings] = React.useState<AppSettings>(DEFAULT_APP_SETTINGS);

  const refreshMarketplace = React.useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setListingsLoading(true);
    try {
      const [items, settings] = await Promise.all([
        fetchMarketListings(),
        fetchAppSettings(),
      ]);
      setMarketListings(items);
      setAppSettings(settings);
    } finally {
      setListingsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshMarketplace();
    if (!supabase) return;
    const channel = supabase.channel('florihub-store-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'market_listings' }, () => {
        void refreshMarketplace();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, () => {
        void refreshMarketplace();
      })
      .subscribe();
    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [refreshMarketplace]);

  React.useEffect(() => {
    if (auth.authLoading || !auth.user || !auth.pendingAction) return;
    const action = auth.pendingAction;
    auth.clearPendingAction();
    if (action === 'add_listing') {
      setStoreView('store');
      setAddListingOpen(true);
    } else if (action === 'cart_checkout') {
      setStoreView('store');
      cart.openDrawer();
    } else if (action === 'open_admin') {
      setStoreView('admin');
    }
  }, [auth, cart]);

  const handleOpenAddListing = () => {
    if (!appSettings.allowPublicListings && !auth.isAdmin) {
      setToastMsg('New seller listings are currently paused by the creator.');
      return;
    }
    if (!auth.user) {
      auth.openLoginModal('sell', 'add_listing');
      return;
    }
    setAddListingOpen(true);
  };
  const [state, setState] = React.useState<FloriHubState>(() =>
    createEmptyState(initialPrefs.selectedRegion, initialPrefs.preferredLanguage)
  );
  const [loading, setLoading] = React.useState<boolean>(isSupabaseConfigured);
  const [syncing, setSyncing] = React.useState<boolean>(false);
  const [dbError, setDbError] = React.useState<string | null>(null);

  // Ephemeral UI checkoff states (for arrival verification & settlement print checkoff)
  const [verifiedArrivalIds, setVerifiedArrivalIds] = React.useState<Record<string, string>>({});
  const [settledRowIds, setSettledRowIds] = React.useState<Record<string, string>>({});

  const [activePage, setActivePage] = React.useState<PageId>('home');
  const [activeRole, setActiveRole] = React.useState<DemoRole>('overview');
  const [buyerTab, setBuyerTab] = React.useState<'bulk' | 'stall'>('bulk');
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  const regionRef = React.useRef<RegionFilter>(initialPrefs.selectedRegion);
  const langRef = React.useRef<Language>(initialPrefs.preferredLanguage);
  regionRef.current = state.selectedRegion;
  langRef.current = state.preferredLanguage;

  const notify = React.useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const refreshFromSupabase = React.useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      if (!opts?.silent) setSyncing(true);
      try {
        const fresh = await fetchFloriHubState(regionRef.current, langRef.current);
        setState(fresh);
        setDbError(null);
      } catch (err) {
        setDbError(err instanceof Error ? err.message : 'Unable to load live Supabase data.');
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    []
  );

  // Initial load + Realtime subscriptions on all 5 tables
  React.useEffect(() => {
    if (!isSupabaseConfigured) return;

    void refreshFromSupabase();

    let debounceTimer: number | undefined;
    const unsubscribe = subscribeToAllTables((table) => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        void refreshFromSupabase({ silent: true });
        if (table) {
          // Subtle non-intrusive sync — no spam toast on every key change
        }
      }, 150);
    });

    return () => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      unsubscribe();
    };
  }, [refreshFromSupabase]);

  // Apply ephemeral UI checkoff overlays on top of derived live records
  const hydratedState: FloriHubState = React.useMemo(() => {
    const stallArrivals = state.stallArrivals.map((a) =>
      verifiedArrivalIds[a.id]
        ? { ...a, status: 'Received & Verified' as const, verifiedAt: verifiedArrivalIds[a.id] }
        : a
    );
    const settlements = state.settlements.map((s) =>
      settledRowIds[s.id]
        ? { ...s, status: 'Settled' as const, settledDate: settledRowIds[s.id] }
        : s
    );
    return { ...state, stallArrivals, settlements };
  }, [state, verifiedArrivalIds, settledRowIds]);

  const handleNavigate = (page: PageId, role?: DemoRole) => {
    setActivePage(page);
    if (role) {
      setActiveRole(role);
    } else if (page === 'home') {
      setActiveRole('overview');
    } else if (page === 'grower') {
      setActiveRole('grower');
    } else if (page === 'buyer') {
      setActiveRole(buyerTab === 'bulk' ? 'buyer' : 'seller');
    } else if (page === 'dispatch') {
      setActiveRole('association');
    } else if (page === 'settlements') {
      setActiveRole('export');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRoleChange = (role: DemoRole) => {
    setActiveRole(role);
    const target = roleToPageAndTab(role);
    setActivePage(target.page);
    if (target.buyerTab) setBuyerTab(target.buyerTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegionChange = (region: RegionFilter) => {
    saveUiPrefs({ selectedRegion: region, preferredLanguage: state.preferredLanguage });
    setState((prev) => ({ ...prev, selectedRegion: region }));
    notify(`Filtering live Supabase data: ${getRegionMeta(region).label}.`);
  };

  const handleLanguageChange = (lang: Language) => {
    saveUiPrefs({ selectedRegion: state.selectedRegion, preferredLanguage: lang });
    setState((prev) => ({ ...prev, preferredLanguage: lang }));
  };

  const handleAddPledge = async (input: NewPledgeInput) => {
    setDbError(null);
    try {
      await createHarvestPledge(state, input);
      await refreshFromSupabase({ silent: true });
      notify(
        `Saved pledge (${input.quantity} ${input.unit} from ${input.village})${
          input.orderId ? ' & updated linked order!' : '!'
        }`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save harvest pledge.';
      setDbError(msg);
      throw err;
    }
  };

  const handleDeletePledge = async (pledgeId: string, orderId?: string | null) => {
    setDbError(null);
    try {
      await deleteHarvestPledge(pledgeId, orderId);
      await refreshFromSupabase({ silent: true });
      notify(
        orderId
          ? 'Pledge removed & linked order fulfillment recalculated.'
          : 'Harvest pledge removed from Supabase.'
      );
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to delete pledge.');
    }
  };

  const handleAddPreOrder = async (input: NewPreOrderInput) => {
    setDbError(null);
    try {
      await createBuybackOrder(state, input);
      await refreshFromSupabase({ silent: true });
      notify(`Assured buyback order created for ${input.buyerName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create buyback order.';
      setDbError(msg);
      throw err;
    }
  };

  const handleDeletePreOrder = async (orderId: string) => {
    setDbError(null);
    try {
      await deleteBuybackOrder(orderId);
      await refreshFromSupabase({ silent: true });
      notify('Buyback order deleted from Supabase.');
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to delete buyback order.');
    }
  };

  const handleAddDispatch = async (input: NewDispatchInput) => {
    setDbError(null);
    try {
      await createAutoDispatch(input);
      await refreshFromSupabase({ silent: true });
      notify(`Auto-rickshaw dispatch added: ${input.driverName} (${input.village}).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add dispatch entry.';
      setDbError(msg);
      throw err;
    }
  };

  const handleCycleDispatchStatus = async (dispatchId: string) => {
    const current = state.dispatches.find((d) => d.id === dispatchId);
    if (!current) return;
    const order: AutoDispatch['status'][] = ['Scheduled', 'En Route', 'Delivered'];
    const nextStatus = order[(order.indexOf(current.status) + 1) % order.length];
    setDbError(null);
    try {
      await updateAutoDispatchStatus(dispatchId, nextStatus);
      await refreshFromSupabase({ silent: true });
      notify(`${current.driverName} status updated to ${nextStatus}.`);
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to update dispatch status.');
    }
  };

  const handleDeleteDispatch = async (dispatchId: string) => {
    setDbError(null);
    try {
      await deleteAutoDispatch(dispatchId);
      await refreshFromSupabase({ silent: true });
      notify('Auto-rickshaw dispatch entry removed.');
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to delete dispatch entry.');
    }
  };

  const handleTriggerRescue = async (
    region: DataRegion,
    flowerType: FlowerTypeId,
    quantity: number,
    route: SurplusRescueLog['route']
  ) => {
    setDbError(null);
    try {
      await createSurplusRoute(state, region, flowerType, quantity, route);
      await refreshFromSupabase({ silent: true });
      notify(`Surplus route logged in Supabase: ${route}.`);
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to route surplus.');
    }
  };

  const handleDeleteRescue = async (rescueId: string) => {
    setDbError(null);
    try {
      await deleteSurplusRoute(rescueId);
      await refreshFromSupabase({ silent: true });
      notify('Surplus route entry removed.');
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to delete surplus route.');
    }
  };

  const handleToggleArrivalVerified = (arrivalId: string) => {
    const nowLabel = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setVerifiedArrivalIds((prev) => {
      const next = { ...prev };
      if (next[arrivalId]) {
        delete next[arrivalId];
      } else {
        next[arrivalId] = nowLabel;
        notify('Marked arrival verified for this session.');
      }
      return next;
    });
  };

  const handleToggleSettlementStatus = (settlementId: string) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setSettledRowIds((prev) => {
      const next = { ...prev };
      if (next[settlementId]) {
        delete next[settlementId];
      } else {
        next[settlementId] = todayStr;
        notify('Marked settled on slip preview (session checkoff).');
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-jasmine-100 text-ink">
        <Header
          activePage={activePage}
          activeRole={activeRole}
          language={state.preferredLanguage}
          selectedRegion={state.selectedRegion}
          isLiveConnected={isSupabaseConfigured && !dbError}
          syncing={syncing}
          onRegionChange={handleRegionChange}
          onLanguageChange={handleLanguageChange}
          onRefreshLiveData={() => void refreshFromSupabase()}
          onNavigate={(page, role) => { setStoreView('classic'); handleNavigate(page, role); }}
          onRoleChange={handleRoleChange}
        />

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-8">
          {/* Missing Env Vars Banner */}
          {!isSupabaseConfigured && supabaseEnvError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm text-amber-950 shadow-sm"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div className="space-y-1">
                <div className="font-extrabold">Supabase Environment Variables Missing</div>
                <p className="text-xs leading-relaxed text-amber-900">{supabaseEnvError}</p>
              </div>
            </div>
          )}

          <StoreToolbar
            storeView={storeView}
            cartCount={cart.totalItems}
            announcementBanner={appSettings.announcementBanner}
            onChangeView={setStoreView}
            onOpenAddListing={handleOpenAddListing}
            onOpenCart={cart.openDrawer}
            onOpenFeedback={() => setFeedbackOpen(true)}
          />

          {/* Inline Database Error Banner */}
          {dbError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <div>
                  <span className="font-bold">Supabase Error: </span>
                  <span className="text-xs sm:text-sm">{dbError}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void refreshFromSupabase()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {storeView === 'store' ? (
            <MarketplacePage
              state={hydratedState}
              listings={marketListings}
              listingsLoading={listingsLoading}
              onOpenAddListing={handleOpenAddListing}
              onListingDeleted={(id) => setMarketListings((prev) => prev.filter((l) => l.id !== id))}
              onToast={(msg) => setToastMsg(msg)}
            />
          ) : storeView === 'admin' ? (
            <AdminDashboardPage
              listings={marketListings}
              appSettings={appSettings}
              onSettingsUpdated={setAppSettings}
              onListingDeleted={(id) => setMarketListings((prev) => prev.filter((l) => l.id !== id))}
              onToast={(msg) => setToastMsg(msg)}
            />
          ) : loading ? (
            <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 rounded-3xl border border-jasmine-300 bg-white p-8 text-center shadow-card">
              <Loader2 className="h-8 w-8 animate-spin text-botanical-700" />
              <div className="text-base font-extrabold text-botanical-900">
                Connecting to Supabase Live Tables…
              </div>
              <p className="max-w-sm text-xs text-ink-muted">
                Syncing market rates, buyback orders, harvest pledges, auto dispatches, and surplus routes.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                className="min-w-0"
              >
                {activePage === 'home' && (
                  <HomePage
                    state={hydratedState}
                    onNavigate={handleNavigate}
                    onOpenBuyerTab={setBuyerTab}
                  />
                )}
                {activePage === 'grower' && (
                  <GrowerPortalPage
                    state={hydratedState}
                    language={state.preferredLanguage}
                    onLanguageChange={handleLanguageChange}
                    onAddPledge={handleAddPledge}
                    onDeletePledge={handleDeletePledge}
                  />
                )}
                {activePage === 'buyer' && (
                  <BuyerSellerPortalPage
                    state={hydratedState}
                    activeTab={buyerTab}
                    onTabChange={(tab) => {
                      setBuyerTab(tab);
                      setActiveRole(tab === 'bulk' ? 'buyer' : 'seller');
                    }}
                    onAddPreOrder={handleAddPreOrder}
                    onDeletePreOrder={handleDeletePreOrder}
                    onToggleArrivalVerified={handleToggleArrivalVerified}
                  />
                )}
                {activePage === 'dispatch' && (
                  <DispatchBoardPage
                    state={hydratedState}
                    onAddDispatch={handleAddDispatch}
                    onCycleDispatchStatus={handleCycleDispatchStatus}
                    onDeleteDispatch={handleDeleteDispatch}
                    onTriggerRescue={handleTriggerRescue}
                    onDeleteRescue={handleDeleteRescue}
                  />
                )}
                {activePage === 'settlements' && (
                  <SettlementsSlipPage
                    state={hydratedState}
                    onToggleSettlementStatus={handleToggleSettlementStatus}
                    onNotify={notify}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        <Footer
          onRefreshLiveData={() => { void refreshFromSupabase(); void refreshMarketplace(); }}
          isConfigured={isSupabaseConfigured}
          syncing={syncing}
          onOpenFeedback={() => setFeedbackOpen(true)}
          onOpenAdmin={() => setStoreView('admin')}
        />
        <BottomNav activePage={activePage} onNavigate={(page) => { setStoreView('classic'); handleNavigate(page); }} />
        <GoogleLoginModal />
        <CartDrawer
          defaultRegion={hydratedState.selectedRegion === 'all' ? 'udupi' : hydratedState.selectedRegion}
          onOrderPlaced={(orderId) => setToastMsg(`Order placed! Ref: ${orderId.slice(0, 8).toUpperCase()}`)}
        />
        <AddListingModal
          open={addListingOpen}
          defaultRegion={hydratedState.selectedRegion === 'all' ? 'udupi' : hydratedState.selectedRegion}
          onClose={() => setAddListingOpen(false)}
          onCreated={(listing) => {
            setMarketListings((prev) => [listing, ...prev]);
            setToastMsg(`Published "${listing.title}"!`);
          }}
        />
        <FeedbackModal
          open={feedbackOpen}
          allowFeedback={appSettings.allowFeedback}
          onClose={() => setFeedbackOpen(false)}
          onSubmitted={() => setToastMsg('Feedback sent to creator!')}
        />
        <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
      </div>
    </MotionConfig>
  );
}

export function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
