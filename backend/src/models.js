import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['customer', 'delivery_partner', 'staff', 'admin', 'super_admin'],
      default: 'customer',
    },
  },
  { timestamps: true }
);

const orderItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    source: { type: String, default: 'Dasi Kitchen' },
    price: { type: Number, required: true },
    qty: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    address: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered'],
      default: 'confirmed',
    },
    assignedPartner: { type: String, default: 'Unassigned' },
  },
  { timestamps: true }
);

const staffSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  station: { type: String, required: true },
  shiftActive: { type: Boolean, default: true },
});

const partnerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  vehicle: { type: String, required: true },
  zone: { type: String, required: true },
  online: { type: Boolean, default: true },
  completedToday: { type: Number, default: 0 },
});

const systemFlagsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'global' },
  expressGrocery12Min: { type: Boolean, default: true },
  surgePricingEnabled: { type: Boolean, default: false },
  maintenanceMode: { type: Boolean, default: false },
  platformCommissionPct: { type: Number, default: 15 },
});

const revokedTokenSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const UserModel = mongoose.model('User', userSchema);
export const OrderModel = mongoose.model('Order', orderSchema);
export const StaffModel = mongoose.model('Staff', staffSchema);
export const PartnerModel = mongoose.model('Partner', partnerSchema);
export const SystemFlagsModel = mongoose.model('SystemFlags', systemFlagsSchema);
export const RevokedTokenModel = mongoose.model('RevokedToken', revokedTokenSchema);
