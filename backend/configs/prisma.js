import { PrismaClient } from '@prisma/client';

// Reuse one client across hot reloads / serverless invocations
const globalForPrisma = globalThis;
const prisma = globalForPrisma.__prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.__prisma = prisma;

export default prisma;
