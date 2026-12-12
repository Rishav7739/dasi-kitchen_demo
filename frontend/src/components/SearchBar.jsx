import { useId, useRef } from 'react';
import { Search, X, Loader2, AlertCircle } from 'lucide-react';

export function SearchBar({
  value,
  onChange,
  isLoading,
  error,
  onClear,
}) {
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && value) {
      e.preventDefault();
      onClear();
    }
  };

  const handleClear = () => {
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div className="w-full max-w-2xl">
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-semibold text-ink-primary dark:text-surface-canvas"
      >
        Search restaurants, dishes, or 12-minute groceries
      </label>

      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-5 w-5 text-ink-primary/60 dark:text-surface-canvas/65"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id={inputId}
          type="search"
          inputMode="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          aria-busy={isLoading}
          placeholder="Try 'biryani', 'pizza', 'avocados'…"
          className={`min-h-[48px] w-full rounded-[var(--radius-sm)] border bg-surface-canvas py-3 pr-12 pl-12 text-sm font-normal text-ink-primary placeholder:text-ink-primary/55 transition-colors duration-[var(--duration-instant)] dark:bg-ink-primary dark:text-surface-canvas dark:placeholder:text-surface-canvas/55 ${
            error
              ? 'border-brand-accent ring-1 ring-brand-accent'
              : 'border-ink-primary/25 hover:border-ink-primary/60 dark:border-surface-canvas/25 dark:hover:border-surface-canvas/60'
          }`}
        />

        {isLoading ? (
          <Loader2
            className="absolute right-4 h-5 w-5 animate-spin text-brand-accent"
            aria-label="Searching catalog"
          />
        ) : value ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search query"
            className="absolute right-1.5 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[var(--radius-xs)] text-ink-primary/70 transition-colors duration-[var(--duration-instant)] hover:bg-ink-primary/5 hover:text-ink-primary dark:text-surface-canvas/75 dark:hover:bg-surface-canvas/10 dark:hover:text-surface-canvas"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs font-medium text-ink-primary dark:text-surface-canvas"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
