import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const basePrisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: ["query"],
  });

export const prisma = basePrisma.$extends({
  query: {
    user: {
      async create({ args, query }) {
        // if (process.env.ALLOW_PUBLIC_SIGNUP !== "true") {
        //    throw new Error("DAL SECURITY: User creation is disabled at the database adapter level.");
        // }
        return query(args);
      }
    }
  }
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = basePrisma;
