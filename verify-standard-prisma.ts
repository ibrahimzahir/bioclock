import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
    adapter,
    log: ["query", "info", "warn", "error"]
});

async function main() {
  console.log("Attempting to connect with standard Prisma Client...");
  const count = await prisma.user.count();
  console.log("Connection successful. User count:", count);
}

main()
  .catch((e) => {
      console.error("Connection failed:");
      console.error(e);
      process.exit(1);
  })
  .finally(() => prisma.$disconnect());
