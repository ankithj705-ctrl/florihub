import React from 'react';
import { motion } from 'motion/react';
import { Flower2, Lock, MessageSquare, RefreshCw, ShieldAlert } from 'lucide-react';

interface FooterProps {
  onRefreshLiveData: () => void;
  isConfigured: boolean;
  syncing: boolean;
  onOpenFeedback?: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onRefreshLiveData,
  isConfigured,
  syncing,
  onOpenFeedback,
  onOpenAdmin,
}) => {
  return (
    <footer className="mt-10 border-t border-jasmine-300 bg-jasmine-200/60 pb-20 md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-botanical-900 sm:text-sm">
            <Flower2 className="h-4 w-4 shrink-0 text-botanical-700" />
            <span>FloriHub &bull; Team Spark, Sahyadri College of Engineering &amp; Management</span>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-muted sm:text-xs">
            SIP Project &bull; Grounded in our December 4, 2026 field visit to Car Street Flower Market, Mangalore.{' '}
            {isConfigured
              ? 'Synced live with Supabase Postgres + Realtime across devices.'
              : 'Waiting for Supabase env vars in .env.local.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenFeedback && (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-jasmine-400 bg-white px-3.5 py-2 text-xs font-semibold text-botanical-900 hover:border-botanical-500"
            >
              <MessageSquare className="h-3.5 w-3.5 text-botanical-700" />
              Feedback
            </button>
          )}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-jasmine-400 bg-botanical-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-botanical-700"
            >
              <Lock className="h-3.5 w-3.5" />
              Creator Admin
            </button>
          )}
          <span
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-jasmine-300 bg-jasmine-50 px-3 text-[11px] font-semibold text-ink-subtle"
            title="Destructive table wipe is disabled when connected to Supabase"
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-botanical-700" />
            Reset disabled (Live DB protected)
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={syncing || !isConfigured}
            onClick={onRefreshLiveData}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-jasmine-400 bg-white px-3.5 py-2 text-xs font-semibold text-botanical-900 transition-colors hover:border-botanical-500 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing…' : 'Refresh Live Data'}
          </motion.button>
        </div>
      </div>
    </footer>
  );
};
