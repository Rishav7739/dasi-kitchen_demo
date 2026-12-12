import { useState } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  Sun,
  Moon,
  LogIn,
  LogOut,
  User,
  ArrowUpRight,
} from 'lucide-react';

export function Navbar({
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
  const isStorefront = activeRole === 'customer';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-[var(--duration-instant)] ${
        isStorefront
          ? 'bg-brand-accent text-surface-canvas'
          : 'border-b border-ink-primary/10 bg-surface-canvas/95 text-ink-primary backdrop-blur-sm shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-surface-inverse/95 dark:text-surface-canvas'
      }`}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
        {/* Brand */}
        <a
          href="#top"
          className={`flex shrink-0 items-center gap-2 rounded-[var(--radius-xs)] py-1 text-base font-extrabold tracking-tight whitespace-nowrap no-underline sm:gap-2.5 sm:text-lg ${
            isStorefront
              ? 'text-surface-canvas'
              : 'text-ink-primary dark:text-surface-canvas'
          }`}
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-xs font-extrabold sm:h-10 sm:w-10 sm:text-sm ${
              isStorefront
                ? 'bg-surface-canvas text-brand-accent'
                : 'bg-surface-inverse text-brand-accent dark:bg-surface-canvas'
            }`}
            aria-hidden="true"
          >
            DK
          </span>
          <span>Dasi Kitchen</span>
        </a>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex">
          <ul className="flex items-center gap-4 list-none m-0 p-0">
            <li>
              <a
                href="#restaurants"
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[var(--radius-xs)] px-2 text-sm font-bold no-underline transition-opacity hover:opacity-80 ${
                  isStorefront
                    ? 'text-surface-canvas'
                    : 'text-ink-primary dark:text-surface-canvas'
                }`}
              >
                Dasi Corporate
              </a>
            </li>
            <li>
              <a
                href="#directory"
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[var(--radius-xs)] px-2 text-sm font-bold no-underline transition-opacity hover:opacity-80 ${
                  isStorefront
                    ? 'text-surface-canvas'
                    : 'text-ink-primary dark:text-surface-canvas'
                }`}
              >
                Partner with us
              </a>
            </li>
            <li>
              <a
                href="#groceries"
                className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-[var(--radius-sm)] px-4 py-2 text-sm font-bold no-underline transition-colors ${
                  isStorefront
                    ? 'border border-surface-canvas/85 text-surface-canvas hover:bg-surface-canvas hover:text-brand-accent'
                    : 'border border-ink-primary/25 text-ink-primary hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:text-surface-canvas'
                }`}
              >
                <span>Get the App</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <label htmlFor="role-switcher" className="sr-only">
            Workspace role
          </label>
          <select
            id="role-switcher"
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value)}
            aria-label="Workspace role"
            className={`hidden min-h-[44px] rounded-[var(--radius-sm)] px-3 py-2 text-xs font-bold transition-colors sm:inline-block ${
              isStorefront
                ? 'border border-surface-canvas/40 bg-surface-inverse/15 text-surface-canvas hover:bg-surface-inverse/25'
                : 'border border-ink-primary/20 bg-surface-canvas text-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas'
            }`}
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id} className="bg-surface-canvas text-ink-primary">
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
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] transition-colors ${
              isStorefront
                ? 'border border-surface-canvas/40 bg-surface-inverse/15 text-surface-canvas hover:bg-surface-inverse/25'
                : 'border border-ink-primary/20 bg-surface-canvas text-ink-primary dark:border-surface-canvas/25 dark:bg-ink-primary dark:text-surface-canvas'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-bold transition-transform active:scale-[0.98] ${
              isStorefront
                ? 'bg-surface-canvas text-ink-primary hover:bg-surface-canvas/90'
                : 'bg-surface-inverse text-surface-canvas dark:bg-surface-canvas dark:text-surface-inverse'
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-brand-accent" aria-hidden="true" />
            <span>{cartCount}</span>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-bold ${
                  isStorefront
                    ? 'bg-surface-inverse/20 text-surface-canvas'
                    : 'border border-ink-primary/15 text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas'
                }`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-[96px] truncate">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label={`Log out ${user.name}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] bg-surface-inverse px-4 py-2 text-xs font-bold text-surface-canvas transition-opacity hover:opacity-90"
              >
                <LogOut className="h-3.5 w-3.5 text-brand-accent" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] bg-surface-inverse px-5 py-2 text-sm font-bold text-surface-canvas transition-opacity hover:opacity-90 sm:inline-flex"
            >
              <LogIn className="h-4 w-4 text-brand-accent" aria-hidden="true" />
              <span>Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] lg:hidden ${
              isStorefront
                ? 'border border-surface-canvas/40 text-surface-canvas'
                : 'border border-ink-primary/20 text-ink-primary dark:border-surface-canvas/25 dark:text-surface-canvas'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-surface-canvas/20 bg-surface-canvas px-4 py-4 text-ink-primary dark:bg-surface-inverse dark:text-surface-canvas lg:hidden"
        >
          <div className="mb-3">
            <label
              htmlFor="mobile-role-switcher"
              className="mb-1 block text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70"
            >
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
                <span>Sign in</span>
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
                Partner with us
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
