import React from 'react';
import {
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  ShoppingCart,
  Store,
  Layers,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type StoreViewMode = 'store' | 'classic' | 'admin';

interface StoreToolbarProps {
  storeView: StoreViewMode;
  cartCount: number;
  announcementBanner: string;
  onChangeView: (view: StoreViewMode) => void;
  onOpenAddListing: () => void;
  onOpenCart: () => void;
  onOpenFeedback: () => void;
}

export const StoreToolbar: React.FC<StoreToolbarProps> = ({
  storeView,
  cartCount,
  announcementBanner,
  onChangeView,
  onOpenAddListing,
  onOpenCart,
  onOpenFeedback,
}) => {
  const auth = useAuth();
  const displayName =
    (auth.user?.user_metadata?.full_name as string | undefined) ||
    auth.user?.email?.split('@')[0] ||
    'Account';

  return (
    <div className="mb-5 space-y-2.5">
      {announcementBanner && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-900 sm:text-sm">
          {announcementBanner}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-jasmine-300 bg-white px-3 py-2.5 shadow-card sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeView('store')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              storeView === 'store'
                ? 'bg-botanical-900 text-white'
                : 'bg-jasmine-50 text-botanical-900 hover:bg-jasmine-200'
            }`}
          >
            <Store className="h-4 w-4" />
            Flower Store
          </button>

          <button
            type="button"
            onClick={() => onChangeView('classic')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              storeView === 'classic'
                ? 'bg-botanical-900 text-white'
                : 'bg-jasmine-50 text-botanical-900 hover:bg-jasmine-200'
            }`}
          >
            <Layers className="h-4 w-4" />
            Portals
          </button>

          <button
            type="button"
            onClick={onOpenAddListing}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-amber-600 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Sell / Add Listing
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-jasmine-300 bg-jasmine-50 px-3 py-1.5 text-xs font-bold text-botanical-900 transition-colors hover:border-botanical-500 sm:text-sm"
            aria-label="Open shopping cart"
          >
            <ShoppingCart className="h-4 w-4 text-botanical-700" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[11px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-jasmine-300 bg-white px-3 py-1.5 text-xs font-semibold text-botanical-900 transition-colors hover:border-botanical-500"
          >
            <MessageSquare className="h-4 w-4 text-botanical-700" />
            <span className="hidden sm:inline">Feedback</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('admin')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              storeView === 'admin'
                ? 'border-botanical-900 bg-botanical-900 text-white'
                : 'border-jasmine-300 bg-white text-botanical-900 hover:border-botanical-500'
            }`}
            title="Creator Admin Dashboard"
          >
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </button>

          {auth.user ? (
            <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 pl-2.5 pr-1 py-1">
              <User className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="max-w-[90px] truncate text-xs font-bold text-emerald-900">
                {displayName}
              </span>
              <button
                type="button"
                onClick={() => void auth.signOut()}
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-white px-2 text-[11px] font-bold text-red-700 hover:bg-red-50"
                title="Sign out"
              >
                <LogOut className="h-3 w-3" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => auth.openLoginModal('buy', null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-botanical-700 bg-white px-3 py-1.5 text-xs font-bold text-botanical-900 hover:bg-jasmine-50"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
