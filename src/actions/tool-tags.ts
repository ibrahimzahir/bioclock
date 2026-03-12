'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { createToolTagSchema } from "@/lib/zodSchemas";

export async function getToolTags() {
  return prisma.toolTag.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { tools: true }
      }
    }
  });
}

export async function getToolTagById(id: string) {
  return prisma.toolTag.findUnique({
    where: { id }
  });
}

export async function createToolTag(formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
  };

  const result = createToolTagSchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.toolTag.create({
    data: {
      name: data.name,
      slug: data.slug,
    }
  });

  revalidatePath("/admin/tool-tags");
  return { success: true };
}

export async function updateToolTag(id: string, formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
  };

  const result = createToolTagSchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.toolTag.update({
    where: { id },
    data: {
      name: data.name,
      slug: data.slug,
    }
  });

  revalidatePath("/admin/tool-tags");
  return { success: true };
}

export async function deleteToolTag(id: string) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  await prisma.toolTag.delete({
    where: { id }
  });

  revalidatePath("/admin/tool-tags");
  return { success: true };
}
