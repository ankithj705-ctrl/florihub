import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  React.useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 3600);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 md:bottom-5 md:left-auto md:right-5 md:max-w-sm">
      <div className="flex items-start gap-2.5 rounded-xl border border-botanical-700 bg-botanical-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-marigold-400" />
        <span className="leading-snug">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 rounded p-0.5 text-botanical-200 hover:bg-botanical-800 hover:text-white"
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
