import { clerkClient, verifyToken } from '@clerk/express';
import prisma from '../configs/prisma.js';
import { adminEmails } from '../utils/serialize.js';

// Verifies the Clerk session token from "Authorization: Bearer <jwt>".
// We verify it ourselves (rather than clerkMiddleware/getAuth) so we can allow
// clock skew: Clerk tokens live ~60s, and a machine clock that is ~30s off makes
// every token look "not active yet" and the user appear signed out.
const CLOCK_SKEW_MS = 60_000;
const getAuth = async (req) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return { userId: null };
  try {
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
      clockSkewInMs: CLOCK_SKEW_MS,
    });
    return { userId: payload.sub };
  } catch (err) {
    console.log('Auth token rejected:', err.reason || err.message);
    return { userId: null };
  }
};

const nameOf = (u) =>
  [u.firstName, u.lastName].filter(Boolean).join(' ') ||
  u.username ||
  u.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
  'User';

const primaryEmail = (u) =>
  (
    u.emailAddresses?.find((e) => e.id === u.primaryEmailAddressId) || u.emailAddresses?.[0]
  )?.emailAddress?.toLowerCase();

// Keeps Clerk's publicMetadata.role in step with the DB role so the
// frontend can show/hide admin UI from the session alone.
export const setClerkRole = async (userId, role) => {
  await clerkClient.users.updateUserMetadata(userId, {
    publicMetadata: { role: role === 'ADMIN' ? 'admin' : 'user' },
  });
};

// Create or update a local user from a Clerk user object (API or webhook shape).
export const upsertFromClerk = async (clerkUser) => {
  const email = primaryEmail(clerkUser);
  const shouldBeAdmin = email && adminEmails().includes(email);
  const data = {
    name: nameOf(clerkUser),
    email: email || `${clerkUser.id}@no-email.local`,
    image: clerkUser.imageUrl || null,
  };
  const existing = await prisma.user.findUnique({ where: { id: clerkUser.id } });
  const role = shouldBeAdmin ? 'ADMIN' : existing?.role || 'USER';
  const user = await prisma.user.upsert({
    where: { id: clerkUser.id },
    create: { id: clerkUser.id, ...data, role },
    update: { ...data, role },
  });
  if (clerkUser.publicMetadata?.role !== (role === 'ADMIN' ? 'admin' : 'user')) {
    await setClerkRole(user.id, role).catch((e) =>
      console.log('Clerk role sync failed:', e.message),
    );
  }
  return user;
};

// Attaches req.user when signed in; never rejects.
export const optionalAuth = async (req, _res, next) => {
  try {
    const { userId } = await getAuth(req);
    if (userId) req.user = await loadUser(userId);
    next();
  } catch (err) {
    next(err);
  }
};

const loadUser = async (userId) => {
  let user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    user = await upsertFromClerk(await clerkClient.users.getUser(userId));
  } else if (user.role !== 'ADMIN' && adminEmails().includes(user.email.toLowerCase())) {
    user = await prisma.user.update({ where: { id: userId }, data: { role: 'ADMIN' } });
    await setClerkRole(userId, 'ADMIN').catch(() => {});
  }
  return user;
};

export const requireAuth = async (req, res, next) => {
  try {
    const { userId } = await getAuth(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Please sign in' });
    req.user = await loadUser(userId);
    next();
  } catch (err) {
    next(err);
  }
};

export const requireAdmin = [
  requireAuth,
  (req, res, next) => {
    if (req.user?.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Admins only' });
    next();
  },
];
