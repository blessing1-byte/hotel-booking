import slugify from 'slugify';
import prisma from '../configs/prisma.js';
import { toJSONSafe, HttpError } from '../utils/serialize.js';

const PURPOSES = ['SALE', 'RENT', 'SHORTLET', 'LEASE'];
const PERIODS = ['TOTAL', 'YEAR', 'MONTH', 'NIGHT'];
const FURNISHING = ['UNFURNISHED', 'SEMI', 'FURNISHED'];
const STATUSES = ['DRAFT', 'PUBLISHED', 'SOLD', 'LET'];

const int = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : undefined;
};
const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : undefined;
};
const up = (v) => (typeof v === 'string' ? v.toUpperCase() : v);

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
  lat: true,
  lng: true,
  bedrooms: true,
  bathrooms: true,
  toilets: true,
  sizeSqm: true,
  images: true,
  featured: true,
  verified: true,
  status: true,
  serviced: true,
  furnishing: true,
  createdAt: true,
};

// Builds a Prisma `where` from query-string filters.
export const buildWhere = (q, { includeAllStatuses = false } = {}) => {
  const where = {};
  if (!includeAllStatuses) where.status = 'PUBLISHED';
  else if (STATUSES.includes(up(q.status))) where.status = up(q.status);

  if (PURPOSES.includes(up(q.purpose))) where.purpose = up(q.purpose);
  if (q.type) {
    const types = String(q.type)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (types.length) where.propertyType = { in: types };
  }
  if (q.state) where.state = { equals: q.state, mode: 'insensitive' };
  if (q.city) where.city = { contains: q.city, mode: 'insensitive' };

  const minPrice = num(q.minPrice),
    maxPrice = num(q.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = BigInt(Math.floor(minPrice));
    if (maxPrice !== undefined) where.price.lte = BigInt(Math.floor(maxPrice));
  }
  if (int(q.beds)) where.bedrooms = { gte: int(q.beds) };
  if (int(q.baths)) where.bathrooms = { gte: int(q.baths) };
  if (FURNISHING.includes(up(q.furnishing))) where.furnishing = up(q.furnishing);
  if (q.serviced === 'true') where.serviced = true;
  if (q.verified === 'true') where.verified = true;
  if (q.featured === 'true') where.featured = true;
  if (q.exact === 'true') where.lat = { not: null };

  if (q.bbox) {
    const [minLat, minLng, maxLat, maxLng] = String(q.bbox).split(',').map(Number);
    if ([minLat, minLng, maxLat, maxLng].every(Number.isFinite)) {
      where.lat = { gte: minLat, lte: maxLat };
      where.lng = { gte: minLng, lte: maxLng };
    }
  }

  if (q.q) {
    const term = String(q.q).trim();
    where.OR = ['title', 'city', 'area', 'address', 'state', 'propertyType'].map((f) => ({
      [f]: { contains: term, mode: 'insensitive' },
    }));
  }
  return where;
};

const orderFor = (sort) =>
  sort === 'price_asc'
    ? { price: 'asc' }
    : sort === 'price_desc'
      ? { price: 'desc' }
      : { createdAt: 'desc' };

// GET /api/properties
export const listProperties = async (req, res) => {
  const where = buildWhere(req.query);
  const page = Math.max(1, int(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, int(req.query.limit) || 12));
  const [total, items] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      select: cardSelect,
      orderBy: orderFor(req.query.sort),
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  res.json(toJSONSafe({ success: true, items, total, page, pages: Math.ceil(total / limit) || 1 }));
};

// GET /api/properties/map — every match that has coordinates, lightweight
export const mapProperties = async (req, res) => {
  const where = buildWhere(req.query);
  // Keep any bbox range from buildWhere; a range already excludes nulls.
  where.lat ??= { not: null };
  where.lng ??= { not: null };
  const items = await prisma.property.findMany({
    where,
    orderBy: orderFor(req.query.sort),
    take: 500,
    select: {
      id: true,
      slug: true,
      title: true,
      price: true,
      pricePeriod: true,
      purpose: true,
      lat: true,
      lng: true,
      images: true,
      city: true,
      state: true,
      bedrooms: true,
    },
  });
  res.json(toJSONSafe({ success: true, items }));
};

// GET /api/properties/:slug
export const getProperty = async (req, res) => {
  const property = await prisma.property.findFirst({
    where: { OR: [{ slug: req.params.slug }, { id: req.params.slug }], status: { not: 'DRAFT' } },
    include: { createdBy: { select: { name: true, image: true } } },
  });
  if (!property) throw new HttpError(404, 'Property not found');

  prisma.property
    .update({ where: { id: property.id }, data: { views: { increment: 1 } } })
    .catch(() => {});

  const similar = await prisma.property.findMany({
    where: {
      id: { not: property.id },
      status: 'PUBLISHED',
      purpose: property.purpose,
      OR: [{ city: property.city }, { propertyType: property.propertyType }],
    },
    select: cardSelect,
    take: 4,
    orderBy: { createdAt: 'desc' },
  });
  res.json(toJSONSafe({ success: true, property, similar }));
};

// GET /api/properties/stats/locations — counts per state for home page tiles
export const locationStats = async (_req, res) => {
  const rows = await prisma.property.groupBy({
    by: ['state'],
    where: { status: 'PUBLISHED' },
    _count: { _all: true },
  });
  res.json({ success: true, items: rows.map((r) => ({ state: r.state, count: r._count._all })) });
};

// ---------- Admin ----------

const cleanStrings = (arr) =>
  Array.isArray(arr) ? arr.map((s) => String(s).trim()).filter(Boolean) : undefined;

// Whitelists and coerces the editable fields from a request body.
const parseBody = (b, { partial = false } = {}) => {
  const d = {};
  const req = (field) => {
    if (!partial && (b[field] === undefined || b[field] === '' || b[field] === null))
      throw new HttpError(400, `${field} is required`);
  };
  ['title', 'description', 'purpose', 'propertyType', 'price', 'state', 'city'].forEach(req);

  for (const f of [
    'title',
    'description',
    'propertyType',
    'state',
    'city',
    'area',
    'address',
    'titleDocument',
    'contactPhone',
    'contactWhatsapp',
  ]) {
    if (b[f] !== undefined) d[f] = b[f] === null ? null : String(b[f]).trim() || null;
  }
  if (b.purpose !== undefined) {
    if (!PURPOSES.includes(up(b.purpose))) throw new HttpError(400, 'Invalid purpose');
    d.purpose = up(b.purpose);
  }
  if (b.pricePeriod !== undefined) {
    if (!PERIODS.includes(up(b.pricePeriod))) throw new HttpError(400, 'Invalid price period');
    d.pricePeriod = up(b.pricePeriod);
  }
  if (b.furnishing !== undefined) {
    if (!FURNISHING.includes(up(b.furnishing))) throw new HttpError(400, 'Invalid furnishing');
    d.furnishing = up(b.furnishing);
  }
  if (b.status !== undefined) {
    if (!STATUSES.includes(up(b.status))) throw new HttpError(400, 'Invalid status');
    d.status = up(b.status);
  }
  if (b.price !== undefined) {
    const p = num(String(b.price).replace(/[, ₦]/g, ''));
    if (p === undefined || p < 0) throw new HttpError(400, 'Invalid price');
    d.price = BigInt(Math.round(p));
  }
  for (const f of ['bedrooms', 'bathrooms', 'toilets'])
    if (b[f] !== undefined) d[f] = Math.max(0, int(b[f]) || 0);
  if (b.sizeSqm !== undefined) d.sizeSqm = int(b.sizeSqm) ?? null;
  for (const f of ['lat', 'lng'])
    if (b[f] !== undefined) d[f] = b[f] === null || b[f] === '' ? null : (num(b[f]) ?? null);
  for (const f of ['serviced', 'newlyBuilt', 'featured', 'verified'])
    if (b[f] !== undefined) d[f] = Boolean(b[f]);
  if (b.features !== undefined) d.features = cleanStrings(b.features) || [];
  if (b.images !== undefined) d.images = cleanStrings(b.images) || [];

  if (!partial && d.status === 'PUBLISHED' && (!d.images || d.images.length === 0))
    throw new HttpError(400, 'Add at least one photo before publishing');
  return d;
};

const makeSlug = (title) =>
  `${slugify(title, { lower: true, strict: true }).slice(0, 70)}-${Math.random().toString(36).slice(2, 8)}`;

// GET /api/admin/properties
export const adminListProperties = async (req, res) => {
  const where = buildWhere(req.query, { includeAllStatuses: true });
  const page = Math.max(1, int(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, int(req.query.limit) || 20));
  const [total, items] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      orderBy: orderFor(req.query.sort),
      skip: (page - 1) * limit,
      take: limit,
      select: {
        ...cardSelect,
        views: true,
        _count: { select: { enquiries: true, inspections: true, favourites: true } },
      },
    }),
  ]);
  res.json(toJSONSafe({ success: true, items, total, page, pages: Math.ceil(total / limit) || 1 }));
};

// GET /api/admin/properties/:id
export const adminGetProperty = async (req, res) => {
  const property = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!property) throw new HttpError(404, 'Property not found');
  res.json(toJSONSafe({ success: true, property }));
};

// POST /api/admin/properties
export const createProperty = async (req, res) => {
  const data = parseBody(req.body);
  const property = await prisma.property.create({
    data: { ...data, slug: makeSlug(data.title), createdById: req.user.id },
  });
  res.status(201).json(toJSONSafe({ success: true, property }));
};

// PUT /api/admin/properties/:id
export const updateProperty = async (req, res) => {
  const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new HttpError(404, 'Property not found');
  const data = parseBody(req.body, { partial: true });
  const images = data.images ?? existing.images;
  if ((data.status ?? existing.status) === 'PUBLISHED' && images.length === 0)
    throw new HttpError(400, 'Add at least one photo before publishing');
  const property = await prisma.property.update({ where: { id: existing.id }, data });
  res.json(toJSONSafe({ success: true, property }));
};

// DELETE /api/admin/properties/:id
export const deleteProperty = async (req, res) => {
  await prisma.property.delete({ where: { id: req.params.id } }).catch(() => {
    throw new HttpError(404, 'Property not found');
  });
  res.json({ success: true });
};
