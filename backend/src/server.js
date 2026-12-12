import express from 'express';
import cors from 'cors';
import { CATEGORIES, GROCERY_ITEMS, RESTAURANTS } from './data/catalog.js';
import {
  DEMO_USERS,
  INITIAL_ORDERS,
  INITIAL_PARTNERS,
  INITIAL_STAFF,
  INITIAL_SYSTEM_FLAGS,
  ROLE_DEFINITIONS,
} from './data/roles.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const orders = [...INITIAL_ORDERS];
const staffMembers = [...INITIAL_STAFF];
const deliveryPartners = [...INITIAL_PARTNERS];
let systemFlags = { ...INITIAL_SYSTEM_FLAGS };
const activeSessions = new Map();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dasi-kitchen-backend' });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const found = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );

  if (!found) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = `dk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const user = { id: found.id, name: found.name, email: found.email, role: found.role };
  activeSessions.set(token, user);

  return res.json({ token, user });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (token) {
    activeSessions.delete(token);
  }
  return res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const user = token ? activeSessions.get(token) : null;
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  return res.json({ user });
});

app.get('/api/catalog', (req, res) => {
  const query = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || 'all').trim().toLowerCase();

  const restaurants = RESTAURANTS.filter((r) => {
    const matchesCat = category === 'all' || r.category === category;
    const matchesQuery =
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.cuisines.some((c) => c.toLowerCase().includes(query)) ||
      r.featuredItem.name.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  const groceries = GROCERY_ITEMS.filter((g) => {
    const matchesCat = category === 'all' || category === 'groceries';
    const matchesQuery =
      !query ||
      g.name.toLowerCase().includes(query) ||
      g.unit.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  res.json({ categories: CATEGORIES, restaurants, groceries });
});

app.get('/api/workspace', (_req, res) => {
  res.json({
    roles: ROLE_DEFINITIONS,
    orders,
    staff: staffMembers,
    partners: deliveryPartners,
    systemFlags,
  });
});

app.post('/api/orders', (req, res) => {
  const { items, address, customerName } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0
  );
  const deliveryFee = 2.49;
  const total = Number((subtotal + deliveryFee).toFixed(2));

  const order = {
    id: `DK-${Date.now().toString().slice(-6)}`,
    customerName: customerName || 'Guest Shopper',
    address: address || '742 Evergreen Ave, Downtown',
    items,
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee,
    total,
    status: 'confirmed',
    assignedPartner: deliveryPartners.find((p) => p.online)?.name || 'Unassigned',
    createdAt: new Date().toISOString(),
  };

  orders.unshift(order);
  return res.status(201).json(order);
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, role } = req.body || {};
  const allowedStatuses = ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }

  if (role === 'customer') {
    return res.status(403).json({ error: 'Customers cannot modify order fulfillment status.' });
  }

  const order = orders.find((o) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  order.status = status;
  return res.json(order);
});

app.patch('/api/staff/:id', (req, res) => {
  const { role } = req.body || {};
  if (role !== 'admin' && role !== 'super_admin') {
    return res.status(403).json({ error: 'Only Admin or Super Admin can update staff shifts.' });
  }
  const member = staffMembers.find((s) => s.id === req.params.id);
  if (!member) return res.status(404).json({ error: 'Staff member not found.' });

  member.shiftActive = !member.shiftActive;
  return res.json(member);
});

app.patch('/api/partners/:id', (req, res) => {
  const { role } = req.body || {};
  if (!['delivery_partner', 'admin', 'super_admin'].includes(role)) {
    return res.status(403).json({ error: 'Unauthorized to update partner availability.' });
  }
  const partner = deliveryPartners.find((p) => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Delivery partner not found.' });

  partner.online = !partner.online;
  return res.json(partner);
});

app.patch('/api/system/flags', (req, res) => {
  const { role, ...updates } = req.body || {};
  if (role !== 'super_admin') {
    return res.status(403).json({ error: 'Only Super Admin can modify platform governance flags.' });
  }

  systemFlags = { ...systemFlags, ...updates };
  return res.json(systemFlags);
});

app.listen(PORT, () => {
  console.log(`Dasi Kitchen API listening on http://localhost:${PORT}`);
});
