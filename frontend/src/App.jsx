import { useEffect, useMemo, useState } from 'react';
import { Sparkles, RotateCcw, Truck, ArrowUpRight, Flame, ShieldCheck } from 'lucide-react';
import { CATEGORIES, COLLECTIONS, GROCERY_ITEMS, RESTAURANTS } from './data/catalog';
import {
  INITIAL_ORDERS,
  INITIAL_PARTNERS,
  INITIAL_STAFF,
  INITIAL_SYSTEM_FLAGS,
  ROLE_DEFINITIONS,
} from './data/roles';
import { Navbar } from './components/Navbar';
import { SearchBar } from './components/SearchBar';
import { RestaurantCard } from './components/RestaurantCard';
import { GroceryCard } from './components/GroceryCard';
import { CartDialog } from './components/CartDialog';
import { AuthDialog } from './components/AuthDialog';
import { RestaurantMenuDialog } from './components/RestaurantMenuDialog';
import { RolePortal } from './components/RolePortal';
import { Footer } from './components/Footer';

const ADDRESSES = [
  '742 Evergreen Ave, Downtown',
  '120 Market St, Suite 4B',
  '890 Cedar Blvd, Westside',
];

export default function App() {
  const [addressIdx, setAddressIdx] = useState(0);
  const [locationState, setLocationState] = useState('idle'); // idle | loading | error
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('relevance'); // relevance | rating | fastest
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = localStorage.getItem('dasi-auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [announcement, setAnnouncement] = useState('');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('dasi-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('dasi-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      setAnnouncement(`Switched to ${next} mode.`);
      return next;
    });
  };

  const handleLoginSuccess = (user, token) => {
    const session = { user, token };
    setAuthSession(session);
    localStorage.setItem('dasi-auth', JSON.stringify(session));
    setActiveRole(user.role || 'customer');
    setAnnouncement(`Signed in as ${user.name}.`);
  };

  const handleLogout = async () => {
    const token = authSession?.token;
    setAuthSession(null);
    localStorage.removeItem('dasi-auth');
    setActiveRole('customer');
    setAnnouncement('Signed out.');
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Local session cleared
      }
    }
  };

  const handleCycleLocation = () => {
    setLocationState('loading');
    setTimeout(() => {
      setAddressIdx((prev) => (prev + 1) % ADDRESSES.length);
      setLocationState('idle');
      setAnnouncement(`Delivery address updated to ${ADDRESSES[(addressIdx + 1) % ADDRESSES.length]}`);
    }, 300);
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setAnnouncement(`Added ${item.name} to cart.`);
  };

  const incrementItem = (id) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  };

  const decrementItem = (id) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const getQty = (id) => cart.find((i) => i.id === id)?.qty ?? 0;
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const [restaurantsData, setRestaurantsData] = useState(RESTAURANTS);
  const [groceriesData, setGroceriesData] = useState(GROCERY_ITEMS);
  const [categoriesData, setCategoriesData] = useState(CATEGORIES);
  const [activeRole, setActiveRole] = useState(() => authSession?.user?.role || 'customer');
  const [roles] = useState(ROLE_DEFINITIONS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [partners, setPartners] = useState(INITIAL_PARTNERS);
  const [systemFlags, setSystemFlags] = useState(INITIAL_SYSTEM_FLAGS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          if (Array.isArray(data.restaurants)) setRestaurantsData(data.restaurants);
          if (Array.isArray(data.groceries)) setGroceriesData(data.groceries);
          if (Array.isArray(data.categories)) setCategoriesData(data.categories);
        }
      })
      .catch(() => {
        // Keep local catalog fallback when backend is not running
      });

    fetch('/api/workspace')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          if (Array.isArray(data.orders)) setOrders(data.orders);
          if (Array.isArray(data.staff)) setStaff(data.staff);
          if (Array.isArray(data.partners)) setPartners(data.partners);
          if (data.systemFlags) setSystemFlags(data.systemFlags);
        }
      })
      .catch(() => {
        // Keep local workspace fallback when backend is not running
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const authHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (authSession?.token) {
      headers.Authorization = `Bearer ${authSession.token}`;
    }
    return headers;
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setAnnouncement(`Order ${orderId} updated to ${nextStatus.replaceAll('_', ' ')}.`);
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status: nextStatus, role: activeRole }),
      });
    } catch {
      // Optimistic state already applied
    }
  };

  const handleToggleStaffShift = async (staffId) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, shiftActive: !s.shiftActive } : s))
    );
    try {
      await fetch(`/api/staff/${staffId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ role: activeRole }),
      });
    } catch {
      // Optimistic state already applied
    }
  };

  const handleTogglePartnerOnline = async (partnerId) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === partnerId ? { ...p, online: !p.online } : p))
    );
    try {
      await fetch(`/api/partners/${partnerId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ role: activeRole }),
      });
    } catch {
      // Optimistic state already applied
    }
  };

  const handleUpdateSystemFlag = async (updates) => {
    setSystemFlags((prev) => ({ ...prev, ...updates }));
    try {
      await fetch('/api/system/flags', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ role: activeRole, ...updates }),
      });
    } catch {
      // Optimistic state already applied
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRestaurants = useMemo(() => {
    const list = restaurantsData.filter((r) => {
      const matchesCategory =
        selectedCategory === 'all' || r.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        r.name.toLowerCase().includes(normalizedQuery) ||
        r.cuisines.some((c) => c.toLowerCase().includes(normalizedQuery)) ||
        r.featuredItem.name.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'fastest') {
      return [...list].sort((a, b) => (a.etaMax || 30) - (b.etaMax || 30));
    }
    return list;
  }, [restaurantsData, selectedCategory, normalizedQuery, sortBy]);

  const filteredGroceries = useMemo(() => {
    return groceriesData.filter((g) => {
      const matchesCategory =
        selectedCategory === 'all' || selectedCategory === 'groceries';
      const matchesQuery =
        !normalizedQuery ||
        g.name.toLowerCase().includes(normalizedQuery) ||
        g.unit.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [groceriesData, selectedCategory, normalizedQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-surface-canvas text-ink-primary dark:bg-surface-inverse dark:text-surface-canvas">
      <Navbar
        location={ADDRESSES[addressIdx]}
        locationState={locationState}
        onCycleLocation={handleCycleLocation}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        roles={roles}
        activeRole={activeRole}
        onChangeRole={(nextRole) => {
          setActiveRole(nextRole);
          setAnnouncement(`Switched workspace to ${nextRole.replaceAll('_', ' ')}.`);
        }}
        user={authSession?.user || null}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      {/* Polite screen reader announcements for cart & location updates */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <main id="main-content" className="flex-1">
        {activeRole !== 'customer' ? (
          <RolePortal
            role={activeRole}
            orders={orders}
            staff={staff}
            partners={partners}
            systemFlags={systemFlags}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onToggleStaffShift={handleToggleStaffShift}
            onTogglePartnerOnline={handleTogglePartnerOnline}
            onUpdateSystemFlag={handleUpdateSystemFlag}
            onSwitchToCustomer={() => setActiveRole('customer')}
          />
        ) : (
          <>
        {/* Hero Section */}
        <section className="border-b border-ink-primary/10 bg-surface-canvas py-8 dark:border-surface-canvas/15 dark:bg-surface-inverse sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-3 py-1.5 text-xs font-bold text-brand-accent dark:border dark:border-surface-canvas/20 dark:bg-ink-primary">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  <span>Hot Meals in 25 mins • Express Groceries in 12 mins</span>
                </div>

                <h1 className="mt-4 text-lg font-bold tracking-tight text-ink-primary dark:text-surface-canvas sm:text-[36px] sm:leading-[1.15]">
                  Order Food Online, Groceries &amp; Explore Top Restaurants
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-primary/80 dark:text-surface-canvas/80">
                  Freshly prepared dishes from neighborhood kitchens and daily pantry
                  essentials—delivered straight to your door with transparent pricing.
                </p>

                <div className="mt-6">
                  <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    isLoading={false}
                    error=""
                    onClear={() => setSearchQuery('')}
                  />
                </div>

                {/* Trust Metrics Strip */}
                <ul className="mt-6 grid grid-cols-3 gap-3 border-t border-ink-primary/10 pt-5 dark:border-surface-canvas/15 list-none m-0 p-0">
                  <li>
                    <p className="text-md font-bold text-ink-primary dark:text-surface-canvas">25 mins</p>
                    <p className="text-xs text-ink-primary/70 dark:text-surface-canvas/70">Hot kitchen avg</p>
                  </li>
                  <li>
                    <p className="text-md font-bold text-brand-accent">12 mins</p>
                    <p className="text-xs text-ink-primary/70 dark:text-surface-canvas/70">Express groceries</p>
                  </li>
                  <li>
                    <p className="text-md font-bold text-ink-primary dark:text-surface-canvas">4.8 ★</p>
                    <p className="text-xs text-ink-primary/70 dark:text-surface-canvas/70">Verified kitchens</p>
                  </li>
                </ul>
              </div>

              {/* Hero Visual Collage Card */}
              <div className="lg:col-span-5">
                <div className="surface-inverse relative overflow-hidden rounded-[var(--radius-md)] bg-surface-inverse p-6 text-surface-canvas shadow-[var(--shadow-card)] dark:border dark:border-surface-canvas/15">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="overflow-hidden rounded-[var(--radius-sm)] aspect-[4/3]">
                      <img
                        src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80"
                        alt="Smoked butter chicken bowl"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="overflow-hidden rounded-[var(--radius-sm)] aspect-[4/3]">
                      <img
                        src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=80"
                        alt="Wood-fired Neapolitan pizza"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-accent">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Chef’s Daily Spotlight</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-surface-canvas">
                    20% Off First Kitchen &amp; Grocery Bundle
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-surface-canvas/80">
                    Combine any restaurant main with 12-minute express produce in a single
                    checkout with zero extra service fees.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href="#restaurants"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-xs)] bg-brand-accent px-5 py-2.5 text-sm font-bold text-surface-inverse no-underline transition-opacity duration-[var(--duration-instant)] hover:opacity-90"
                    >
                      <span>Browse Restaurants</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href="#groceries"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-xs)] border border-surface-canvas/30 px-5 py-2.5 text-sm font-semibold text-surface-canvas no-underline transition-colors duration-[var(--duration-instant)] hover:border-brand-accent hover:text-brand-accent"
                    >
                      Shop Groceries
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Category Ribbon */}
            <div className="mt-10">
              <h2 className="text-md font-bold text-ink-primary dark:text-surface-canvas">
                What’s on your mind?
              </h2>
              <ul
                aria-label="Filter by category"
                className="mt-4 flex gap-4 overflow-x-auto pb-2 list-none m-0 p-0"
              >
                {categoriesData.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <li key={cat.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        aria-pressed={active}
                        className={`group flex min-h-[44px] flex-col items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2.5 text-xs font-bold transition-all duration-[var(--duration-instant)] ${
                          active
                            ? 'border-ink-primary bg-surface-inverse text-surface-canvas shadow-[var(--shadow-card)] dark:border-brand-accent dark:bg-brand-accent dark:text-surface-inverse'
                            : 'border-ink-primary/10 bg-surface-canvas text-ink-primary hover:border-ink-primary/40 dark:border-surface-canvas/15 dark:bg-ink-primary dark:text-surface-canvas dark:hover:border-brand-accent'
                        }`}
                      >
                        <span className="h-14 w-14 overflow-hidden rounded-[var(--radius-sm)] bg-surface-inverse/10">
                          <img
                            src={cat.image}
                            alt=""
                            aria-hidden="true"
                            className="h-full w-full object-cover transition-transform duration-[var(--duration-instant)] group-hover:scale-105"
                          />
                        </span>
                        <span className="whitespace-nowrap">{cat.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Curated Collections Strip */}
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-brand-accent" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink-primary dark:text-surface-canvas">
              Curated Collections
            </h2>
          </div>

          <ul className="mt-4 grid gap-4 sm:grid-cols-3 list-none m-0 p-0">
            {COLLECTIONS.map((col) => (
              <li key={col.id}>
                <a
                  href={col.href}
                  onClick={() => setSelectedCategory(col.targetCategory)}
                  className="group relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-[var(--radius-md)] bg-surface-inverse p-5 text-surface-canvas no-underline shadow-[var(--shadow-card)]"
                >
                  <img
                    src={col.image}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-[var(--duration-fast)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-inverse via-surface-inverse/55 to-transparent" />
                  <div className="relative z-10">
                    <span className="inline-block rounded-[var(--radius-xs)] bg-brand-accent px-2 py-0.5 text-[11px] font-bold text-surface-inverse">
                      {col.tag}
                    </span>
                    <h3 className="mt-2 text-md font-bold text-surface-canvas">
                      {col.title}
                    </h3>
                    <p className="mt-1 text-xs text-surface-canvas/85">
                      {col.subtitle}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Top Restaurants Section */}
        <section id="restaurants" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink-primary dark:text-surface-canvas">
                Top Restaurants Near You
              </h2>
              <p className="mt-1 text-sm text-ink-primary/70 dark:text-surface-canvas/70">
                Showing {filteredRestaurants.length}{' '}
                {filteredRestaurants.length === 1 ? 'kitchen' : 'kitchens'} delivering to{' '}
                <span className="font-semibold text-ink-primary dark:text-surface-canvas">{ADDRESSES[addressIdx]}</span>
              </p>
            </div>

            <div className="flex items-center gap-2" role="group" aria-label="Sort restaurants">
              {[
                { id: 'relevance', label: 'Relevance' },
                { id: 'fastest', label: 'Fastest Delivery' },
                { id: 'rating', label: 'Top Rated' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortBy(option.id)}
                  aria-pressed={sortBy === option.id}
                  className={`min-h-[40px] rounded-[var(--radius-xs)] px-3 py-1.5 text-xs font-semibold transition-colors ${
                    sortBy === option.id
                      ? 'bg-surface-inverse text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse'
                      : 'border border-ink-primary/20 text-ink-primary hover:border-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas dark:hover:border-brand-accent'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-ink-primary/15 p-10 text-center dark:border-surface-canvas/15">
              <p className="text-md font-bold text-ink-primary dark:text-surface-canvas">
                No restaurants match your current search or filter
              </p>
              <p className="mt-1 text-sm text-ink-primary/70 dark:text-surface-canvas/70">
                Try clearing your search query or selecting “All” categories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-xs)] bg-surface-inverse px-4 py-2 text-sm font-semibold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
              >
                <RotateCcw className="h-4 w-4 text-brand-accent dark:text-surface-inverse" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  quantityInCart={getQty(restaurant.featuredItem.id)}
                  onAddItem={addToCart}
                  onOpenMenu={(rest) => setSelectedRestaurant(rest)}
                />
              ))}
            </ul>
          )}
        </section>

        {/* Express Groceries Section */}
        <section
          id="groceries"
          className="border-t border-ink-primary/10 bg-ink-primary/[0.02] py-10 dark:border-surface-canvas/15 dark:bg-surface-canvas/[0.03]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-ink-primary dark:text-surface-canvas">
                  12-Minute Express Groceries
                </h2>
                <p className="mt-1 text-sm text-ink-primary/70 dark:text-surface-canvas/70">
                  Daily produce, artisan bakery, and cold-pressed essentials.
                </p>
              </div>
            </div>

            {filteredGroceries.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-ink-primary/15 bg-surface-canvas p-8 text-center dark:border-surface-canvas/15 dark:bg-ink-primary">
                <p className="text-sm font-bold text-ink-primary dark:text-surface-canvas">
                  No grocery items match “{searchQuery}”
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-xs)] border border-ink-primary/25 px-4 py-2 text-sm font-semibold text-ink-primary hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:text-surface-canvas dark:hover:border-brand-accent dark:hover:bg-brand-accent dark:hover:text-surface-inverse"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4 list-none m-0 p-0">
                {filteredGroceries.map((item) => (
                  <GroceryCard
                    key={item.id}
                    item={item}
                    quantity={getQty(item.id)}
                    onAdd={addToCart}
                    onDecrement={decrementItem}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>
          </>
        )}
      </main>

      <Footer />

      <CartDialog
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onClearCart={() => setCart([])}
        onOrderCreated={(newOrder) => setOrders((prev) => [newOrder, ...prev])}
      />

      <AuthDialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <RestaurantMenuDialog
        restaurant={selectedRestaurant}
        onClose={() => setSelectedRestaurant(null)}
        getQty={getQty}
        onAddItem={addToCart}
        onDecrementItem={decrementItem}
      />
    </div>
  );
}
