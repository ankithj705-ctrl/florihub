import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  LogIn,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/catalog';
import { getFlowerFallbackSvg, sanitizeImageUrl } from '../data/productImages';
import { createStoreOrder } from '../services/marketplaceService';
import type { DataRegion } from '../types/florihub';

interface CartDrawerProps {
  defaultRegion: DataRegion;
  onOrderPlaced: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  defaultRegion,
  onOrderPlaced,
}) => {
  const cart = useCart();
  const auth = useAuth();
  const [region, setRegion] = React.useState<DataRegion>(defaultRegion);
  const [placing, setPlacing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmedId, setConfirmedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRegion(defaultRegion);
  }, [defaultRegion]);

  React.useEffect(() => {
    if (!cart.isDrawerOpen) {
      setError(null);
      setConfirmedId(null);
    }
  }, [cart.isDrawerOpen]);

  const handleCheckout = async () => {
    setError(null);
    if (cart.items.length === 0) return;

    if (!auth.user) {
      auth.openLoginModal('buy', 'cart_checkout');
      return;
    }

    setPlacing(true);
    try {
      const buyerName =
        (auth.user.user_metadata?.full_name as string | undefined) ||
        auth.user.email?.split('@')[0] ||
        'FloriHub Buyer';
      const order = await createStoreOrder({
        buyerId: auth.user.id,
        buyerName,
        buyerEmail: auth.user.email ?? '',
        items: cart.items.map((item) => ({
          productId: item.productId,
          title: item.title,
          quantity: item.quantity,
          price: item.price,
          unit: item.unit,
          sellerName: item.sellerName,
        })),
        totalAmount: cart.subtotal,
        region,
      });
      cart.clearCart();
      setConfirmedId(order.id);
      onOrderPlaced(order.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not place order. Make sure the store_orders table exists in Supabase.'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <AnimatePresence>
      {cart.isDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={cart.closeDrawer}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-jasmine-300 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-botanical-700" />
                <h2 className="text-lg font-extrabold text-botanical-900">
                  Your Flower Cart ({cart.totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={cart.closeDrawer}
                className="rounded-xl p-2 text-ink-muted hover:bg-jasmine-50"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {confirmedId ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle2 className="h-14 w-14 text-emerald-600" />
                  <h3 className="mt-3 text-xl font-extrabold text-botanical-900">
                    Order Confirmed!
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted">
                    Saved under your Google account ({auth.user?.email}).
                  </p>
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900">
                    Order ID: {confirmedId.slice(0, 8).toUpperCase()}
                  </div>
                  <button
                    type="button"
                    onClick={cart.closeDrawer}
                    className="mt-6 rounded-xl bg-botanical-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-botanical-700"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : cart.items.length === 0 ? (
                <div className="py-12 text-center">
                  <ShoppingCart className="mx-auto h-10 w-10 text-jasmine-400" />
                  <p className="mt-3 text-sm font-bold text-botanical-900">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Add Udupi Mallige, Jajji, Marigold, or Garlands to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.items.map((item) => {
                    const fallback = getFlowerFallbackSvg(item.flowerType);
                    const imgSrc = sanitizeImageUrl(item.imageUrl) || fallback;
                    return (
                      <div
                        key={item.productId}
                        className="flex gap-3 rounded-2xl border border-jasmine-300 bg-jasmine-50/50 p-3"
                      >
                        <img
                          src={imgSrc}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.src = fallback;
                          }}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-botanical-900">
                              {item.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => cart.removeItem(item.productId)}
                              className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-[11px] text-ink-muted">
                            {item.village} &bull; {item.sellerName}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-extrabold text-botanical-900">
                              {formatINR(item.price)} / {item.unit}
                            </span>
                            <div className="inline-flex items-center gap-1 rounded-lg border border-jasmine-300 bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  cart.updateQuantity(item.productId, item.quantity - 1)
                                }
                                className="rounded-md p-1 hover:bg-jasmine-50"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[24px] text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  cart.updateQuantity(item.productId, item.quantity + 1)
                                }
                                className="rounded-md p-1 hover:bg-jasmine-50"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.items.length > 0 && !confirmedId && (
              <div className="space-y-3 border-t border-jasmine-300 bg-jasmine-50/70 p-5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="cart-region" className="font-bold text-botanical-900">
                    Delivery Hub
                  </label>
                  <select
                    id="cart-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value as DataRegion)}
                    className="rounded-lg border border-jasmine-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-botanical-900"
                  >
                    <option value="udupi">Udupi (Shankarapura Belt)</option>
                    <option value="mangalore">Mangalore (Car Street Hub)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-base font-extrabold text-botanical-900">
                  <span>Order Total</span>
                  <span>{formatINR(cart.subtotal)}</span>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={placing}
                  onClick={() => void handleCheckout()}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-botanical-900 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-botanical-700 disabled:opacity-60"
                >
                  {placing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Placing Order…
                    </>
                  ) : auth.user ? (
                    <span>Place Order Now ({formatINR(cart.subtotal)})</span>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      <span>Sign in with Google to Order</span>
                    </>
                  )}
                </button>
                {!auth.user && (
                  <p className="text-center text-[11px] text-ink-subtle">
                    Your cart stays saved when Google Sign-In completes.
                  </p>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
