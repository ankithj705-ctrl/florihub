import React from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isCreatorAdminEmail } from '../lib/adminConfig';
import { supabase } from '../lib/supabase';
import type { LoginReason, PendingAuthAction } from '../types/marketplace';

const PENDING_ACTION_KEY = 'florihub_pending_action_v1';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  authError: string | null;
  loginModalOpen: boolean;
  loginReason: LoginReason;
  pendingAction: PendingAuthAction;
  openLoginModal: (reason: LoginReason, nextAction?: PendingAuthAction) => void;
  closeLoginModal: () => void;
  clearPendingAction: () => void;
  signInWithGoogle: (nextAction?: PendingAuthAction) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

function readStoredPendingAction(): PendingAuthAction {
  try {
    const val = window.localStorage.getItem(PENDING_ACTION_KEY);
    if (val === 'cart_checkout' || val === 'add_listing' || val === 'open_admin') {
      return val;
    }
  } catch {
    return null;
  }
  return null;
}

function writeStoredPendingAction(action: PendingAuthAction): void {
  try {
    if (action) {
      window.localStorage.setItem(PENDING_ACTION_KEY, action);
    } else {
      window.localStorage.removeItem(PENDING_ACTION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = React.useState<Session | null>(null);
  const [authLoading, setAuthLoading] = React.useState(true);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = React.useState(false);
  const [loginReason, setLoginReason] = React.useState<LoginReason>('buy');
  const [pendingAction, setPendingAction] = React.useState<PendingAuthAction>(null);

  React.useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      if (data.session?.user) {
        const stored = readStoredPendingAction();
        if (stored) {
          setPendingAction(stored);
          writeStoredPendingAction(null);
        }
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      if (nextSession?.user) {
        setLoginModalOpen(false);
        const stored = readStoredPendingAction();
        if (stored) {
          setPendingAction(stored);
          writeStoredPendingAction(null);
        }
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const openLoginModal = React.useCallback(
    (reason: LoginReason, nextAction: PendingAuthAction = null) => {
      setAuthError(null);
      setLoginReason(reason);
      if (nextAction) {
        writeStoredPendingAction(nextAction);
      }
      setLoginModalOpen(true);
    },
    []
  );

  const closeLoginModal = React.useCallback(() => {
    setLoginModalOpen(false);
    setAuthError(null);
  }, []);

  const clearPendingAction = React.useCallback(() => {
    setPendingAction(null);
    writeStoredPendingAction(null);
  }, []);

  const signInWithGoogle = React.useCallback(async (nextAction?: PendingAuthAction) => {
    if (!supabase) {
      setAuthError('Supabase is not configured. Add env vars and redeploy.');
      return;
    }
    setAuthError(null);
    if (nextAction) {
      writeStoredPendingAction(nextAction);
    }
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      setAuthError(error.message);
    }
  }, []);

  const signInWithPassword = React.useCallback(
    async (email: string, password: string): Promise<boolean> => {
      if (!supabase) {
        setAuthError('Supabase is not configured.');
        return false;
      }
      setAuthError(null);
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
        return false;
      }
      return true;
    },
    []
  );

  const signOut = React.useCallback(async () => {
    if (!supabase) return;
    writeStoredPendingAction(null);
    setPendingAction(null);
    await supabase.auth.signOut();
  }, []);

  const user = session?.user ?? null;
  const isAdmin = isCreatorAdminEmail(user?.email);

  const value: AuthContextValue = {
    session,
    user,
    authLoading,
    isAdmin,
    authError,
    loginModalOpen,
    loginReason,
    pendingAction,
    openLoginModal,
    closeLoginModal,
    clearPendingAction,
    signInWithGoogle,
    signInWithPassword,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
