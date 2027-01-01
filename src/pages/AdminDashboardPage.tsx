import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../data/catalog';
import { getConfiguredAdminEmail, isAdminEmailConfigured } from '../lib/adminConfig';
import {
  deleteMarketListing,
  deleteSiteFeedback,
  fetchSiteFeedback,
  fetchStoreOrders,
  updateAppSettings,
  updateFeedbackStatus,
} from '../services/marketplaceService';
import type {
  AppSettings,
  FeedbackStatus,
  MarketListing,
  SiteFeedback,
  StoreOrder,
} from '../types/marketplace';

interface AdminDashboardPageProps {
  listings: MarketListing[];
  appSettings: AppSettings;
  onSettingsUpdated: (settings: AppSettings) => void;
  onListingDeleted: (id: string) => void;
  onToast: (message: string) => void;
}

type AdminTab = 'feedback' | 'orders' | 'settings';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  listings,
  appSettings,
  onSettingsUpdated,
  onListingDeleted,
  onToast,
}) => {
  const auth = useAuth();
  const [tab, setTab] = React.useState<AdminTab>('feedback');
  const [feedback, setFeedback] = React.useState<SiteFeedback[]>([]);
  const [orders, setOrders] = React.useState<StoreOrder[]>([]);
  const [loadingData, setLoadingData] = React.useState(false);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<'All' | FeedbackStatus>('All');

  // Password fallback login for creators who created email+password account
  const [showPasswordForm, setShowPasswordForm] = React.useState(false);
  const [pwEmail, setPwEmail] = React.useState('');
  const [pwPass, setPwPass] = React.useState('');
  const [pwSubmitting, setPwSubmitting] = React.useState(false);

  // Settings draft
  const [bannerDraft, setBannerDraft] = React.useState(appSettings.announcementBanner);
  const [allowListingsDraft, setAllowListingsDraft] = React.useState(
    appSettings.allowPublicListings
  );
  const [allowFeedbackDraft, setAllowFeedbackDraft] = React.useState(
    appSettings.allowFeedback
  );
  const [savingSettings, setSavingSettings] = React.useState(false);

  React.useEffect(() => {
    setBannerDraft(appSettings.announcementBanner);
    setAllowListingsDraft(appSettings.allowPublicListings);
    setAllowFeedbackDraft(appSettings.allowFeedback);
  }, [appSettings]);

  const loadAdminData = React.useCallback(async () => {
    if (!auth.isAdmin) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [fbData, ordData] = await Promise.all([
        fetchSiteFeedback(),
        fetchStoreOrders(),
      ]);
      setFeedback(fbData);
      setOrders(ordData);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Could not load admin tables. Check Supabase RLS policies.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [auth.isAdmin]);

  React.useEffect(() => {
    if (auth.isAdmin) {
      void loadAdminData();
    }
  }, [auth.isAdmin, loadAdminData]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSubmitting(true);
    try {
      await auth.signInWithPassword(pwEmail, pwPass);
    } finally {
      setPwSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: FeedbackStatus) => {
    try {
      await updateFeedbackStatus(id, nextStatus);
      setFeedback((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: nextStatus } : f))
      );
      onToast(`Marked as ${nextStatus}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    try {
      await deleteSiteFeedback(id);
      setFeedback((prev) => prev.filter((f) => f.id !== id));
      onToast('Feedback entry removed.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleRemoveListing = async (id: string) => {
    try {
      await deleteMarketListing(id);
      onListingDeleted(id);
      onToast('Listing deleted by Admin.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete listing.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await updateAppSettings({
        announcementBanner: bannerDraft,
        allowPublicListings: allowListingsDraft,
        allowFeedback: allowFeedbackDraft,
      });
      onSettingsUpdated(updated);
      onToast('Admin settings saved live.');
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : 'Could not save settings. Make sure app_settings table exists.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  if (!isAdminEmailConfigured()) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-amber-300 bg-amber-50 p-6 text-amber-950 shadow-card">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
          <div className="space-y-2">
            <h2 className="text-lg font-extrabold">Creator Gmail Not Configured Yet</h2>
            <p className="text-sm">
              Open <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">src/lib/adminConfig.ts</code> and replace{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">YOUR_ADMIN_EMAIL_HERE</code> with your exact creator Gmail (or set{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">VITE_ADMIN_EMAIL</code> in Vercel).
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!auth.user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-jasmine-300 bg-white p-7 text-center shadow-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-botanical-900 text-white">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-botanical-900">
          Creator Admin Dashboard
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Locked strictly to the website creator&apos;s Gmail. View design feedback, bug reports, buyer orders, and app settings.
        </p>

        {auth.authError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {auth.authError}
          </div>
        )}

        <button
          type="button"
          onClick={() => void auth.signInWithGoogle('open_admin')}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-botanical-900 px-4 py-3 text-sm font-bold text-white hover:bg-botanical-700"
        >
          <ShieldCheck className="h-4 w-4" />
          Sign in with Creator Google Account
        </button>

        <button
          type="button"
          onClick={() => setShowPasswordForm((prev) => !prev)}
          className="mt-3 text-xs font-semibold text-botanical-700 hover:underline"
        >
          {showPasswordForm ? 'Hide email/password login' : 'Use email & password instead'}
        </button>

        {showPasswordForm && (
          <form onSubmit={(e) => void handlePasswordLogin(e)} className="mt-4 space-y-2.5 text-left">
            <input
              type="email"
              required
              value={pwEmail}
              onChange={(e) => setPwEmail(e.target.value)}
              placeholder="Creator Gmail"
              className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              value={pwPass}
              onChange={(e) => setPwPass(e.target.value)}
              placeholder="Supabase Auth Password"
              className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={pwSubmitting}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-botanical-700 bg-jasmine-50 px-4 py-2 text-xs font-bold text-botanical-900"
            >
              {pwSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Sign In
            </button>
          </form>
        )}
      </div>
    );
  }

  if (!auth.isAdmin) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-red-200 bg-red-50 p-7 text-center shadow-card">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-700" />
        <h2 className="mt-3 text-xl font-extrabold text-red-900">
          Creator Access Only
        </h2>
        <p className="mt-2 text-sm text-red-800">
          You are signed in as <strong>{auth.user.email}</strong>, which does not match the creator account ({getConfiguredAdminEmail()}).
        </p>
        <button
          type="button"
          onClick={() => void auth.signOut()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-800"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    );
  }

  const openCount = feedback.filter((f) => f.status === 'Open').length;
  const progressCount = feedback.filter((f) => f.status === 'In Progress').length;
  const resolvedCount = feedback.filter((f) => f.status === 'Resolved').length;
  const avgRating =
    feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : '—';

  const visibleFeedback =
    statusFilter === 'All' ? feedback : feedback.filter((f) => f.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-botanical-900 p-5 text-white shadow-card">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            Creator Admin Mode &bull; {auth.user.email}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold">
            Website Feedback, Issues & Controls
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loadingData}
            onClick={() => void loadAdminData()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void auth.signOut()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </button>
        </div>
      </div>

      {dataError && (
        <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{dataError}</span>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase text-ink-muted">Open Issues</p>
          <p className="mt-1 text-2xl font-extrabold text-red-700">{openCount}</p>
        </div>
        <div className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase text-ink-muted">In Progress</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{progressCount}</p>
        </div>
        <div className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase text-ink-muted">Resolved</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{resolvedCount}</p>
        </div>
        <div className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase text-ink-muted">Avg Rating</p>
          <p className="mt-1 flex items-center gap-1 text-2xl font-extrabold text-botanical-900">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            {avgRating}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('feedback')}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'feedback'
              ? 'bg-botanical-900 text-white'
              : 'border border-jasmine-300 bg-white text-botanical-900'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Feedback & Bugs ({feedback.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'orders'
              ? 'bg-botanical-900 text-white'
              : 'border border-jasmine-300 bg-white text-botanical-900'
          }`}
        >
          <Package className="h-4 w-4" />
          Orders ({orders.length}) & Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'settings'
              ? 'bg-botanical-900 text-white'
              : 'border border-jasmine-300 bg-white text-botanical-900'
          }`}
        >
          <Settings className="h-4 w-4" />
          App Settings
        </button>
      </div>

      {tab === 'feedback' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Open', 'In Progress', 'Resolved'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  statusFilter === s
                    ? 'bg-amber-500 text-white'
                    : 'border border-jasmine-300 bg-white text-botanical-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {loadingData ? (
            <div className="rounded-2xl border border-jasmine-300 bg-white p-8 text-center text-sm text-ink-muted">
              Loading feedback…
            </div>
          ) : visibleFeedback.length === 0 ? (
            <div className="rounded-2xl border border-jasmine-300 bg-white p-8 text-center text-sm text-ink-muted">
              No feedback entries match this filter yet.
            </div>
          ) : (
            visibleFeedback.map((fb) => (
              <div
                key={fb.id}
                className="rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-botanical-900">
                        {fb.reviewerName}
                      </span>
                      <span className="rounded-full bg-jasmine-50 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                        {fb.reviewerRole}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        {fb.category}
                      </span>
                      <span className="text-[11px] font-semibold text-botanical-700">
                        {fb.pageSection}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      {fb.rating} / 5
                      <span className="ml-2 font-normal text-ink-subtle">
                        <Clock className="mr-1 inline h-3 w-3" />
                        {fb.createdAt ? new Date(fb.createdAt).toLocaleString() : '—'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteFeedback(fb.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    title="Delete feedback"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-botanical-900">
                  {fb.message}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(['Open', 'In Progress', 'Resolved'] as FeedbackStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void handleStatusChange(fb.id, st)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        fb.status === st
                          ? 'bg-botanical-900 text-white'
                          : 'border border-jasmine-300 bg-jasmine-50 text-botanical-900'
                      }`}
                    >
                      {fb.status === st && <CheckCircle2 className="h-3 w-3" />}
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
            <h3 className="text-base font-extrabold text-botanical-900">
              Buyer Orders ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <p className="text-xs text-ink-muted">No orders placed yet.</p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-jasmine-200 bg-jasmine-50/50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-botanical-900">
                    <span>{ord.buyerName} ({ord.region})</span>
                    <span>{formatINR(ord.totalAmount)}</span>
                  </div>
                  <p className="text-ink-muted">{ord.buyerEmail}</p>
                  <ul className="mt-1.5 space-y-0.5 text-ink-muted">
                    {ord.items.map((it, idx) => (
                      <li key={idx}>
                        {it.quantity} × {it.title} ({formatINR(it.price)})
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card">
            <h3 className="text-base font-extrabold text-botanical-900">
              Seller Listings Moderation ({listings.length})
            </h3>
            {listings.length === 0 ? (
              <p className="text-xs text-ink-muted">No seller-posted listings yet.</p>
            ) : (
              listings.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-jasmine-200 bg-jasmine-50/50 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-botanical-900">{l.title}</p>
                    <p className="text-ink-muted">
                      {l.sellerName} &bull; {l.village} &bull; {formatINR(l.price)}/{l.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveListing(l.id)}
                    className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                    title="Delete listing"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="max-w-xl space-y-4 rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card"
        >
          <h3 className="text-base font-extrabold text-botanical-900">
            App-Wide Creator Settings
          </h3>

          <div>
            <label className="mb-1 block text-xs font-bold text-botanical-900">
              Top Announcement Banner (leave blank to hide)
            </label>
            <input
              type="text"
              value={bannerDraft}
              onChange={(e) => setBannerDraft(e.target.value)}
              placeholder="e.g., Live SIP Demo • Morning pickups active 4:30 AM – 6:00 AM"
              className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center justify-between rounded-xl border border-jasmine-200 bg-jasmine-50/60 px-3.5 py-3 text-sm font-semibold text-botanical-900">
            <span>Allow sellers to post &ldquo;+ Add Listing&rdquo;</span>
            <input
              type="checkbox"
              checked={allowListingsDraft}
              onChange={(e) => setAllowListingsDraft(e.target.checked)}
              className="h-4 w-4 accent-botanical-900"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-jasmine-200 bg-jasmine-50/60 px-3.5 py-3 text-sm font-semibold text-botanical-900">
            <span>Allow visitors to submit feedback</span>
            <input
              type="checkbox"
              checked={allowFeedbackDraft}
              onChange={(e) => setAllowFeedbackDraft(e.target.checked)}
              className="h-4 w-4 accent-botanical-900"
            />
          </label>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-botanical-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-botanical-700 disabled:opacity-60"
          >
            {savingSettings && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Settings Live
          </button>
        </form>
      )}
    </div>
  );
};
