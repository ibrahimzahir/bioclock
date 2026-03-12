import { PrismaClient, StackType } from '@prisma/client';
import "dotenv/config";

// Mock slug generation if simple import fails, or use relative path if ts-node handles it. 
// For simplicity in seed, let's just make a simple slug function to avoid path alias headaches in seed.
function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Better Auth imports removed

async function main() {
  // 1. Clean up existing data to avoid unique constraint errors or foreign key issues
  // We need to delete Stacks first because they depend on User
  console.log("Cleaning up database...");
  await prisma.stackProduct.deleteMany({});
  await prisma.stack.deleteMany({});
  await prisma.product.deleteMany({});
  
  // Clean up user and accounts to ensure auth is fresh
  // Note: deleting user cascades to account/session usually, but let's be safe
  await prisma.account.deleteMany({}); 
  await prisma.user.deleteMany({
      where: { email: "admin@example.com" } 
  });

  
  // Now we can handle the user
  const adminEmail = "admin@example.com";
  const plainPassword = process.env.ADMIN_PASSWORD || "password123";
  const name = "Admin User";
  
  console.log("Creating admin user...");
  
  // Hash password manually
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const createdUser = await prisma.user.create({
      data: {
          email: adminEmail,
          password: hashedPassword,
          name: name,
          role: "ADMIN"
      }
  });

  // Fetch the user to get the ID for relations
  let user = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!user) {
    throw new Error("Failed to create user via Better Auth");
  }

  // Ensure role is admin
  if (user.role !== "ADMIN") {
      user = await prisma.user.update({
          where: { id: user.id },
          data: { role: "ADMIN" }
      });
  }
  console.log("Admin user ready.");

  // --- PRODUCTS ---
  const productsData = [
    {
      name: "MacBook Pro 14 M4 Max",
      description: "The ultimate laptop for developers. Blazing fast, cool, and silent.",
      affiliateLink: "https://apple.com/macbook-pro",
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=1000",
      price: 3199.00,
      category: "Hardware"
    },
    {
      name: "Keychron Q1 Pro",
      description: "A premium mechanical keyboard with QMK/VIA support and aluminum chassis.",
      affiliateLink: "https://keychron.com",
      image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=1000",
      price: 199.00,
      category: "Hardware"
    },
    {
      name: "MX Master 3S",
      description: "The best productivity mouse with silent clicks and ergonomic design.",
      affiliateLink: "https://logitech.com",
      image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=1000",
      price: 99.00,
      category: "Hardware"
    },
    {
      name: "Cursor AI",
      description: "The AI-first code editor. Built on VS Code, but much smarter.",
      affiliateLink: "https://cursor.sh",
      image: "https://framerusercontent.com/images/gOdbjJ5iGbcTjjyq3x6Cq4fP4.png?scale=down-to=1024",
      price: 20.00,
      category: "Software"
    },
    {
      name: "Raycast",
      description: "Replace Spotlight with a powerful launcher. Scripts, extensions, and more.",
      affiliateLink: "https://raycast.com",
      image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=1000",
      price: 0.00,
      category: "Software"
    },
    {
      name: "Herman Miller Aeron",
      description: "The gold standard for office chairs. Your back will thank you.",
      affiliateLink: "https://hermanmiller.com",
      image: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&q=80&w=1000",
      price: 1495.00,
      category: "Furniture"
    }
  ];

  const createdProducts = [];
  for (const p of productsData) {
    const product = await prisma.product.create({
      data: {
        ...p,
        currency: "USD",
      }
    });
    createdProducts.push(product);
  }
  console.log(`Seeded ${createdProducts.length} products.`);

  // --- STACKS ---

  // Stack 1: The Modern AI Engineer
  const aiEngineerStack = await prisma.stack.create({
    data: {
      name: "The Modern AI Engineer 2026",
      slug: "modern-ai-engineer-2026",
      description: "A complete setup for building AI applications in 2026. From hardware to software.",
      type: StackType.PERSONAL,
      isPublished: true,
      userId: user.id,
      coverImage: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=1000",
    }
  });

  // Link products to Stack 1
  const stack1Products = createdProducts.filter(p => ["MacBook Pro 14 M4 Max", "Cursor AI", "Raycast"].includes(p.name));
  await prisma.stackProduct.createMany({
    data: stack1Products.map((p, idx) => ({
      stackId: aiEngineerStack.id,
      productId: p.id,
      order: idx
    }))
  });

  // Stack 2: Ultimate WFH Desk
  const wfhStack = await prisma.stack.create({
    data: {
        name: "Ultimate WFH Desk Setup",
        slug: "ultimate-wfh-desk-setup",
        description: "Ergonomics meets productivity. The best gear for working from home.",
        type: StackType.PERSONAL,
        isPublished: true,
        userId: user.id,
        coverImage: "https://images.unsplash.com/photo-1493934558415-9d19f0b2b4d2?auto=format&fit=crop&q=80&w=1000",
    }
  });

  // Link products to Stack 2
  const stack2Products = createdProducts.filter(p => 
      ["MacBook Pro 14 M4 Max", "Keychron Q1 Pro", "MX Master 3S", "Herman Miller Aeron"].includes(p.name)
  );
  await prisma.stackProduct.createMany({
    data: stack2Products.map((p, idx) => ({
      stackId: wfhStack.id,
      productId: p.id,
      order: idx
    }))
  });

  // Stack 3: Curated
  const curatedStack = await prisma.stack.create({
    data: {
        name: "MKBHD's Video Editing Rig",
        slug: "mkbhd-video-editing-rig",
        description: "The simplified version of what Marques uses to edit 8K videos.",
        type: StackType.CURATED,
        curatorName: "Marques Brownlee",
        sourceUrl: "https://youtube.com/mkbhd",
        isPublished: true,
        userId: user.id,
        coverImage: "https://images.unsplash.com/photo-1535016120720-40c6874c3b13?auto=format&fit=crop&q=80&w=1000",
    }
  });
   // Link products to Stack 3
  const stack3Products = createdProducts.filter(p => ["MacBook Pro 14 M4 Max", "MX Master 3S"].includes(p.name));
  await prisma.stackProduct.createMany({
    data: stack3Products.map((p, idx) => ({
      stackId: curatedStack.id,
      productId: p.id,
      order: idx
    }))
  });

  // Stack 4: Minimalist Developer Setup (NEW)
  const minimalistStack = await prisma.stack.create({
    data: {
        name: "Minimalist Developer Setup",
        slug: "minimalist-developer-setup",
        description: "Less is more. A clean, distraction-free environment for deep work.",
        type: StackType.PERSONAL,
        isPublished: true,
        userId: user.id,
        coverImage: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&q=80&w=1000",
    }
  });

  // Link products to Stack 4
  const stack4Products = createdProducts.filter(p => ["MacBook Pro 14 M4 Max", "Raycast"].includes(p.name));
  await prisma.stackProduct.createMany({
    data: stack4Products.map((p, idx) => ({
      stackId: minimalistStack.id,
      productId: p.id,
      order: idx
    }))
  });

  console.log("Seeding completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
