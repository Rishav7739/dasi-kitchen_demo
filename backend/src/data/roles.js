export const ROLE_DEFINITIONS = [
  { id: 'customer', label: 'Customer', badge: 'Storefront' },
  { id: 'delivery_partner', label: 'Delivery Partner', badge: 'Courier' },
  { id: 'staff', label: 'Staff', badge: 'Kitchen & Pack' },
  { id: 'admin', label: 'Admin', badge: 'Operations' },
  { id: 'super_admin', label: 'Super Admin', badge: 'Platform Root' },
];

export const INITIAL_ORDERS = [
  {
    id: 'DK-482910',
    customerName: 'Aarav Patel',
    address: '742 Evergreen Ave, Downtown',
    items: [
      { id: 'item-101', name: 'Smoked Butter Chicken Bowl', source: 'Dasi Spice Kitchen', price: 14.5, qty: 2 },
      { id: 'groc-1', name: 'Organic Hass Avocados (4 Pack)', source: 'Dasi Express Groceries', price: 5.99, qty: 1 },
    ],
    total: 37.48,
    status: 'confirmed',
    assignedPartner: 'Rohan Mehta',
    createdAt: '2026-12-12T18:20:00.000Z',
  },
  {
    id: 'DK-482911',
    customerName: 'Maya Lin',
    address: '120 Market St, Suite 4B',
    items: [
      { id: 'item-103', name: 'Tonkotsu Miso Ramen', source: 'Kuro Ramen & Sushi Bar', price: 15.75, qty: 1 },
    ],
    total: 18.24,
    status: 'preparing',
    assignedPartner: 'Elena Gomez',
    createdAt: '2026-12-12T18:25:00.000Z',
  },
  {
    id: 'DK-482912',
    customerName: 'Samir Khan',
    address: '890 Cedar Blvd, Westside',
    items: [
      { id: 'item-102', name: 'Wood-Fired Margherita', source: 'Forno & Crust Pizzeria', price: 16.0, qty: 1 },
      { id: 'groc-2', name: 'Artisan Sourdough Boule', source: 'Dasi Express Groceries', price: 6.5, qty: 1 },
    ],
    total: 24.99,
    status: 'ready_for_pickup',
    assignedPartner: 'Rohan Mehta',
    createdAt: '2026-12-12T18:30:00.000Z',
  },
];

export const INITIAL_STAFF = [
  { id: 'stf-1', name: 'Priya Nair', station: 'Hot Kitchen Lead', shiftActive: true },
  { id: 'stf-2', name: 'Marcus Vance', station: 'Express Grocery Packer', shiftActive: true },
  { id: 'stf-3', name: 'Lina Cho', station: 'Quality & Dispatch', shiftActive: false },
];

export const INITIAL_PARTNERS = [
  { id: 'dp-1', name: 'Rohan Mehta', vehicle: 'E-Bike', zone: 'Downtown', online: true, completedToday: 14 },
  { id: 'dp-2', name: 'Elena Gomez', vehicle: 'Scooter', zone: 'Westside', online: true, completedToday: 11 },
  { id: 'dp-3', name: 'Devon Brooks', vehicle: 'Compact EV', zone: 'Midtown', online: false, completedToday: 6 },
];

export const INITIAL_SYSTEM_FLAGS = {
  expressGrocery12Min: true,
  surgePricingEnabled: false,
  maintenanceMode: false,
  platformCommissionPct: 15,
};

export const DEMO_USERS = [
  { id: 'usr-1', name: 'Aarav Patel', email: 'customer@dasi-kitchen.com', password: 'password123', role: 'customer' },
  { id: 'usr-2', name: 'Rohan Mehta', email: 'partner@dasi-kitchen.com', password: 'password123', role: 'delivery_partner' },
  { id: 'usr-3', name: 'Priya Nair', email: 'staff@dasi-kitchen.com', password: 'password123', role: 'staff' },
  { id: 'usr-4', name: 'Elena Rostova', email: 'admin@dasi-kitchen.com', password: 'password123', role: 'admin' },
  { id: 'usr-5', name: 'Vikram Singh', email: 'superadmin@dasi-kitchen.com', password: 'password123', role: 'super_admin' },
];
