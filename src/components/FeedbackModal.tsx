import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Loader2, Star, X } from 'lucide-react';
import { submitSiteFeedback } from '../services/marketplaceService';
import type { FeedbackCategory } from '../types/marketplace';

interface FeedbackModalProps {
  open: boolean;
  allowFeedback: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

const CATEGORIES: FeedbackCategory[] = [
  'Website Design',
  'Bug / Issue',
  'Feature Idea',
  'Other',
];

const SCREENS = [
  'Overall App',
  'Flower Store & Cart',
  'Add Listing / Seller Flow',
  'Grower Portal',
  'Buyers & Stalls',
  'Dispatch Board',
  'GI Settlement Slip',
  'Mobile Layout',
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  allowFeedback,
  onClose,
  onSubmitted,
}) => {
  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState('Customer');
  const [category, setCategory] = React.useState<FeedbackCategory>('Website Design');
  const [rating, setRating] = React.useState(5);
  const [pageSection, setPageSection] = React.useState('Overall App');
  const [message, setMessage] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) {
      setDone(false);
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !message.trim()) {
      setError('Please enter your name and feedback message.');
      return;
    }
    setSending(true);
    try {
      await submitSiteFeedback({
        reviewerName: name,
        reviewerRole: role,
        category,
        rating,
        pageSection,
        message,
      });
      setMessage('');
      setDone(true);
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send feedback.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-jasmine-300 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-botanical-900">
                  Website Feedback & Issues
                </h2>
                <p className="text-xs text-ink-muted">
                  Report design suggestions or bugs — visible only to the FloriHub creator.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-ink-muted hover:bg-jasmine-50"
                aria-label="Close feedback modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!allowFeedback ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                Feedback submissions are currently paused by the creator.
              </div>
            ) : done ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="mt-3 text-lg font-extrabold text-botanical-900">
                  Thank you for your feedback!
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Your note has been saved privately for the FloriHub team to review.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 rounded-xl bg-botanical-900 px-5 py-2.5 text-sm font-bold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-botanical-900">
                    How is the website design & experience?
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="rounded-lg p-1 hover:bg-jasmine-50"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-7 w-7 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-ink-muted">{rating} / 5</span>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-botanical-900">
                    Category
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                          category === cat
                            ? 'bg-botanical-900 text-white'
                            : 'border border-jasmine-300 bg-jasmine-50 text-botanical-900'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-botanical-900">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Asha"
                      className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-botanical-900">
                      Your Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Customer">Customer / Buyer</option>
                      <option value="Grower / Seller">Grower / Seller</option>
                      <option value="Tester / Judge">Tester / Judge</option>
                      <option value="Student">Student</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Which screen is this about?
                  </label>
                  <select
                    value={pageSection}
                    onChange={(e) => setPageSection(e.target.value)}
                    className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                  >
                    {SCREENS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Details / Suggestions *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share what looked great, what felt confusing, or any bug you spotted..."
                    className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-jasmine-300 px-4 py-2.5 text-sm font-bold text-botanical-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-botanical-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-botanical-700 disabled:opacity-60"
                  >
                    {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Send Feedback
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
