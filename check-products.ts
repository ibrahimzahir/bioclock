
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.product.count();
    console.log(`Total products: ${count}`);
    const products = await prisma.product.findMany({ take: 5, select: { id: true, name: true } });
    console.log('First 5 products:', products);
  } catch (error) {
    console.error('Error fetching products:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
