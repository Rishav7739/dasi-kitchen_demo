import { Plus, Minus, Clock } from 'lucide-react';

export function GroceryCard({ item, quantity, onAdd, onDecrement }) {
  return (
    <li
      className={`flex flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas p-3 transition-all duration-[var(--duration-instant)] dark:border-surface-canvas/15 dark:bg-ink-primary ${
        item.inStock ? 'hover:shadow-[var(--shadow-card)]' : 'opacity-65'
      }`}
    >
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-sm)] bg-surface-inverse/5">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-[var(--radius-xs)] bg-surface-inverse/90 px-2 py-1 text-xs font-bold text-surface-canvas">
            <Clock className="h-3 w-3 text-brand-accent" aria-hidden="true" />
            {item.deliveryMinutes}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-sm font-bold text-ink-primary dark:text-surface-canvas">
          {item.name}
        </h3>
        <p className="mt-1 truncate text-xs font-medium text-ink-primary/70 dark:text-surface-canvas/70">
          {item.unit}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-ink-primary dark:text-surface-canvas">
          ${item.price.toFixed(2)}
        </span>

        {!item.inStock ? (
          <button
            type="button"
            disabled
            className="min-h-[44px] cursor-not-allowed rounded-[var(--radius-xs)] border border-ink-primary/20 px-3 py-2 text-xs font-semibold text-ink-primary/60 dark:border-surface-canvas/20 dark:text-surface-canvas/60"
          >
            Out of stock
          </button>
        ) : quantity > 0 ? (
          <div
            className="inline-flex items-center rounded-[var(--radius-xs)] bg-surface-inverse text-surface-canvas dark:border dark:border-surface-canvas/20"
            role="group"
            aria-label={`Quantity controls for ${item.name}`}
          >
            <button
              type="button"
              onClick={() => onDecrement(item.id)}
              aria-label={`Decrease ${item.name} quantity`}
              className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center rounded-l-[var(--radius-xs)] text-surface-canvas hover:bg-ink-primary/80"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[24px] text-center text-sm font-bold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                onAdd({
                  id: item.id,
                  name: item.name,
                  source: 'Dasi Express Groceries',
                  price: item.price,
                })
              }
              aria-label={`Increase ${item.name} quantity`}
              className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center rounded-r-[var(--radius-xs)] text-brand-accent hover:bg-ink-primary/80"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              onAdd({
                id: item.id,
                name: item.name,
                source: 'Dasi Express Groceries',
                price: item.price,
              })
            }
            aria-label={`Add ${item.name} to cart for $${item.price.toFixed(2)}`}
            className="inline-flex min-h-[44px] min-w-[84px] items-center justify-center gap-1 rounded-[var(--radius-xs)] border border-ink-primary/25 bg-surface-canvas px-3 py-2 text-sm font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:bg-surface-inverse dark:text-surface-canvas dark:hover:border-brand-accent dark:hover:bg-brand-accent dark:hover:text-surface-inverse"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        )}
      </div>
    </li>
  );
}
