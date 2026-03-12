'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { createToolSchema } from "@/lib/zodSchemas";

export async function getTools() {
  return prisma.tool.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      tags: {
        include: {
          tag: true
        }
      }
    }
  });
}

export async function getPublishedTools() {
  return prisma.tool.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      tags: {
        include: {
          tag: true
        }
      }
    }
  });
}

export async function getToolsByCategory() {
  const categories = await prisma.toolCategory.findMany({
    orderBy: { order: 'asc' },
    include: {
      tools: {
        where: { isPublished: true },
        include: {
          tags: {
            include: { tag: true }
          }
        }
      }
    }
  });
  
  return categories.filter(cat => cat.tools.length > 0);
}

export async function getToolById(id: string) {
  return prisma.tool.findUnique({
    where: { id },
    include: {
      category: true,
      tags: {
        include: {
          tag: true
        }
      }
    }
  });
}

export async function getToolBySlug(slug: string) {
  return prisma.tool.findUnique({
    where: { slug },
    include: {
      category: true,
      tags: {
        include: {
          tag: true
        }
      }
    }
  });
}

export async function createTool(formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Parse tagIds from comma-separated string
  const tagIdsStr = formData.get("tagIds") as string;
  const tagIds = tagIdsStr 
    ? tagIdsStr.split(",").map(id => id.trim()).filter(Boolean) 
    : [];

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    title: formData.get("title") || undefined,
    description: formData.get("description"),
    usage: formData.get("usage") || undefined,
    advantages: formData.get("advantages") || undefined,
    image: formData.get("image") || undefined,
    websiteUrl: formData.get("websiteUrl") || undefined,
    docsUrl: formData.get("docsUrl") || undefined,
    isPublished: formData.get("isPublished") === "true",
    categoryId: formData.get("categoryId"),
    tagIds,
  };

  const result = createToolSchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  const tool = await prisma.tool.create({
    data: {
      name: data.name,
      slug: data.slug,
      title: data.title,
      description: data.description,
      usage: data.usage,
      advantages: data.advantages,
      image: data.image,
      websiteUrl: data.websiteUrl,
      docsUrl: data.docsUrl,
      isPublished: data.isPublished,
      categoryId: data.categoryId,
    }
  });

  // Create tag relations
  if (tagIds.length > 0) {
    await prisma.toolToTag.createMany({
      data: tagIds.map(tagId => ({
        toolId: tool.id,
        tagId,
      }))
    });
  }

  revalidatePath("/admin/tools");
  revalidatePath("/");
  return { success: true };
}

export async function updateTool(id: string, formData: FormData) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Parse tagIds from comma-separated string
  const tagIdsStr = formData.get("tagIds") as string;
  const tagIds = tagIdsStr 
    ? tagIdsStr.split(",").map(tid => tid.trim()).filter(Boolean) 
    : [];

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    title: formData.get("title") || undefined,
    description: formData.get("description"),
    usage: formData.get("usage") || undefined,
    advantages: formData.get("advantages") || undefined,
    image: formData.get("image") || undefined,
    websiteUrl: formData.get("websiteUrl") || undefined,
    docsUrl: formData.get("docsUrl") || undefined,
    isPublished: formData.get("isPublished") === "true",
    categoryId: formData.get("categoryId"),
    tagIds,
  };

  const result = createToolSchema.safeParse(rawData);

  if (!result.success) {
    console.error("Validation failed", result.error.flatten());
    throw new Error("Invalid form data");
  }

  const data = result.data;

  // Update tool
  await prisma.tool.update({
    where: { id },
    data: {
      name: data.name,
      slug: data.slug,
      title: data.title,
      description: data.description,
      usage: data.usage,
      advantages: data.advantages,
      image: data.image,
      websiteUrl: data.websiteUrl,
      docsUrl: data.docsUrl,
      isPublished: data.isPublished,
      categoryId: data.categoryId,
    }
  });

  // Update tag relations: delete existing, create new
  await prisma.toolToTag.deleteMany({
    where: { toolId: id }
  });

  if (tagIds.length > 0) {
    await prisma.toolToTag.createMany({
      data: tagIds.map(tagId => ({
        toolId: id,
        tagId,
      }))
    });
  }

  revalidatePath("/admin/tools");
  revalidatePath("/");
  return { success: true };
}

export async function deleteTool(id: string) {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  await prisma.tool.delete({
    where: { id }
  });

  revalidatePath("/admin/tools");
  revalidatePath("/");
  return { success: true };
}
