import { DIRECTORY_GROUPS } from '../data/catalog';

export function Footer() {
  return (
    <footer
      id="directory"
      className="surface-inverse mt-12 bg-surface-inverse text-surface-canvas"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-md font-bold text-surface-canvas">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] bg-surface-canvas text-sm font-bold text-brand-accent"
                aria-hidden="true"
              >
                DK
              </span>
              <span>Dasi Kitchen</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-surface-canvas/80">
              Order Food Online, Groceries &amp; Explore Top Restaurants. Built for
              accessible, fast storefront delivery.
            </p>
          </div>

          {DIRECTORY_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-bold text-brand-accent">
                {group.title}
              </h2>
              <ul className="mt-3 flex flex-col gap-1 list-none m-0 p-0">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-[36px] items-center rounded-[var(--radius-xs)] py-1 text-xs font-medium text-surface-canvas/90 no-underline transition-colors duration-[var(--duration-instant)] hover:text-brand-accent hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-surface-canvas/15 pt-6 text-xs text-surface-canvas/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Dasi Kitchen (dasi-kitchen.com). All rights reserved.</p>
          <p>WCAG 2.2 AA Token-Driven Storefront</p>
        </div>
      </div>
    </footer>
  );
}
