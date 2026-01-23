import { PrismaClient } from "@/lib/generated/prisma";

const globalForPrisma = globalThis;

export const db =
  globalForPrisma.db ??
  new PrismaClient({
    log: ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.db = db;
}
