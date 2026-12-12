import { useEffect, useRef } from 'react';
import { X, Star, Clock, Plus, Minus } from 'lucide-react';

export function RestaurantMenuDialog({
  restaurant,
  onClose,
  getQty,
  onAddItem,
  onDecrementItem,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (restaurant && !dialog.open) {
      dialog.showModal();
    } else if (!restaurant && dialog.open) {
      dialog.close();
    }
  }, [restaurant]);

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
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="menu-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="menu-dialog"
    >
      {restaurant && (
        <>
          <div className="relative h-44 w-full shrink-0 overflow-hidden bg-surface-inverse">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-inverse via-surface-inverse/40 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${restaurant.name} menu`}
              className="absolute top-3 right-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-surface-inverse/80 text-surface-canvas transition-colors hover:bg-surface-inverse"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="absolute inset-x-5 bottom-4">
              <span className="inline-block rounded-[var(--radius-xs)] bg-brand-accent px-2.5 py-0.5 text-xs font-bold text-surface-inverse">
                {restaurant.offer}
              </span>
              <h1
                id="menu-dialog-title"
                className="mt-1.5 text-lg font-bold text-surface-canvas"
              >
                {restaurant.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-surface-canvas/85">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-brand-accent text-brand-accent" aria-hidden="true" />
                  {restaurant.rating}
                </span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
                  {restaurant.deliveryMinutes}
                </span>
                <span aria-hidden="true">•</span>
                <span>{restaurant.cuisines.join(', ')}</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-primary/70 dark:text-surface-canvas/70">
              Menu ({(restaurant.menu || [restaurant.featuredItem]).length} items)
            </h2>

            <ul className="mt-3 flex flex-col gap-3 list-none m-0 p-0">
              {(restaurant.menu || [restaurant.featuredItem]).map((dish) => {
                const qty = getQty(dish.id);
                return (
                  <li
                    key={dish.id}
                    className="flex items-start justify-between gap-4 rounded-[var(--radius-sm)] border border-ink-primary/10 p-4 dark:border-surface-canvas/15"
                  >
                    <div className="min-w-0 flex-1">
                      {dish.tag && (
                        <span className="inline-block rounded-[var(--radius-xs)] bg-ink-primary/5 px-2 py-0.5 text-[11px] font-bold text-brand-accent dark:bg-surface-canvas/10">
                          {dish.tag}
                        </span>
                      )}
                      <h3 className="mt-1 text-sm font-bold text-ink-primary dark:text-surface-canvas">
                        {dish.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-primary/70 dark:text-surface-canvas/70">
                        {dish.description}
                      </p>
                      <p className="mt-2 text-sm font-bold text-ink-primary dark:text-surface-canvas">
                        ${dish.price.toFixed(2)}
                      </p>
                    </div>

                    {!restaurant.isOpen ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[44px] shrink-0 cursor-not-allowed rounded-[var(--radius-xs)] border border-ink-primary/20 px-3 py-2 text-xs font-semibold text-ink-primary/60 dark:border-surface-canvas/20 dark:text-surface-canvas/60"
                      >
                        Closed
                      </button>
                    ) : qty > 0 ? (
                      <div
                        className="inline-flex shrink-0 items-center rounded-[var(--radius-xs)] bg-surface-inverse text-surface-canvas dark:border dark:border-surface-canvas/20"
                        role="group"
                        aria-label={`Quantity controls for ${dish.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => onDecrementItem(dish.id)}
                          aria-label={`Decrease ${dish.name} quantity`}
                          className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center hover:bg-ink-primary/80"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[24px] text-center text-sm font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAddItem({
                              id: dish.id,
                              name: dish.name,
                              source: restaurant.name,
                              price: dish.price,
                            })
                          }
                          aria-label={`Increase ${dish.name} quantity`}
                          className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center text-brand-accent hover:bg-ink-primary/80"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onAddItem({
                            id: dish.id,
                            name: dish.name,
                            source: restaurant.name,
                            price: dish.price,
                          })
                        }
                        aria-label={`Add ${dish.name} to cart for $${dish.price.toFixed(2)}`}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-[var(--radius-xs)] border border-ink-primary/25 px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:text-surface-canvas dark:hover:border-brand-accent dark:hover:bg-brand-accent dark:hover:text-surface-inverse"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </dialog>
  );
}
