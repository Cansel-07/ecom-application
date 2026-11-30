import "server-only";
import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient across hot-reloads in dev and across route
// handlers/server actions in prod, instead of each file creating its own.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
