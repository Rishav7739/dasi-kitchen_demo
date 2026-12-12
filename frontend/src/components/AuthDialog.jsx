import { useEffect, useId, useRef, useState } from 'react';
import { X, LogIn, Loader2, AlertCircle } from 'lucide-react';
import { DEMO_USERS } from '../data/roles';

export function AuthDialog({ open, onClose, onLoginSuccess }) {
  const dialogRef = useRef(null);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  const [email, setEmail] = useState('customer@dasi-kitchen.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setError('');
      dialog.showModal();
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
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
        setLoading(false);
        return;
      }
      onLoginSuccess(data.user, data.token);
      setLoading(false);
      onClose();
    } catch {
      // Offline fallback against demo users
      const found = DEMO_USERS.find(
        (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
      );
      if (!found) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }
      onLoginSuccess(
        { id: found.id, name: found.name, email: found.email, role: found.role },
        `offline_${Date.now()}`
      );
      setLoading(false);
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="auth-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="auth-dialog"
    >
      <div className="flex items-center justify-between border-b border-ink-primary/10 px-5 py-4 dark:border-surface-canvas/15">
        <h1 id="auth-dialog-title" className="text-md font-bold text-ink-primary dark:text-surface-canvas">
          Sign in to Dasi Kitchen
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-xs)] text-ink-primary transition-colors duration-[var(--duration-instant)] hover:bg-ink-primary/5 dark:text-surface-canvas dark:hover:bg-surface-canvas/10"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-5" noValidate>
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
            Quick-fill demo account (password: <code className="font-bold">password123</code>)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setEmail(demo.email);
                  setPassword(demo.password);
                  setError('');
                }}
                className={`min-h-[36px] rounded-[var(--radius-xs)] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  email === demo.email
                    ? 'border-ink-primary bg-surface-inverse text-brand-accent dark:border-brand-accent'
                    : 'border-ink-primary/20 text-ink-primary hover:border-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas'
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor={emailId}
            className="mb-1.5 block text-sm font-semibold text-ink-primary dark:text-surface-canvas"
          >
            Email address
          </label>
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="min-h-[44px] w-full rounded-[var(--radius-xs)] border border-ink-primary/25 bg-surface-canvas px-3 py-2 text-sm text-ink-primary dark:border-surface-canvas/25 dark:bg-surface-inverse dark:text-surface-canvas"
          />
        </div>

        <div>
          <label
            htmlFor={passwordId}
            className="mb-1.5 block text-sm font-semibold text-ink-primary dark:text-surface-canvas"
          >
            Password
          </label>
          <input
            id={passwordId}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="min-h-[44px] w-full rounded-[var(--radius-xs)] border border-ink-primary/25 bg-surface-canvas px-3 py-2 text-sm text-ink-primary dark:border-surface-canvas/25 dark:bg-surface-inverse dark:text-surface-canvas"
          />
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="flex items-center gap-2 rounded-[var(--radius-xs)] border border-brand-accent/40 bg-brand-accent/10 px-3 py-2 text-xs font-medium text-ink-primary dark:text-surface-canvas"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-5 py-3 text-sm font-bold text-surface-canvas transition-colors duration-[var(--duration-instant)] hover:bg-ink-primary/90 disabled:opacity-50 dark:bg-brand-accent dark:text-surface-inverse dark:hover:opacity-90"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </>
          )}
        </button>
      </form>
    </dialog>
  );
}
