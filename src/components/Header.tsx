import React from 'react';
import { motion } from 'motion/react';
import {
  ClipboardList,
  Flower2,
  Home,
  Languages,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  UserCheck,
} from 'lucide-react';
import { REGION_OPTIONS } from '../data/catalog';
import { DemoRole, Language, PageId, RegionFilter } from '../types/florihub';

interface HeaderProps {
  activePage: PageId;
  activeRole: DemoRole;
  language: Language;
  selectedRegion: RegionFilter;
  isLiveConnected: boolean;
  syncing: boolean;
  onRegionChange: (region: RegionFilter) => void;
  onLanguageChange: (lang: Language) => void;
  onRefreshLiveData: () => void;
  onNavigate: (page: PageId, role?: DemoRole) => void;
  onRoleChange: (role: DemoRole) => void;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'grower', label: 'Grower Portal', shortLabel: 'Grower', icon: Flower2 },
  { id: 'buyer', label: 'Buyer & Stalls', shortLabel: 'Buyers', icon: ShoppingBag },
  { id: 'dispatch', label: 'Auto-Dispatch', shortLabel: 'Dispatch', icon: Truck },
  { id: 'settlements', label: 'Settlements & GI Slip', shortLabel: 'GI Slip', icon: ClipboardList },
];

const ROLES: {
  id: DemoRole;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'grower', label: 'Grower', icon: Flower2 },
  { id: 'buyer', label: 'Bulk Buyer', icon: ShoppingBag },
  { id: 'seller', label: 'Stall Seller', icon: Store },
  { id: 'association', label: 'Dispatch Lead', icon: Truck },
  { id: 'export', label: 'Export Desk', icon: Sparkles },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  activeRole,
  language,
  selectedRegion,
  isLiveConnected,
  syncing,
  onRegionChange,
  onLanguageChange,
  onRefreshLiveData,
  onNavigate,
  onRoleChange,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-jasmine-300 bg-jasmine-50/95 backdrop-blur-md">
      {/* Main Nav Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onNavigate('home', 'overview')}
          className="group flex min-h-[44px] min-w-0 items-center gap-2 text-left focus-visible:rounded-lg sm:gap-2.5"
          aria-label="FloriHub Home"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-botanical-800 text-marigold-300 shadow-sm transition-transform group-hover:scale-105">
            <Flower2 className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-base font-extrabold tracking-tight text-botanical-900 sm:text-lg">
                FloriHub
              </span>
              <span
                className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline-flex ${
                  isLiveConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isLiveConnected ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                />
                {isLiveConnected ? 'Live' : 'Offline'}
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-ink-muted">
              Tulunadu Collective
            </p>
          </div>
        </motion.button>

        {/* Desktop Nav Links (md and up) */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate(item.id)}
                className={`relative flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors lg:px-3 lg:text-sm ${
                  isActive
                    ? 'text-white'
                    : 'text-ink-muted hover:bg-botanical-50 hover:text-botanical-900'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-top-nav-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-botanical-800 shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 hidden xl:inline">{item.label}</span>
                <span className="relative z-10 xl:hidden">{item.shortLabel}</span>
              </motion.button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Desktop Region Selector Dropdown */}
          <label className="hidden items-center gap-1.5 rounded-xl border border-botanical-200 bg-white px-2.5 py-1 shadow-sm transition-colors hover:border-botanical-400 md:flex">
            <MapPin className="h-4 w-4 shrink-0 text-marigold-600" />
            <span className="sr-only">Select region</span>
            <select
              value={selectedRegion}
              onChange={(e) => onRegionChange(e.target.value as RegionFilter)}
              aria-label="Select region"
              className="min-h-[34px] max-w-[185px] cursor-pointer bg-transparent pr-1 text-xs font-bold text-botanical-900 focus:outline-none lg:max-w-none"
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {/* Compact Language Toggle (mobile) */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onLanguageChange(language === 'en' ? 'kn' : 'en')}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-jasmine-300 bg-white px-2.5 text-xs font-bold text-botanical-900 transition-colors hover:border-botanical-400 hover:bg-botanical-50 md:hidden"
            aria-label={language === 'en' ? 'Switch to Kannada' : 'Switch to English'}
            title={language === 'en' ? 'ಕನ್ನಡ' : 'English'}
          >
            <Languages className="h-4 w-4 text-botanical-700" />
            <span className="lang-kn">{language === 'en' ? 'ಕ' : 'EN'}</span>
          </motion.button>

          {/* Compact Refresh Live Data Icon Button (mobile only) */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={syncing}
            onClick={onRefreshLiveData}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-jasmine-300 bg-white text-botanical-800 transition-colors hover:border-botanical-400 disabled:opacity-50 md:hidden"
            aria-label="Refresh live Supabase data"
            title="Refresh live Supabase data"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          </motion.button>
        </div>
      </div>

      {/* Mobile Region Selector Bar (< md) */}
      <div className="border-t border-jasmine-200 bg-botanical-50 px-3 py-1.5 md:hidden">
        <label className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-botanical-200 bg-white px-3 shadow-sm">
          <MapPin className="h-4 w-4 shrink-0 text-marigold-600" />
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-botanical-700">
            Region:
          </span>
          <select
            value={selectedRegion}
            onChange={(e) => onRegionChange(e.target.value as RegionFilter)}
            aria-label="Select region"
            className="min-h-[42px] w-full min-w-0 flex-1 bg-transparent text-xs font-extrabold text-botanical-900 focus:outline-none"
          >
            {REGION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Instant Demo Role Switcher Strip */}
      <div className="border-t border-jasmine-300/80 bg-botanical-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-1.5 sm:px-6 clean-scroll">
          <div className="flex shrink-0 items-center gap-1.5 pr-1 text-[11px] font-bold uppercase tracking-wider text-marigold-300">
            <UserCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Demo Role:</span>
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label="Demo role switcher">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const selected = activeRole === role.id;
              return (
                <motion.button
                  key={role.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onRoleChange(role.id)}
                  className={`relative flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[36px] ${
                    selected
                      ? 'text-botanical-950'
                      : 'bg-botanical-800/80 text-botanical-100 hover:bg-botanical-700'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="demo-role-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-marigold-400 shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{role.label}</span>
                </motion.button>
              );
            })}
          </div>
          <span className="ml-auto hidden shrink-0 text-[11px] text-botanical-200 xl:inline">
            Supabase Realtime &bull; ₹0 Hidden Fee
          </span>
        </div>
      </div>
    </header>
  );
};
