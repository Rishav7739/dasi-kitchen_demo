import { useState } from 'react';
import { MapPin, ShoppingBag, Menu, X, Loader2, AlertCircle, Sun, Moon, LogIn, LogOut, User } from 'lucide-react';

export function Navbar({
  location,
  locationState,
  onCycleLocation,
  cartCount,
  onOpenCart,
  theme,
  onToggleTheme,
  roles,
  activeRole,
  onChangeRole,
  user,
  onOpenAuth,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-primary/10 bg-surface-canvas/95 backdrop-blur-sm shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-surface-inverse/95">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand + Location */}
        <div className="flex min-w-0 items-center gap-4">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2 rounded-[var(--radius-xs)] py-1 text-md font-bold tracking-tight text-ink-primary no-underline transition-colors duration-[var(--duration-instant)] hover:text-brand-accent dark:text-surface-canvas dark:hover:text-brand-accent"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] bg-surface-inverse text-sm font-bold text-brand-accent dark:bg-surface-canvas"
              aria-hidden="true"
            >
              DK
            </span>
            <span>Dasi Kitchen</span>
          </a>

          <button
            type="button"
            onClick={onCycleLocation}
            disabled={locationState === 'loading'}
            aria-busy={locationState === 'loading'}
            title={`Delivery location: ${location}. Click to switch address.`}
            className="hidden min-h-[44px] max-w-[240px] items-center gap-2 rounded-[var(--radius-xs)] border border-ink-primary/15 bg-surface-canvas px-3 py-2 text-left text-xs font-medium text-ink-primary transition-all duration-[var(--duration-instant)] hover:border-ink-primary/40 hover:shadow-[var(--shadow-card)] disabled:cursor-not-allowed disabled:opacity-40 dark:border-surface-canvas/20 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-surface-canvas/50 sm:inline-flex"
          >
            {locationState === 'loading' ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-accent" aria-hidden="true" />
            ) : locationState === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
            ) : (
              <MapPin className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
            )}
            <span className="truncate">
              {locationState === 'loading'
                ? 'Updating location…'
                : locationState === 'error'
                  ? 'Location error — Retry'
                  : location}
            </span>
          </button>
        </div>

        {/* Desktop Primary Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
          <ul className="flex items-center gap-5 list-none m-0 p-0">
            <li>
              <a
                href="#restaurants"
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-2 text-sm font-medium text-ink-primary no-underline transition-colors duration-[var(--duration-instant)] hover:text-link dark:text-surface-canvas dark:hover:text-brand-accent"
              >
                Restaurants
              </a>
            </li>
            <li>
              <a
                href="#groceries"
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-2 text-sm font-medium text-ink-primary no-underline transition-colors duration-[var(--duration-instant)] hover:text-link dark:text-surface-canvas dark:hover:text-brand-accent"
              >
                Groceries
              </a>
            </li>
            <li>
              <a
                href="#directory"
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-2 text-sm font-medium text-ink-primary no-underline transition-colors duration-[var(--duration-instant)] hover:text-link dark:text-surface-canvas dark:hover:text-brand-accent"
              >
                Explore
              </a>
            </li>
          </ul>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <label htmlFor="role-switcher" className="sr-only">
            Workspace role
          </label>
          <select
            id="role-switcher"
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value)}
            aria-label="Workspace role"
            className="hidden min-h-[44px] rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas px-3 py-2 text-xs font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-brand-accent sm:inline-block"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label} ({r.badge})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-brand-accent"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-brand-accent" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-4 py-2 text-sm font-semibold text-surface-canvas transition-all duration-[var(--duration-instant)] hover:bg-ink-primary/90 active:scale-[0.98] dark:bg-surface-canvas dark:text-surface-inverse dark:hover:bg-surface-canvas/90"
          >
            <ShoppingBag className="h-4 w-4 text-brand-accent" aria-hidden="true" />
            <span>Cart</span>
            <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-brand-accent px-1.5 py-0.5 text-xs font-bold text-surface-inverse">
              {cartCount}
            </span>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-ink-primary/15 px-3 py-2 text-xs font-semibold text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas">
                <User className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label={`Log out ${user.name}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas px-3 py-2 text-xs font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-brand-accent"
              >
                <LogOut className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden min-h-[44px] items-center gap-1.5 rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas px-3 py-2 text-xs font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-brand-accent sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas text-ink-primary transition-colors duration-[var(--duration-instant)] hover:border-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-ink-primary/10 bg-surface-canvas px-4 py-4 dark:border-surface-canvas/15 dark:bg-surface-inverse md:hidden"
        >
          <button
            type="button"
            onClick={onCycleLocation}
            className="mb-3 flex min-h-[44px] w-full items-center gap-2 rounded-[var(--radius-xs)] border border-ink-primary/15 px-3 py-2 text-left text-sm font-medium text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas"
          >
            <MapPin className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </button>

          <div className="mb-3">
            <label htmlFor="mobile-role-switcher" className="mb-1 block text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
              Workspace Role
            </label>
            <select
              id="mobile-role-switcher"
              value={activeRole}
              onChange={(e) => {
                onChangeRole(e.target.value);
                setMobileMenuOpen(false);
              }}
              className="min-h-[44px] w-full rounded-[var(--radius-xs)] border border-ink-primary/20 bg-surface-canvas px-3 py-2 text-sm font-semibold text-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} ({r.badge})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-xs)] border border-ink-primary/20 px-3 py-2 text-sm font-semibold text-ink-primary dark:border-surface-canvas/25 dark:text-surface-canvas"
              >
                <LogOut className="h-4 w-4 text-brand-accent" aria-hidden="true" />
                <span>Logout ({user.name})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-3 py-2 text-sm font-semibold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          <ul className="flex flex-col gap-1 list-none m-0 p-0">
            <li>
              <a
                href="#restaurants"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-3 text-sm font-medium text-ink-primary no-underline hover:bg-ink-primary/5 dark:text-surface-canvas dark:hover:bg-surface-canvas/10"
              >
                Restaurants
              </a>
            </li>
            <li>
              <a
                href="#groceries"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-3 text-sm font-medium text-ink-primary no-underline hover:bg-ink-primary/5 dark:text-surface-canvas dark:hover:bg-surface-canvas/10"
              >
                Groceries
              </a>
            </li>
            <li>
              <a
                href="#directory"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-[var(--radius-xs)] px-3 text-sm font-medium text-ink-primary no-underline hover:bg-ink-primary/5 dark:text-surface-canvas dark:hover:bg-surface-canvas/10"
              >
                Explore
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
