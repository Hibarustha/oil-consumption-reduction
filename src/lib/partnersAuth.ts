import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// In-memory store for demo purposes. Replace with a DB in production.
export type Partner = { id: string; email: string; name?: string; passwordHash: string };
const partnersStore: Map<string, Partner> = new Map();

export const PARTNER_JWT_COOKIE = "partner_jwt";
export const PARTNER_JWT_EXPIRES_SEC = 60 * 60 * 24 * 7; // 7 days
const JWT_SECRET = process.env.PARTNERS_JWT_SECRET || "dev-partners-secret";

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: { id: string; email: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: PARTNER_JWT_EXPIRES_SEC });
}

export function verifyToken(token: string): { id: string; email: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

export function findPartnerByEmail(email: string): Partner | null {
  return partnersStore.get(email.toLowerCase()) || null;
}

export function createPartner(email: string, passwordHash: string, name?: string): Partner {
  const partner: Partner = {
    id: "p_" + Math.random().toString(36).slice(2, 10),
    email: email.toLowerCase(),
    name,
    passwordHash,
  };
  partnersStore.set(partner.email, partner);
  return partner;
}

export function serializePartner(p: Partner) {
  return { id: p.id, email: p.email, name: p.name };
}

// Seed a demo partner for testing so login works immediately
(() => {
  try {
    const email = "demo-restaurant@oilsmart.app";
    if (!partnersStore.get(email)) {
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync("OilSmart@123", salt);
      partnersStore.set(email, {
        id: "p_demo",
        email,
        name: "Demo Restaurant",
        passwordHash: hash,
      });
    }

    const plumEmail = "p@gmail.com";
    if (!partnersStore.get(plumEmail)) {
      const salt2 = bcrypt.genSaltSync(10);
      const hash2 = bcrypt.hashSync("plum123", salt2);
      partnersStore.set(plumEmail, {
        id: "p_plum",
        email: plumEmail,
        name: "plum",
        passwordHash: hash2,
      });
    }
  } catch {
    // ignore seed errors in edge runtimes
  }
})();
