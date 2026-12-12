import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  DEMO_USERS,
  INITIAL_ORDERS,
  INITIAL_PARTNERS,
  INITIAL_STAFF,
  INITIAL_SYSTEM_FLAGS,
} from './data/roles.js';
import {
  OrderModel,
  PartnerModel,
  StaffModel,
  SystemFlagsModel,
  UserModel,
} from './models.js';

let mongoConnected = false;

export const memoryStore = {
  users: DEMO_USERS.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email.toLowerCase(),
    passwordHash: bcrypt.hashSync(u.password, 10),
    role: u.role,
  })),
  orders: [...INITIAL_ORDERS],
  staff: [...INITIAL_STAFF],
  partners: [...INITIAL_PARTNERS],
  systemFlags: { ...INITIAL_SYSTEM_FLAGS },
  revokedJtis: new Set(),
};

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

async function seedMongoIfEmpty() {
  const userCount = await UserModel.countDocuments();
  if (userCount === 0) {
    await UserModel.insertMany(
      DEMO_USERS.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email.toLowerCase(),
        passwordHash: bcrypt.hashSync(u.password, 10),
        role: u.role,
      }))
    );
  }

  const orderCount = await OrderModel.countDocuments();
  if (orderCount === 0) {
    await OrderModel.insertMany(
      INITIAL_ORDERS.map((o) => ({
        ...o,
        subtotal: Number((o.total - 2.49).toFixed(2)),
        deliveryFee: 2.49,
      }))
    );
  }

  const staffCount = await StaffModel.countDocuments();
  if (staffCount === 0) {
    await StaffModel.insertMany(INITIAL_STAFF);
  }

  const partnerCount = await PartnerModel.countDocuments();
  if (partnerCount === 0) {
    await PartnerModel.insertMany(INITIAL_PARTNERS);
  }

  const flagsCount = await SystemFlagsModel.countDocuments({ key: 'global' });
  if (flagsCount === 0) {
    await SystemFlagsModel.create({ key: 'global', ...INITIAL_SYSTEM_FLAGS });
  }
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dasi_kitchen';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    mongoConnected = true;
    await seedMongoIfEmpty();
    console.log(`Connected to MongoDB at ${uri}`);
  } catch (err) {
    mongoConnected = false;
    console.warn(
      `MongoDB unavailable (${err.message}). Running with in-memory fallback store.`
    );
  }
}
