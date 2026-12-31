import React from 'react';
import { motion } from 'motion/react';
import { Trash2 } from 'lucide-react';

interface InlineConfirmDeleteProps {
  label?: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
}

export const InlineConfirmDelete: React.FC<InlineConfirmDeleteProps> = ({
  label = 'Remove',
  confirmLabel = 'Confirm Delete',
  onConfirm,
  disabled = false,
}) => {
  const [confirming, setConfirming] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!confirming) return;
    const t = window.setTimeout(() => setConfirming(false), 4500);
    return () => window.clearTimeout(t);
  }, [confirming]);

  if (!confirming) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        disabled={disabled || busy}
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
        aria-label={label}
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>{label}</span>
      </motion.button>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-red-300 bg-red-50 p-1">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setConfirming(false);
          }
        }}
        className="min-h-[38px] rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-red-700 disabled:opacity-60"
      >
        {busy ? 'Deleting…' : confirmLabel}
      </motion.button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setConfirming(false)}
        className="min-h-[38px] rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-jasmine-200"
      >
        Cancel
      </button>
    </div>
  );
};
