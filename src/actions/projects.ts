"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { z } from "zod";

const CreateProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().optional(),
  coverImage: z.string().optional(),
  isPublished: z.boolean().default(false),
  products: z.array(z.string()).optional(), // Array of product IDs
});

export async function createProject(formData: FormData) {
  const rawData = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    content: formData.get("content"),
    excerpt: formData.get("excerpt"),
    coverImage: formData.get("coverImage"),
    isPublished: formData.get("isPublished") === "true",
    products: formData.getAll("products"),
  };

  // Safe parse
  const validatedData = CreateProjectSchema.parse(rawData);

  // Get current user ID (mock for now or from session)
  // For now assuming existing admin user or first user
  // Secure Admin Check
  const session = await getSession();
  if (!session || !session.userId) throw new Error("Unauthorized");
  
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true }
  });

  if (!user || user.role !== "ADMIN") throw new Error("Unauthorized");

  await prisma.project.create({
    data: {
      title: validatedData.title,
      slug: validatedData.slug,
      content: validatedData.content,
      excerpt: validatedData.excerpt,
      coverImage: validatedData.coverImage,
      isPublished: validatedData.isPublished,
      userId: user.id,
      products: {
        create: validatedData.products?.map((productId) => ({
          product: { connect: { id: productId } },
        })),
      },
    },
  });

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  return { success: true };
}

export async function updateProject(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || !session.userId) throw new Error("Unauthorized");
  
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true }
  });

  if (!user || user.role !== "ADMIN") throw new Error("Unauthorized");

     const rawData = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    content: formData.get("content"),
    excerpt: formData.get("excerpt"),
    coverImage: formData.get("coverImage"),
    isPublished: formData.get("isPublished") === "true",
    products: formData.getAll("products"), // IDs as strings
  };

  const validatedData = CreateProjectSchema.parse(rawData);

  // Transaction to update project and sync products
  await prisma.$transaction(async (tx) => {
      // 1. Update basic fields
      await tx.project.update({
          where: { id },
          data: {
              title: validatedData.title,
              slug: validatedData.slug,
              content: validatedData.content,
              excerpt: validatedData.excerpt,
              coverImage: validatedData.coverImage,
              isPublished: validatedData.isPublished,
          }
      });

      // 2. Sync products (delete all and recreate for simplicity, or smart diff)
      // Delete existing
      await tx.projectProduct.deleteMany({
          where: { projectId: id }
      });

      // Create new
      if (validatedData.products && validatedData.products.length > 0) {
          await tx.projectProduct.createMany({
              data: validatedData.products.map(productId => ({
                  projectId: id,
                  productId: productId
              }))
          });
      }
  });

  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/projects");
  return { success: true };
}

export async function deleteProject(id: string) {
    const session = await getSession();
    if (!session || !session.userId) throw new Error("Unauthorized");
    
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true }
    });
  
    if (!user || user.role !== "ADMIN") throw new Error("Unauthorized");

    await prisma.project.delete({ where: { id }});
    revalidatePath("/admin/projects");
}
