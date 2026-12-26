import prisma from '../configs/prisma.js';
import { toJSONSafe, HttpError } from '../utils/serialize.js';
import { setClerkRole } from '../middleware/auth.js';

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  purpose: true,
  propertyType: true,
  price: true,
  pricePeriod: true,
  state: true,
  city: true,
  area: true,
  bedrooms: true,
  bathrooms: true,
  toilets: true,
  images: true,
  verified: true,
  featured: true,
  status: true,
};

// GET /api/me
export const me = async (req, res) => {
  const favouriteIds = (
    await prisma.favourite.findMany({
      where: { userId: req.user.id },
      select: { propertyId: true },
    })
  ).map((f) => f.propertyId);
  res.json({ success: true, user: req.user, favouriteIds });
};

// PATCH /api/me — phone number for inspections/enquiries
export const updateMe = async (req, res) => {
  const phone = req.body.phone ? String(req.body.phone).trim().slice(0, 20) : null;
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { phone } });
  res.json({ success: true, user });
};

// ----- Favourites -----
export const listFavourites = async (req, res) => {
  const favs = await prisma.favourite.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { property: { select: cardSelect } },
  });
  res.json(toJSONSafe({ success: true, items: favs.map((f) => f.property) }));
};

export const addFavourite = async (req, res) => {
  const { propertyId } = req.params;
  const exists = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true },
  });
  if (!exists) throw new HttpError(404, 'Property not found');
  await prisma.favourite.upsert({
    where: { userId_propertyId: { userId: req.user.id, propertyId } },
    create: { userId: req.user.id, propertyId },
    update: {},
  });
  res.json({ success: true });
};

export const removeFavourite = async (req, res) => {
  await prisma.favourite.deleteMany({
    where: { userId: req.user.id, propertyId: req.params.propertyId },
  });
  res.json({ success: true });
};

// ----- Enquiries -----
export const createEnquiry = async (req, res) => {
  const { propertyId, name, email, phone, message } = req.body;
  if (!propertyId || !message?.trim()) throw new HttpError(400, 'Message is required');
  const senderName = (name || req.user?.name || '').trim();
  const senderEmail = (email || req.user?.email || '').trim();
  if (!senderName || !/^\S+@\S+\.\S+$/.test(senderEmail))
    throw new HttpError(400, 'Name and a valid email are required');
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true },
  });
  if (!property) throw new HttpError(404, 'Property not found');
  const enquiry = await prisma.enquiry.create({
    data: {
      propertyId,
      userId: req.user?.id || null,
      name: senderName.slice(0, 100),
      email: senderEmail.slice(0, 200),
      phone: phone ? String(phone).slice(0, 20) : null,
      message: String(message).slice(0, 2000),
    },
  });
  res.status(201).json({ success: true, enquiry });
};

// ----- Inspections -----
const SLOTS = ['09:00 - 11:00', '11:00 - 13:00', '13:00 - 15:00', '15:00 - 17:00'];
export const createInspection = async (req, res) => {
  const { propertyId, date, timeSlot, phone, note } = req.body;
  if (!propertyId || !date || !SLOTS.includes(timeSlot))
    throw new HttpError(400, 'Pick a date and time slot');
  const when = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (Number.isNaN(when.getTime()) || when < today) throw new HttpError(400, 'Pick a future date');
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true },
  });
  if (!property) throw new HttpError(404, 'Property not found');
  const clash = await prisma.inspection.findFirst({
    where: { propertyId, userId: req.user.id, status: { in: ['PENDING', 'APPROVED'] } },
  });
  if (clash) throw new HttpError(409, 'You already have an inspection booked for this property');
  const inspection = await prisma.inspection.create({
    data: {
      propertyId,
      userId: req.user.id,
      date: when,
      timeSlot,
      phone: phone ? String(phone).slice(0, 20) : req.user.phone,
      note: note ? String(note).slice(0, 1000) : null,
    },
  });
  if (phone && !req.user.phone)
    await prisma.user.update({
      where: { id: req.user.id },
      data: { phone: String(phone).slice(0, 20) },
    });
  res.status(201).json({ success: true, inspection });
};

export const myInspections = async (req, res) => {
  const items = await prisma.inspection.findMany({
    where: { userId: req.user.id },
    orderBy: { date: 'desc' },
    include: { property: { select: cardSelect } },
  });
  res.json(toJSONSafe({ success: true, items }));
};

export const cancelInspection = async (req, res) => {
  const ins = await prisma.inspection.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!ins) throw new HttpError(404, 'Inspection not found');
  if (!['PENDING', 'APPROVED'].includes(ins.status))
    throw new HttpError(400, 'This inspection can no longer be cancelled');
  await prisma.inspection.update({
    where: { id: ins.id },
    data: { status: 'DECLINED', note: [ins.note, 'Cancelled by user'].filter(Boolean).join(' — ') },
  });
  res.json({ success: true });
};

// ---------- Admin ----------
export const adminStats = async (_req, res) => {
  const [
    total,
    published,
    drafts,
    newEnquiries,
    pendingInspections,
    users,
    recentEnquiries,
    upcoming,
  ] = await Promise.all([
    prisma.property.count(),
    prisma.property.count({ where: { status: 'PUBLISHED' } }),
    prisma.property.count({ where: { status: 'DRAFT' } }),
    prisma.enquiry.count({ where: { status: 'NEW' } }),
    prisma.inspection.count({ where: { status: 'PENDING' } }),
    prisma.user.count(),
    prisma.enquiry.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { property: { select: { title: true, slug: true } } },
    }),
    prisma.inspection.findMany({
      take: 5,
      where: {
        status: { in: ['PENDING', 'APPROVED'] },
        date: { gte: new Date(new Date().toDateString()) },
      },
      orderBy: { date: 'asc' },
      include: {
        property: { select: { title: true, slug: true } },
        user: { select: { name: true } },
      },
    }),
  ]);
  res.json({
    success: true,
    stats: { total, published, drafts, newEnquiries, pendingInspections, users },
    recentEnquiries,
    upcoming,
  });
};

export const adminEnquiries = async (req, res) => {
  const where = ['NEW', 'READ', 'REPLIED'].includes(req.query.status)
    ? { status: req.query.status }
    : {};
  const items = await prisma.enquiry.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { property: { select: { id: true, title: true, slug: true } } },
  });
  res.json({ success: true, items });
};

export const adminUpdateEnquiry = async (req, res) => {
  if (!['NEW', 'READ', 'REPLIED'].includes(req.body.status))
    throw new HttpError(400, 'Invalid status');
  const enquiry = await prisma.enquiry.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json({ success: true, enquiry });
};

export const adminInspections = async (req, res) => {
  const where = ['PENDING', 'APPROVED', 'DECLINED', 'COMPLETED'].includes(req.query.status)
    ? { status: req.query.status }
    : {};
  const items = await prisma.inspection.findMany({
    where,
    orderBy: { date: 'asc' },
    take: 200,
    include: {
      property: { select: { id: true, title: true, slug: true, city: true, state: true } },
      user: { select: { name: true, email: true, phone: true } },
    },
  });
  res.json({ success: true, items });
};

export const adminUpdateInspection = async (req, res) => {
  if (!['PENDING', 'APPROVED', 'DECLINED', 'COMPLETED'].includes(req.body.status))
    throw new HttpError(400, 'Invalid status');
  const inspection = await prisma.inspection.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json({ success: true, inspection });
};

export const adminUsers = async (req, res) => {
  const q = req.query.q?.trim();
  const items = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {},
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  res.json({ success: true, items });
};

export const adminSetRole = async (req, res) => {
  const role = req.body.role;
  if (!['USER', 'ADMIN'].includes(role)) throw new HttpError(400, 'Invalid role');
  if (req.params.id === req.user.id && role !== 'ADMIN')
    throw new HttpError(400, "You can't remove your own admin access");
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { role } });
  await setClerkRole(user.id, role);
  res.json({ success: true, user });
};
