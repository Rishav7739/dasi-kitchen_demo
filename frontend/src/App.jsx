import { useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCcw,
  MapPin,
  ChevronDown,
  Search,
  X,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import {
  CATEGORIES,
  FOOD_OPTIONS,
  GROCERY_ITEMS,
  RESTAURANTS,
  SERVICE_CARDS,
} from './data/catalog';
import {
  INITIAL_ORDERS,
  INITIAL_PARTNERS,
  INITIAL_STAFF,
  INITIAL_SYSTEM_FLAGS,
  ROLE_DEFINITIONS,
} from './data/roles';
import { Navbar } from './components/Navbar';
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
  const foodCarouselRef = useRef(null);

  const scrollFoodCarousel = (direction) => {
    if (!foodCarouselRef.current) return;
    foodCarouselRef.current.scrollBy({
      left: direction * 360,
      behavior: 'smooth',
    });
  };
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
        {/* Swiggy-Style Vibrant Orange Hero + 3 Service Cards */}
        <section className="relative overflow-hidden bg-brand-accent pt-10 pb-14 sm:pt-14 sm:pb-16">
          {/* Decorative Side Food Photography (matches reference composition) */}
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-8 -left-20 hidden h-64 w-64 rounded-full object-cover shadow-2xl ring-8 ring-surface-canvas/15 xl:block 2xl:-left-12 2xl:h-72 2xl:w-72"
          />
          <img
            src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=500&q=80"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-8 -right-20 hidden h-64 w-64 rounded-full object-cover shadow-2xl ring-8 ring-surface-canvas/15 xl:block 2xl:-right-12 2xl:h-72 2xl:w-72"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h1 className="mx-auto max-w-3xl text-[26px] leading-[1.18] font-extrabold tracking-tight text-surface-canvas sm:text-[36px] md:text-[46px]">
              Order food &amp; groceries. Discover best restaurants. Dasi it!
            </h1>

            {/* Dual Location + Search Pill Row */}
            <div className="mx-auto mt-6 flex max-w-3xl flex-col gap-3 md:mt-7 md:flex-row">
              <button
                type="button"
                onClick={handleCycleLocation}
                disabled={locationState === 'loading'}
                aria-busy={locationState === 'loading'}
                title={`Delivery location: ${ADDRESSES[addressIdx]}. Click to switch.`}
                className="flex min-h-[52px] items-center justify-between gap-2 rounded-[var(--radius-sm)] bg-surface-canvas px-4 py-3 text-left text-sm font-semibold text-ink-primary shadow-[var(--shadow-card)] transition-transform active:scale-[0.99] md:w-[42%]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {locationState === 'loading' ? (
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-brand-accent" aria-hidden="true" />
                  ) : (
                    <MapPin className="h-5 w-5 shrink-0 text-brand-accent" aria-hidden="true" />
                  )}
                  <span className="truncate text-ink-primary/80">
                    {locationState === 'loading' ? 'Updating location…' : ADDRESSES[addressIdx]}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-primary/70" aria-hidden="true" />
              </button>

              <div className="relative flex flex-1 items-center">
                <label htmlFor="hero-search-input" className="sr-only">
                  Search for restaurant, item or more
                </label>
                <input
                  id="hero-search-input"
                  type="search"
                  inputMode="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for restaurant, item or more"
                  className="min-h-[54px] w-full rounded-[var(--radius-sm)] bg-surface-canvas py-3 pr-12 pl-4 text-sm font-medium text-ink-primary placeholder:text-ink-primary/55 shadow-[var(--shadow-card)]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[var(--radius-xs)] text-ink-primary/70 hover:text-ink-primary"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Search
                    className="pointer-events-none absolute right-4 h-5 w-5 text-ink-primary/60"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          </div>

          {/* 3 White Service Feature Cards */}
          <div className="relative z-10 mx-auto mt-8 max-w-6xl px-4 sm:mt-12 sm:px-6">
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 list-none m-0 p-0">
              {SERVICE_CARDS.map((card) => (
                <li key={card.id}>
                  <a
                    href={card.href}
                    onClick={() => setSelectedCategory(card.category)}
                    className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[22px] bg-surface-canvas p-5 text-ink-primary no-underline shadow-[var(--shadow-card)] transition-transform duration-[var(--duration-instant)] hover:-translate-y-1 dark:border dark:border-surface-canvas/15 dark:bg-ink-primary dark:text-surface-canvas sm:min-h-[248px] sm:rounded-[28px] sm:p-7"
                  >
                    <div className="relative z-10 max-w-[66%]">
                      <h2 className="text-[20px] leading-tight font-extrabold tracking-tight text-ink-primary dark:text-surface-canvas sm:text-[24px]">
                        {card.title}
                      </h2>
                      <p className="mt-1 text-[11px] font-bold tracking-wider text-ink-primary/60 dark:text-surface-canvas/65 sm:text-xs">
                        {card.subtitle}
                      </p>
                      <span className="mt-2.5 inline-block rounded-full bg-brand-accent/12 px-2.5 py-1 text-[11px] font-extrabold text-brand-accent sm:mt-3 sm:px-3 sm:text-xs">
                        {card.offer}
                      </span>
                    </div>

                    <span
                      className="relative z-10 mt-6 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-accent text-surface-canvas transition-transform duration-[var(--duration-instant)] group-hover:translate-x-1 sm:mt-8 sm:h-11 sm:w-11"
                      aria-hidden="true"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </span>

                    <img
                      src={card.image}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 rounded-full object-cover shadow-lg transition-transform duration-[var(--duration-fast)] group-hover:scale-105 sm:-right-5 sm:-bottom-5 sm:h-40 sm:w-40"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* "Order our best food options" 2-Row Carousel (matches Screenshot 1) */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-4 sm:px-6 sm:pt-14 sm:pb-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[20px] font-extrabold tracking-tight text-ink-primary dark:text-surface-canvas sm:text-[24px]">
              Order our best food options
            </h2>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollFoodCarousel(-1)}
                aria-label="Scroll food options left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink-primary/10 text-ink-primary transition-colors hover:bg-ink-primary/20 dark:bg-surface-canvas/15 dark:text-surface-canvas dark:hover:bg-surface-canvas/25"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollFoodCarousel(1)}
                aria-label="Scroll food options right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink-primary/10 text-ink-primary transition-colors hover:bg-ink-primary/20 dark:bg-surface-canvas/15 dark:text-surface-canvas dark:hover:bg-surface-canvas/25"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul
            ref={foodCarouselRef}
            aria-label="Order our best food options"
            className="no-scrollbar mt-5 grid grid-flow-col grid-rows-2 auto-cols-[100px] gap-x-4 gap-y-5 overflow-x-auto pb-2 sm:mt-7 sm:auto-cols-[156px] sm:gap-x-5 sm:gap-y-7 list-none m-0 p-0"
          >
            {FOOD_OPTIONS.map((item) => {
              const isSelected =
                selectedCategory === item.category &&
                (item.query ? searchQuery === item.query : true) &&
                selectedCategory !== 'all';
              return (
                <li key={item.id}>
                  <a
                    href="#restaurants"
                    onClick={() => {
                      setSelectedCategory(item.category);
                      setSearchQuery(item.query);
                    }}
                    className="group flex flex-col items-center text-center no-underline"
                  >
                    <span
                      className={`h-20 w-20 overflow-hidden rounded-full shadow-md transition-transform duration-[var(--duration-instant)] group-hover:scale-105 sm:h-28 sm:w-28 ${
                        isSelected
                          ? 'ring-4 ring-brand-accent'
                          : 'ring-1 ring-ink-primary/10 dark:ring-surface-canvas/15'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.label}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <span className="mt-2 text-xs font-semibold text-ink-primary/85 group-hover:text-brand-accent dark:text-surface-canvas/90 sm:mt-3 sm:text-sm">
                      {item.label}
                    </span>
                  </a>
                </li>
              );
            })}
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

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort restaurants">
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
              <ul className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 md:grid-cols-4 list-none m-0 p-0">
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
