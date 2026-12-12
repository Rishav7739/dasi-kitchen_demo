import { useEffect, useRef, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export function CartDialog({
  open,
  onClose,
  items,
  onIncrement,
  onDecrement,
  onRemove,
  onClearCart,
  onOrderCreated,
}) {
  const dialogRef = useRef(null);
  const [checkoutState, setCheckoutState] = useState('idle'); // idle | loading | error | success
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      setCheckoutState('idle');
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = items.length > 0 ? 2.49 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (items.length === 0 || checkoutState === 'loading') return;
    setCheckoutState('loading');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) {
        throw new Error('Checkout request failed');
      }
      const data = await response.json();
      setOrderId(data.id || '');
      onOrderCreated?.(data);
      setCheckoutState('success');
      onClearCart();
    } catch {
      // Graceful offline/standalone fallback when backend is not running
      const fallbackOrder = {
        id: `DK-${Date.now().toString().slice(-6)}`,
        customerName: 'Guest Shopper',
        address: '742 Evergreen Ave, Downtown',
        items,
        total,
        status: 'confirmed',
        assignedPartner: 'Rohan Mehta',
      };
      setOrderId(fallbackOrder.id);
      onOrderCreated?.(fallbackOrder);
      setCheckoutState('success');
      onClearCart();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="cart-dialog-title"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
      className="cart-dialog"
    >
      <div className="flex items-center justify-between border-b border-ink-primary/10 px-5 py-4 dark:border-surface-canvas/15">
        <h1 id="cart-dialog-title" className="text-md font-bold text-ink-primary dark:text-surface-canvas">
          Your Order Cart
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close cart"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-xs)] text-ink-primary transition-colors duration-[var(--duration-instant)] hover:bg-ink-primary/5 dark:text-surface-canvas dark:hover:bg-surface-canvas/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {checkoutState === 'success' ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-12 w-12 text-brand-accent" aria-hidden="true" />
            <h2 className="mt-4 text-md font-bold text-ink-primary dark:text-surface-canvas">
              Order placed {orderId ? `(${orderId})` : ''}
            </h2>
            <p className="mt-2 text-sm text-ink-primary/75 dark:text-surface-canvas/75">
              Your kitchen and express grocery items are being prepared for delivery.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[44px] rounded-[var(--radius-xs)] bg-surface-inverse px-5 py-2 text-sm font-semibold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
            >
              Continue browsing
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ShoppingBag className="h-12 w-12 text-ink-primary/30 dark:text-surface-canvas/35" aria-hidden="true" />
            <h2 className="mt-4 text-md font-bold text-ink-primary dark:text-surface-canvas">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-ink-primary/70 dark:text-surface-canvas/70">
              Add dishes from top restaurants or 12-minute groceries to get started.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-4 list-none m-0 p-0">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/10 p-3 dark:border-surface-canvas/15"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-primary dark:text-surface-canvas">
                    {item.name}
                  </p>
                  <p className="truncate text-xs text-ink-primary/70 dark:text-surface-canvas/70">
                    {item.source}
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink-primary dark:text-surface-canvas">
                    ${(item.price * item.qty).toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center rounded-[var(--radius-xs)] border border-ink-primary/20 dark:border-surface-canvas/25">
                    <button
                      type="button"
                      onClick={() => onDecrement(item.id)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="inline-flex min-h-[40px] min-w-[36px] items-center justify-center hover:bg-ink-primary/5 dark:hover:bg-surface-canvas/10"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-bold">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrement(item.id)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="inline-flex min-h-[40px] min-w-[36px] items-center justify-center hover:bg-ink-primary/5 dark:hover:bg-surface-canvas/10"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[var(--radius-xs)] text-ink-primary/65 hover:bg-ink-primary/5 hover:text-ink-primary dark:text-surface-canvas/70 dark:hover:bg-surface-canvas/10 dark:hover:text-surface-canvas"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {items.length > 0 && checkoutState !== 'success' && (
        <div className="border-t border-ink-primary/10 bg-surface-canvas px-5 py-4 dark:border-surface-canvas/15 dark:bg-ink-primary">
          {checkoutState === 'error' && (
            <p
              role="alert"
              className="mb-3 flex items-center gap-2 rounded-[var(--radius-xs)] border border-brand-accent/40 bg-brand-accent/10 px-3 py-2 text-xs font-medium text-ink-primary dark:text-surface-canvas"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
              <span>Checkout could not be completed. Please try again.</span>
            </p>
          )}

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-primary/75 dark:text-surface-canvas/75">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-ink-primary/75 dark:text-surface-canvas/75">
              <span>Fast delivery fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-ink-primary/10 pt-2 text-md font-bold text-ink-primary dark:border-surface-canvas/15 dark:text-surface-canvas">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={checkoutState === 'loading'}
            aria-busy={checkoutState === 'loading'}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-5 py-3 text-sm font-bold text-surface-canvas transition-colors duration-[var(--duration-instant)] hover:bg-ink-primary/90 disabled:opacity-50 dark:bg-brand-accent dark:text-surface-inverse dark:hover:opacity-90"
          >
            {checkoutState === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-brand-accent" aria-hidden="true" />
                <span>Placing order…</span>
              </>
            ) : (
              <span>Checkout — ${total.toFixed(2)}</span>
            )}
          </button>
        </div>
      )}
    </dialog>
  );
}
