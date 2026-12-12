import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { CATEGORIES, GROCERY_ITEMS, RESTAURANTS } from './data/catalog.js';
import { ROLE_DEFINITIONS } from './data/roles.js';
import { connectDatabase, isMongoConnected, memoryStore } from './db.js';
import {
  OrderModel,
  PartnerModel,
  StaffModel,
  SystemFlagsModel,
  UserModel,
} from './models.js';
import {
  attachOptionalUser,
  extractBearerToken,
  requireAuth,
  requireRole,
  revokeAuthToken,
  signAuthToken,
  verifyAuthToken,
} from './auth.js';

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

// Security headers & CORS
app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));

// Strip MongoDB operator injection keys ($ / .) from incoming payloads
function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) continue;
    clean[key] = sanitizeObject(val);
  }
  return clean;
}

app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
});

app.use(attachOptionalUser);

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Try again in 15 minutes.' },
});

app.use('/api', apiLimiter);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'dasi-kitchen-backend',
    database: isMongoConnected() ? 'mongodb' : 'memory-fallback',
    auth: 'jwt',
  });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!EMAIL_RE.test(email) || !password || password.length > 128) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }

  const found = isMongoConnected()
    ? await UserModel.findOne({ email }).lean()
    : memoryStore.users.find((u) => u.email === email);

  if (!found || !bcrypt.compareSync(password, found.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role,
  };
  const token = signAuthToken(user);
  return res.json({ token, user });
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!name || !EMAIL_RE.test(email) || password.length < 8 || password.length > 128) {
    return res.status(400).json({
      error: 'Name, valid email, and password (8–128 characters) are required.',
    });
  }

  const existing = isMongoConnected()
    ? await UserModel.findOne({ email }).lean()
    : memoryStore.users.find((u) => u.email === email);

  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role: 'customer',
  };
  const passwordHash = bcrypt.hashSync(password, 10);

  if (isMongoConnected()) {
    await UserModel.create({ ...user, passwordHash });
  } else {
    memoryStore.users.push({ ...user, passwordHash });
  }

  const token = signAuthToken(user);
  return res.status(201).json({ token, user });
});

app.post('/api/auth/logout', async (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    await revokeAuthToken(token);
  }
  return res.json({ ok: true });
});

app.get('/api/auth/me', async (req, res) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
  }
  try {
    const payload = await verifyAuthToken(token);
    return res.json({
      user: {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role,
      },
    });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired JWT token.' });
  }
});

app.get('/api/catalog', (req, res) => {
  const query = String(req.query.q || '').trim().toLowerCase().slice(0, 80);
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

app.get('/api/workspace', async (_req, res) => {
  if (isMongoConnected()) {
    const [orders, staff, partners, systemFlags] = await Promise.all([
      OrderModel.find().sort({ createdAt: -1 }).lean(),
      StaffModel.find().lean(),
      PartnerModel.find().lean(),
      SystemFlagsModel.findOne({ key: 'global' }).lean(),
    ]);
    return res.json({
      roles: ROLE_DEFINITIONS,
      orders,
      staff,
      partners,
      systemFlags: systemFlags || memoryStore.systemFlags,
    });
  }

  return res.json({
    roles: ROLE_DEFINITIONS,
    orders: memoryStore.orders,
    staff: memoryStore.staff,
    partners: memoryStore.partners,
    systemFlags: memoryStore.systemFlags,
  });
});

app.post('/api/orders', async (req, res) => {
  const { items, address, customerName } = req.body || {};

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ error: 'Order must contain 1 to 50 valid items.' });
  }

  const sanitizedItems = [];
  for (const item of items) {
    const price = Number(item?.price);
    const qty = Number(item?.qty || 1);
    if (
      !item?.id ||
      !item?.name ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 500 ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 99
    ) {
      return res.status(400).json({ error: 'Invalid item price or quantity in order.' });
    }
    sanitizedItems.push({
      id: String(item.id).slice(0, 64),
      name: String(item.name).slice(0, 120),
      source: String(item.source || 'Dasi Kitchen').slice(0, 120),
      price,
      qty,
    });
  }

  const subtotal = sanitizedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = 2.49;
  const total = Number((subtotal + deliveryFee).toFixed(2));

  const onlinePartner = isMongoConnected()
    ? await PartnerModel.findOne({ online: true }).lean()
    : memoryStore.partners.find((p) => p.online);

  const orderPayload = {
    id: `DK-${Date.now().toString().slice(-6)}`,
    customerName: req.user?.name || String(customerName || 'Guest Shopper').slice(0, 80),
    address: String(address || '742 Evergreen Ave, Downtown').slice(0, 200),
    items: sanitizedItems,
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee,
    total,
    status: 'confirmed',
    assignedPartner: onlinePartner?.name || 'Unassigned',
  };

  if (isMongoConnected()) {
    const created = await OrderModel.create(orderPayload);
    return res.status(201).json(created.toObject());
  }

  const memOrder = { ...orderPayload, createdAt: new Date().toISOString() };
  memoryStore.orders.unshift(memOrder);
  return res.status(201).json(memOrder);
});

app.patch(
  '/api/orders/:id/status',
  requireAuth,
  requireRole('delivery_partner', 'staff', 'admin', 'super_admin'),
  async (req, res) => {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = [
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'out_for_delivery',
      'delivered',
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    if (isMongoConnected()) {
      const updated = await OrderModel.findOneAndUpdate(
        { id },
        { $set: { status } },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ error: 'Order not found.' });
      return res.json(updated);
    }

    const order = memoryStore.orders.find((o) => o.id === id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    order.status = status;
    return res.json(order);
  }
);

app.patch(
  '/api/staff/:id',
  requireAuth,
  requireRole('admin', 'super_admin'),
  async (req, res) => {
    if (isMongoConnected()) {
      const member = await StaffModel.findOne({ id: req.params.id });
      if (!member) return res.status(404).json({ error: 'Staff member not found.' });
      member.shiftActive = !member.shiftActive;
      await member.save();
      return res.json(member.toObject());
    }

    const member = memoryStore.staff.find((s) => s.id === req.params.id);
    if (!member) return res.status(404).json({ error: 'Staff member not found.' });
    member.shiftActive = !member.shiftActive;
    return res.json(member);
  }
);

app.patch(
  '/api/partners/:id',
  requireAuth,
  requireRole('delivery_partner', 'admin', 'super_admin'),
  async (req, res) => {
    if (isMongoConnected()) {
      const partner = await PartnerModel.findOne({ id: req.params.id });
      if (!partner) return res.status(404).json({ error: 'Delivery partner not found.' });
      partner.online = !partner.online;
      await partner.save();
      return res.json(partner.toObject());
    }

    const partner = memoryStore.partners.find((p) => p.id === req.params.id);
    if (!partner) return res.status(404).json({ error: 'Delivery partner not found.' });
    partner.online = !partner.online;
    return res.json(partner);
  }
);

app.patch(
  '/api/system/flags',
  requireAuth,
  requireRole('super_admin'),
  async (req, res) => {
    const updates = {};
    if (req.body.expressGrocery12Min !== undefined) {
      updates.expressGrocery12Min = Boolean(req.body.expressGrocery12Min);
    }
    if (req.body.surgePricingEnabled !== undefined) {
      updates.surgePricingEnabled = Boolean(req.body.surgePricingEnabled);
    }
    if (req.body.maintenanceMode !== undefined) {
      updates.maintenanceMode = Boolean(req.body.maintenanceMode);
    }
    if (req.body.platformCommissionPct !== undefined) {
      const pct = Number(req.body.platformCommissionPct);
      if (!Number.isFinite(pct) || pct < 5 || pct > 30) {
        return res.status(400).json({ error: 'Commission must be between 5% and 30%.' });
      }
      updates.platformCommissionPct = Math.round(pct);
    }

    if (isMongoConnected()) {
      const updated = await SystemFlagsModel.findOneAndUpdate(
        { key: 'global' },
        { $set: updates },
        { new: true, upsert: true }
      ).lean();
      return res.json(updated);
    }

    memoryStore.systemFlags = { ...memoryStore.systemFlags, ...updates };
    return res.json(memoryStore.systemFlags);
  }
);

// Global error handler (no stack trace leakage)
app.use((err, _req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ error: 'CORS policy denied this origin.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Dasi Kitchen API (MongoDB + JWT + Hardened) listening on http://localhost:${PORT}`);
  });
});
