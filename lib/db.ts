import { PrismaClient } from '@prisma/client';

// In dev, Next.js hot-reloads modules, which would create a new PrismaClient
// per reload and exhaust the database connection pool. The global singleton
// dance below keeps a single instance across reloads.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
