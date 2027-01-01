import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Loader2, ShieldCheck, ShoppingBag, Store, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const GoogleLoginModal: React.FC = () => {
  const {
    loginModalOpen,
    loginReason,
    authError,
    closeLoginModal,
    signInWithGoogle,
  } = useAuth();
  const [submitting, setSubmitting] = React.useState(false);

  const meta =
    loginReason === 'sell'
      ? {
          title: 'Sign in to Become a Seller',
          desc: 'Continue with your Google account to post flower listings, upload product photos, and manage your own stock.',
          icon: Store,
        }
      : loginReason === 'admin'
        ? {
            title: 'Creator Admin Sign-In',
            desc: 'Sign in with the creator Gmail account to view website design feedback, issues, orders, and app settings.',
            icon: ShieldCheck,
          }
        : {
            title: 'Sign in to Place Your Order',
            desc: 'Continue with your Google account to confirm your order and keep your cart & receipts linked safely.',
            icon: ShoppingBag,
          };

  const Icon = meta.icon;

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {loginModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={closeLoginModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="w-full max-w-md rounded-3xl border border-jasmine-300 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-botanical-900 text-white">
                <Icon className="h-6 w-6" />
              </div>
              <button
                type="button"
                onClick={closeLoginModal}
                className="rounded-xl p-2 text-ink-muted hover:bg-jasmine-50"
                aria-label="Close login modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-botanical-900">{meta.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{meta.desc}</p>

            {authError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogle()}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-800 shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin text-botanical-700" />
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 2.9 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M3.2 7.3l3.2 2.3C7.3 7.5 9.5 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 2.9 14.6 2 12 2 8.2 2 4.9 4.2 3.2 7.3z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 22c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.9 19.8 8.2 22 12 22z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.6 12.2c0-.7-.1-1.2-.2-1.7H12v3.9h5.5c-.3 1.3-1.1 2.4-2.1 3.1l3 2.4c1.8-1.7 3.2-4.2 3.2-7.7z"
                  />
                </svg>
              )}
              <span>{submitting ? 'Redirecting to Google…' : 'Continue with Google'}</span>
            </button>

            <p className="mt-4 text-center text-[11px] text-ink-subtle">
              Browsing prices and flowers is free. Login is only needed to buy, sell, or access Creator Admin.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
