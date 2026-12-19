import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5 }),
  });
}

// Reuse one client across hot reloads in development and warm serverless invocations in production.
export const db = globalForPrisma.prisma ?? createClient();

globalForPrisma.prisma = db;
