'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache"; 
import { createStackSchema } from "@/lib/zodSchemas";
import { StackType } from "@prisma/client";

export async function createStack(formData: FormData) {
  const session = await getSession();

  if (!session || !session.userId) {
      throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true }
  });

  if (!user || user.role !== "ADMIN") {
      throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    sourceUrl: formData.get("sourceUrl"),
    curatorName: formData.get("curatorName"),
    type: formData.get("type"),
    isPublished: formData.get("isPublished") === "true", // FormData from client component might need valid boolean check if stringified? 
    // Actually, in the form onSubmit we append String(value). 
    // If isPublished is boolean true, String(true) is "true". 
    // If false, "false".
    // Check StackForm onSubmit: 
    // formData.append(key, String(value));
    // So "true" or "false".
    // The previous code was: formData.get("isPublished") === "on"; which is for native check boxes.
    // We need to adjust this helper.
    productIds: [], // parsed below
  };

  try {
     const productIdsData = formData.get("productIds") as string;
     if (productIdsData) {
        rawData.productIds = JSON.parse(productIdsData);
     }
  } catch (e) {
      console.error("Failed to parse product IDs", e);
  }
  
  // Correction for isPublished since we are sending string "true"/"false" now
  const isPublishedStr = formData.get("isPublished");
  rawData.isPublished = isPublishedStr === "true";

  const result = createStackSchema.safeParse(rawData);

  if (!result.success) {
      console.error("Validation failed", result.error.flatten());
      throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.stack.create({
      data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          content: data.content,
          coverImage: data.coverImage,
          sourceUrl: data.sourceUrl,
          curatorName: data.curatorName,
          type: data.type as StackType,
          isPublished: data.isPublished,
          userId: session.userId,
          products: {
            create: data.productIds.map((id, index) => ({
                product: { connect: { id } },
                order: index
            }))
          }
      }
  });

  revalidatePath("/admin/stacks");
  return { success: true };
}

export async function updateStack(id: string, formData: FormData) {
  const session = await getSession();

  if (!session || !session.userId) {
      throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true }
  });

  if (!user || user.role !== "ADMIN") {
      throw new Error("Unauthorized");
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    sourceUrl: formData.get("sourceUrl"),
    curatorName: formData.get("curatorName"),
    type: formData.get("type"),
    productIds: [], // parsed below
    isPublished: formData.get("isPublished") === "true",
  };

  try {
     const productIdsData = formData.get("productIds") as string;
     if (productIdsData) {
        rawData.productIds = JSON.parse(productIdsData);
     }
  } catch (e) {
      console.error("Failed to parse product IDs", e);
  }

  const result = createStackSchema.safeParse(rawData);

  if (!result.success) {
      console.error("Validation failed", result.error.flatten());
      throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.$transaction(async (tx) => {
    await tx.stack.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        content: data.content,
        coverImage: data.coverImage,
        isPublished: data.isPublished,
        type: data.type,
        curatorName: data.curatorName,
        sourceUrl: data.sourceUrl,
      }
    });

    // Wipe and recreate stack products
    await tx.stackProduct.deleteMany({
      where: { stackId: id }
    });

    if (data.productIds && data.productIds.length > 0) {
      await tx.stackProduct.createMany({
        data: data.productIds.map((pid, index) => ({
            stackId: id,
            productId: pid,
            order: index
        }))
      });
    }
  });

  revalidatePath("/admin/stacks");
  return { success: true };
}

export async function deleteStack(id: string) {
  const session = await getSession();

  if (!session || !session.userId) {
      throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true }
  });

  if (!user || user.role !== "ADMIN") {
      throw new Error("Unauthorized");
  }

  // Delete related stack products first, then the stack
  await prisma.$transaction(async (tx) => {
    await tx.stackProduct.deleteMany({
      where: { stackId: id }
    });
    await tx.stack.delete({
      where: { id }
    });
  });

  revalidatePath("/admin/stacks");
}
