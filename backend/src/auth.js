import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { isMongoConnected, memoryStore } from './db.js';
import { RevokedTokenModel } from './models.js';

const DEV_FALLBACK_SECRET = 'dasi-kitchen-dev-secret-change-in-prod';
const JWT_SECRET = process.env.JWT_SECRET || DEV_FALLBACK_SECRET;
const JWT_EXPIRES_IN = '7d';

if (process.env.NODE_ENV === 'production' && JWT_SECRET === DEV_FALLBACK_SECRET) {
  throw new Error('FATAL: JWT_SECRET must be set in production.');
}

export function signAuthToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      jti,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export async function verifyAuthToken(token) {
  const payload = jwt.verify(token, JWT_SECRET);
  if (payload?.jti) {
    if (isMongoConnected()) {
      const revoked = await RevokedTokenModel.findOne({ jti: payload.jti }).lean();
      if (revoked) throw new Error('Token has been revoked');
    } else if (memoryStore.revokedJtis.has(payload.jti)) {
      throw new Error('Token has been revoked');
    }
  }
  return payload;
}

export async function revokeAuthToken(token) {
  try {
    const decoded = jwt.decode(token);
    if (decoded?.jti) {
      const expiresAt = new Date((decoded.exp || Math.floor(Date.now() / 1000) + 86400) * 1000);
      if (isMongoConnected()) {
        await RevokedTokenModel.updateOne(
          { jti: decoded.jti },
          { $setOnInsert: { jti: decoded.jti, expiresAt } },
          { upsert: true }
        );
      } else {
        memoryStore.revokedJtis.add(decoded.jti);
      }
    }
  } catch {
    // Ignore malformed token on logout
  }
}

export function extractBearerToken(req) {
  const authHeader = String(req.headers.authorization || '');
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

export async function attachOptionalUser(req, _res, next) {
  const token = extractBearerToken(req);
  if (token) {
    try {
      req.user = await verifyAuthToken(token);
    } catch {
      req.user = null;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  return next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action.' });
    }
    return next();
  };
}
