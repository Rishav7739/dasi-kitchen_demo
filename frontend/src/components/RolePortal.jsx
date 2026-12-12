import {
  Bike,
  ChefHat,
  ShieldCheck,
  Crown,
  CheckCircle2,
  Clock,
  Sliders,
  Users,
  Package,
} from 'lucide-react';

const STATUS_LABELS = {
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

const ROLE_META = {
  delivery_partner: {
    title: 'Delivery Partner Portal',
    subtitle: 'Manage active pickups, route handoffs, and shift availability.',
    icon: Bike,
  },
  staff: {
    title: 'Kitchen & Packing Staff Portal',
    subtitle: 'Track incoming food and 12-minute grocery orders from prep to dispatch.',
    icon: ChefHat,
  },
  admin: {
    title: 'Storefront Admin Operations',
    subtitle: 'Oversee live orders, kitchen staff shifts, and courier availability.',
    icon: ShieldCheck,
  },
  super_admin: {
    title: 'Super Admin Platform Governance',
    subtitle: 'Control platform-wide feature flags, commission rates, and role access.',
    icon: Crown,
  },
};

export function RolePortal({
  role,
  orders,
  staff,
  partners,
  systemFlags,
  onUpdateOrderStatus,
  onToggleStaffShift,
  onTogglePartnerOnline,
  onUpdateSystemFlag,
  onSwitchToCustomer,
}) {
  const meta = ROLE_META[role];
  if (!meta) return null;
  const Icon = meta.icon;

  const activeOrders = orders.filter((o) => o.status !== 'delivered');
  const onlinePartnersCount = partners.filter((p) => p.online).length;
  const activeStaffCount = staff.filter((s) => s.shiftActive).length;

  return (
    <section
      aria-labelledby="portal-heading"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6"
    >
      {/* Portal Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-primary/10 pb-6 dark:border-surface-canvas/15">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-inverse text-brand-accent dark:border dark:border-surface-canvas/20 dark:bg-ink-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1
              id="portal-heading"
              className="text-lg font-bold text-ink-primary dark:text-surface-canvas"
            >
              {meta.title}
            </h1>
            <p className="mt-1 text-sm text-ink-primary/70 dark:text-surface-canvas/70">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToCustomer}
          className="min-h-[44px] rounded-[var(--radius-xs)] border border-ink-primary/25 px-4 py-2 text-sm font-semibold text-ink-primary transition-colors duration-[var(--duration-instant)] hover:bg-surface-inverse hover:text-surface-canvas dark:border-surface-canvas/25 dark:text-surface-canvas dark:hover:border-brand-accent dark:hover:bg-brand-accent dark:hover:text-surface-inverse"
        >
          Back to Storefront
        </button>
      </div>

      {/* KPI Summary */}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 list-none m-0 p-0">
        <li className="rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas p-4 shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-ink-primary">
          <p className="text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
            Active Orders
          </p>
          <p className="mt-1 text-lg font-bold text-ink-primary dark:text-surface-canvas">
            {activeOrders.length}
          </p>
        </li>
        <li className="rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas p-4 shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-ink-primary">
          <p className="text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
            Online Delivery Partners
          </p>
          <p className="mt-1 text-lg font-bold text-ink-primary dark:text-surface-canvas">
            {onlinePartnersCount} / {partners.length}
          </p>
        </li>
        <li className="rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas p-4 shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-ink-primary">
          <p className="text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
            Staff on Shift
          </p>
          <p className="mt-1 text-lg font-bold text-ink-primary dark:text-surface-canvas">
            {activeStaffCount} / {staff.length}
          </p>
        </li>
        <li className="rounded-[var(--radius-md)] border border-ink-primary/10 bg-surface-canvas p-4 shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-ink-primary">
          <p className="text-xs font-semibold text-ink-primary/70 dark:text-surface-canvas/70">
            Platform Commission
          </p>
          <p className="mt-1 text-lg font-bold text-brand-accent">
            {systemFlags.platformCommissionPct}%
          </p>
        </li>
      </ul>

      {/* Super Admin Governance Controls */}
      {role === 'super_admin' && (
        <div className="mt-8 rounded-[var(--radius-md)] border border-ink-primary/15 bg-surface-canvas p-5 dark:border-surface-canvas/20 dark:bg-ink-primary">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-brand-accent" aria-hidden="true" />
            <h2 className="text-md font-bold text-ink-primary dark:text-surface-canvas">
              Platform Governance &amp; Feature Flags
            </h2>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              role="switch"
              aria-checked={systemFlags.expressGrocery12Min}
              onClick={() =>
                onUpdateSystemFlag({ expressGrocery12Min: !systemFlags.expressGrocery12Min })
              }
              className="flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/15 px-4 py-3 text-left text-sm font-semibold text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas"
            >
              <span>12-Min Express Groceries</span>
              <span
                className={`rounded-[var(--radius-xs)] px-2 py-0.5 text-xs font-bold ${
                  systemFlags.expressGrocery12Min
                    ? 'bg-surface-inverse text-brand-accent dark:bg-brand-accent dark:text-surface-inverse'
                    : 'border border-ink-primary/25 text-ink-primary/70 dark:border-surface-canvas/25 dark:text-surface-canvas/70'
                }`}
              >
                {systemFlags.expressGrocery12Min ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={systemFlags.surgePricingEnabled}
              onClick={() =>
                onUpdateSystemFlag({ surgePricingEnabled: !systemFlags.surgePricingEnabled })
              }
              className="flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/15 px-4 py-3 text-left text-sm font-semibold text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas"
            >
              <span>Peak Surge Pricing</span>
              <span
                className={`rounded-[var(--radius-xs)] px-2 py-0.5 text-xs font-bold ${
                  systemFlags.surgePricingEnabled
                    ? 'bg-surface-inverse text-brand-accent dark:bg-brand-accent dark:text-surface-inverse'
                    : 'border border-ink-primary/25 text-ink-primary/70 dark:border-surface-canvas/25 dark:text-surface-canvas/70'
                }`}
              >
                {systemFlags.surgePricingEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={systemFlags.maintenanceMode}
              onClick={() =>
                onUpdateSystemFlag({ maintenanceMode: !systemFlags.maintenanceMode })
              }
              className="flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/15 px-4 py-3 text-left text-sm font-semibold text-ink-primary dark:border-surface-canvas/20 dark:text-surface-canvas"
            >
              <span>Maintenance Mode</span>
              <span
                className={`rounded-[var(--radius-xs)] px-2 py-0.5 text-xs font-bold ${
                  systemFlags.maintenanceMode
                    ? 'bg-brand-accent text-surface-inverse'
                    : 'border border-ink-primary/25 text-ink-primary/70 dark:border-surface-canvas/25 dark:text-surface-canvas/70'
                }`}
              >
                {systemFlags.maintenanceMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-ink-primary/15 px-4 py-2 dark:border-surface-canvas/20">
              <label
                htmlFor="commission-input"
                className="text-sm font-semibold text-ink-primary dark:text-surface-canvas"
              >
                Commission %
              </label>
              <input
                id="commission-input"
                type="number"
                min={5}
                max={30}
                value={systemFlags.platformCommissionPct}
                onChange={(e) =>
                  onUpdateSystemFlag({
                    platformCommissionPct: Math.min(30, Math.max(5, Number(e.target.value) || 15)),
                  })
                }
                className="min-h-[40px] w-20 rounded-[var(--radius-xs)] border border-ink-primary/25 bg-surface-canvas px-2 text-center text-sm font-bold text-ink-primary dark:border-surface-canvas/25 dark:bg-surface-inverse dark:text-surface-canvas"
              />
            </div>
          </div>
        </div>
      )}

      {/* Orders Queue (Shared across Delivery Partner, Staff, Admin, Super Admin) */}
      <div className="mt-8">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-brand-accent" aria-hidden="true" />
          <h2 className="text-md font-bold text-ink-primary dark:text-surface-canvas">
            Live Order Queue
          </h2>
        </div>

        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 list-none m-0 p-0">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-ink-primary/15 bg-surface-canvas p-4 shadow-[var(--shadow-card)] dark:border-surface-canvas/15 dark:bg-ink-primary"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink-primary dark:text-surface-canvas">
                    {order.id}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] bg-surface-inverse px-2.5 py-1 text-xs font-bold text-brand-accent dark:border dark:border-surface-canvas/20">
                    {order.status === 'delivered' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-ink-primary dark:text-surface-canvas">
                  {order.customerName}
                </p>
                <p className="truncate text-xs text-ink-primary/70 dark:text-surface-canvas/70">
                  {order.address}
                </p>
                <p className="mt-1 text-xs font-medium text-ink-primary/75 dark:text-surface-canvas/75">
                  Courier: <span className="font-bold">{order.assignedPartner}</span>
                </p>

                <ul className="mt-3 space-y-1 border-t border-ink-primary/10 pt-2 text-xs text-ink-primary/85 dark:border-surface-canvas/15 dark:text-surface-canvas/85 list-none m-0 p-0">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.qty}× {item.name}
                      </span>
                      <span className="shrink-0 font-semibold">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-primary/10 pt-3 dark:border-surface-canvas/15">
                <span className="text-sm font-bold text-ink-primary dark:text-surface-canvas">
                  Total: ${Number(order.total).toFixed(2)}
                </span>

                <div className="flex flex-wrap gap-2">
                  {(role === 'staff' || role === 'admin' || role === 'super_admin') &&
                    order.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, 'preparing')}
                        className="min-h-[44px] rounded-[var(--radius-xs)] bg-surface-inverse px-3 py-2 text-xs font-bold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
                      >
                        Start Preparing
                      </button>
                    )}

                  {(role === 'staff' || role === 'admin' || role === 'super_admin') &&
                    order.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, 'ready_for_pickup')}
                        className="min-h-[44px] rounded-[var(--radius-xs)] bg-surface-inverse px-3 py-2 text-xs font-bold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
                      >
                        Ready for Pickup
                      </button>
                    )}

                  {(role === 'delivery_partner' || role === 'admin' || role === 'super_admin') &&
                    order.status === 'ready_for_pickup' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, 'out_for_delivery')}
                        className="min-h-[44px] rounded-[var(--radius-xs)] bg-surface-inverse px-3 py-2 text-xs font-bold text-surface-canvas dark:bg-brand-accent dark:text-surface-inverse"
                      >
                        Pick Up Order
                      </button>
                    )}

                  {(role === 'delivery_partner' || role === 'admin' || role === 'super_admin') &&
                    order.status === 'out_for_delivery' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                        className="min-h-[44px] rounded-[var(--radius-xs)] bg-brand-accent px-3 py-2 text-xs font-bold text-surface-inverse"
                      >
                        Mark Delivered
                      </button>
                    )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Staff & Delivery Partner Roster (Admin, Super Admin, and own-role toggle) */}
      {(role === 'admin' || role === 'super_admin' || role === 'delivery_partner') && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[var(--radius-md)] border border-ink-primary/15 bg-surface-canvas p-5 dark:border-surface-canvas/15 dark:bg-ink-primary">
            <div className="flex items-center gap-2">
              <Bike className="h-5 w-5 text-brand-accent" aria-hidden="true" />
              <h2 className="text-md font-bold text-ink-primary dark:text-surface-canvas">
                Delivery Partners
              </h2>
            </div>

            <ul className="mt-4 flex flex-col gap-3 list-none m-0 p-0">
              {partners.map((partner) => (
                <li
                  key={partner.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/10 p-3 dark:border-surface-canvas/15"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink-primary dark:text-surface-canvas">
                      {partner.name}
                    </p>
                    <p className="truncate text-xs text-ink-primary/70 dark:text-surface-canvas/70">
                      {partner.vehicle} • {partner.zone} • {partner.completedToday} deliveries today
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePartnerOnline(partner.id)}
                    aria-pressed={partner.online}
                    className={`min-h-[44px] shrink-0 rounded-[var(--radius-xs)] px-3 py-2 text-xs font-bold ${
                      partner.online
                        ? 'bg-surface-inverse text-brand-accent dark:bg-brand-accent dark:text-surface-inverse'
                        : 'border border-ink-primary/25 text-ink-primary/75 dark:border-surface-canvas/25 dark:text-surface-canvas/75'
                    }`}
                  >
                    {partner.online ? 'Online' : 'Offline'}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {(role === 'admin' || role === 'super_admin') && (
            <div className="rounded-[var(--radius-md)] border border-ink-primary/15 bg-surface-canvas p-5 dark:border-surface-canvas/15 dark:bg-ink-primary">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-brand-accent" aria-hidden="true" />
                <h2 className="text-md font-bold text-ink-primary dark:text-surface-canvas">
                  Kitchen &amp; Packing Staff
                </h2>
              </div>

              <ul className="mt-4 flex flex-col gap-3 list-none m-0 p-0">
                {staff.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-ink-primary/10 p-3 dark:border-surface-canvas/15"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink-primary dark:text-surface-canvas">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-ink-primary/70 dark:text-surface-canvas/70">
                        {member.station}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleStaffShift(member.id)}
                      aria-pressed={member.shiftActive}
                      className={`min-h-[44px] shrink-0 rounded-[var(--radius-xs)] px-3 py-2 text-xs font-bold ${
                        member.shiftActive
                          ? 'bg-surface-inverse text-brand-accent dark:bg-brand-accent dark:text-surface-inverse'
                          : 'border border-ink-primary/25 text-ink-primary/75 dark:border-surface-canvas/25 dark:text-surface-canvas/75'
                      }`}
                    >
                      {member.shiftActive ? 'On Shift' : 'Off Shift'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
