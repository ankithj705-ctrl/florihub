import React from 'react';
import { Check, Copy, MessageCircle, X } from 'lucide-react';

interface WhatsAppModalProps {
  open: boolean;
  title: string;
  recipientLabel: string;
  message: string;
  onClose: () => void;
  onCopied?: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  open,
  title,
  recipientLabel,
  message,
  onClose,
  onCopied,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopied?.();
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-botanical-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-jasmine-300 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-jasmine-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-botanical-100 text-botanical-800">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 id="wa-modal-title" className="text-base font-bold text-botanical-900">
                {title}
              </h3>
              <p className="text-xs text-ink-muted">Simulated alert to {recipientLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-jasmine-200 hover:text-ink"
            aria-label="Close alert preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="rounded-xl border border-botanical-200 bg-botanical-50/70 p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-botanical-700">
              WhatsApp Message Preview (English + Kannada)
            </p>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink lang-kn">
              {message}
            </pre>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-jasmine-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-jasmine-100"
            >
              Done
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl bg-botanical-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-botanical-700"
            >
              {copied ? <Check className="h-4 w-4 text-marigold-300" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy WhatsApp Text'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
