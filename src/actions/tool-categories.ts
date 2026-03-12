'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { createToolCategorySchema } from "@/lib/zodSchemas";

export async function getToolCategories() {
  return prisma.toolCategory.findMany({
    orderBy: { order: 'asc' },
    include: {
      _count: {
        select: { tools: true }
      }
    }
  });
}

export async function getToolCategoryById(id: string) {
  return prisma.toolCategory.findUnique({
    where: { id },
    include: {
      tools: true
    }
  });
}

export async function createToolCategory(formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    order: formData.get("order") ? Number(formData.get("order")) : 0,
  };

  const result = createToolCategorySchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.toolCategory.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      order: data.order,
    }
  });

  revalidatePath("/admin/tool-categories");
  return { success: true };
}

export async function updateToolCategory(id: string, formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    order: formData.get("order") ? Number(formData.get("order")) : 0,
  };

  const result = createToolCategorySchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.toolCategory.update({
    where: { id },
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      order: data.order,
    }
  });

  revalidatePath("/admin/tool-categories");
  return { success: true };
}

export async function deleteToolCategory(id: string) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Check if category has tools
  const category = await prisma.toolCategory.findUnique({
    where: { id },
    include: { _count: { select: { tools: true } } }
  });

  if (category && category._count.tools > 0) {
    throw new Error("Cannot delete category with existing tools");
  }

  await prisma.toolCategory.delete({
    where: { id }
  });

  revalidatePath("/admin/tool-categories");
  return { success: true };
}
