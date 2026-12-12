import { useState } from 'react';
import { Star, Clock, Plus, Check, Loader2, UtensilsCrossed } from 'lucide-react';

export function RestaurantCard({ restaurant, quantityInCart, onAddItem, onOpenMenu }) {
  const [adding, setAdding] = useState(false);
  const { featuredItem } = restaurant;

  const handleAdd = () => {
    if (!restaurant.isOpen || adding) return;
    setAdding(true);
    setTimeout(() => {
      onAddItem({
        id: featuredItem.id,
        name: featuredItem.name,
        source: restaurant.name,
        price: featuredItem.price,
      });
      setAdding(false);
    }, 180);
  };

  return (
    <li
      className={`group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas transition-all duration-[var(--duration-instant)] dark:border-surface-canvas/15 dark:bg-ink-primary ${
        restaurant.isOpen
          ? 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]'
          : 'opacity-65'
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-inverse/5">
        <img
          src={restaurant.image}
          alt={`${restaurant.name} — ${featuredItem.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[var(--duration-fast)] group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface-inverse/85 via-surface-inverse/35 to-transparent px-4 pt-8 pb-3">
          <span className="inline-block rounded-[var(--radius-xs)] bg-surface-inverse/90 px-2.5 py-1 text-xs font-bold tracking-wide text-brand-accent">
            {restaurant.offer}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-md font-bold text-ink-primary dark:text-surface-canvas">
              {restaurant.name}
            </h3>
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-xs)] bg-surface-inverse px-2 py-1 text-xs font-bold text-surface-canvas dark:border dark:border-surface-canvas/20"
              aria-label={`Rated ${restaurant.rating} out of 5`}
            >
              <Star className="h-3.5 w-3.5 fill-brand-accent text-brand-accent" aria-hidden="true" />
              {restaurant.rating}
            </span>
          </div>

          <p className="mt-1 truncate text-xs font-medium text-ink-primary/70 dark:text-surface-canvas/70">
            {restaurant.cuisines.join(' • ')}
          </p>

          <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-ink-primary/80 dark:text-surface-canvas/85">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
              {restaurant.deliveryMinutes}
            </span>
            <span aria-hidden="true">•</span>
            <span>{restaurant.priceForTwo} for two</span>
          </div>
        </div>

        <div className="border-t border-ink-primary/10 pt-3 dark:border-surface-canvas/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink-primary dark:text-surface-canvas">
                {featuredItem.name}
              </p>
              <p className="text-xs font-bold text-ink-primary dark:text-surface-canvas">
                ${featuredItem.price.toFixed(2)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">

            <button
              type="button"
              onClick={() => onOpenMenu?.(restaurant)}
              aria-label={`View full menu for ${restaurant.name}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas px-3 py-2 text-xs font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/20 dark:bg-surface-inverse dark:text-surface-canvas dark:hover:border-brand-accent"
            >
              <UtensilsCrossed className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!restaurant.isOpen || adding}
              aria-busy={adding}
              aria-label={
                restaurant.isOpen
                  ? `Add ${featuredItem.name} from ${restaurant.name} to cart for $${featuredItem.price.toFixed(2)}`
                  : `${restaurant.name} is currently closed`
              }
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-xs)] px-4 py-2 text-sm font-semibold transition-all duration-[var(--duration-instant)] ${
                !restaurant.isOpen
                  ? 'cursor-not-allowed border border-ink-primary/20 bg-surface-canvas text-ink-primary/60 dark:border-surface-canvas/20 dark:bg-surface-inverse dark:text-surface-canvas/60'
                  : quantityInCart > 0
                    ? 'bg-surface-inverse text-surface-canvas hover:bg-ink-primary/90 dark:bg-brand-accent dark:text-surface-inverse dark:hover:opacity-90'
                    : 'border border-ink-primary/25 bg-surface-canvas text-ink-primary hover:border-ink-primary hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:bg-surface-inverse dark:text-surface-canvas dark:hover:border-brand-accent dark:hover:bg-brand-accent dark:hover:text-surface-inverse'
              }`}
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : !restaurant.isOpen ? (
                <span>Closed</span>
              ) : quantityInCart > 0 ? (
                <>
                  <Check className="h-4 w-4 text-brand-accent" aria-hidden="true" />
                  <span>Added ({quantityInCart})</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </>
              )}
            </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
