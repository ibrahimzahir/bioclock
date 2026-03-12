'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { createProductSchema } from "@/lib/zodSchemas";

export async function createProduct(formData: FormData) {
  const session = await getSession();

  if (!session) {
      throw new Error("Unauthorized");
  }

  // Parse colorRange from comma-separated string
  const colorRangeStr = formData.get("colorRange") as string;
  const colorRange = colorRangeStr 
    ? colorRangeStr.split(",").map(c => c.trim()).filter(Boolean) 
    : [];

  const rawData = {
    name: formData.get("name"),
    description: formData.get("description"),
    affiliateLink: formData.get("affiliateLink") || undefined,
    image: formData.get("image") || undefined,
    currency: formData.get("currency") || "USD",
    originalPrice: formData.get("originalPrice") ? Number(formData.get("originalPrice")) : undefined,
    salePrice: formData.get("salePrice") ? Number(formData.get("salePrice")) : undefined,
    color: formData.get("color") || undefined,
    colorRange,
    variant: formData.get("variant") || undefined,
    specification: formData.get("specification") || undefined,
    isPromotion: formData.get("isPromotion") === "true",
    saleStartDate: formData.get("saleStartDate") || undefined,
    saleEndDate: formData.get("saleEndDate") || undefined,
  };

  const result = createProductSchema.safeParse(rawData);

  if (!result.success) {
      console.error("Validation failed", result.error.flatten());
      throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.product.create({
      data: {
          name: data.name,
          description: data.description,
          affiliateLink: data.affiliateLink as string,
          image: data.image as string,
          currency: data.currency,
          originalPrice: data.originalPrice,
          salePrice: data.salePrice,
          color: data.color,
          colorRange: data.colorRange || [],
          variant: data.variant,
          specification: data.specification,
          isPromotion: data.isPromotion,
          saleStartDate: data.saleStartDate ? new Date(data.saleStartDate) : null,
          saleEndDate: data.saleEndDate ? new Date(data.saleEndDate) : null,
      }
  });

  revalidatePath("/admin/products");
  return { success: true };
}

export async function updateProduct(id: string, formData: FormData) {
  const session = await getSession();

  if (!session) {
      throw new Error("Unauthorized");
  }

  // Parse colorRange from comma-separated string
  const colorRangeStr = formData.get("colorRange") as string;
  const colorRange = colorRangeStr 
    ? colorRangeStr.split(",").map(c => c.trim()).filter(Boolean) 
    : [];

  const rawData = {
    name: formData.get("name"),
    description: formData.get("description"),
    affiliateLink: formData.get("affiliateLink") || undefined,
    image: formData.get("image") || undefined,
    currency: formData.get("currency") || "USD",
    originalPrice: formData.get("originalPrice") ? Number(formData.get("originalPrice")) : undefined,
    salePrice: formData.get("salePrice") ? Number(formData.get("salePrice")) : undefined,
    color: formData.get("color") || undefined,
    colorRange,
    variant: formData.get("variant") || undefined,
    specification: formData.get("specification") || undefined,
    isPromotion: formData.get("isPromotion") === "true",
    saleStartDate: formData.get("saleStartDate") || undefined,
    saleEndDate: formData.get("saleEndDate") || undefined,
  };

  const result = createProductSchema.safeParse(rawData);

  if (!result.success) {
      console.error("Validation failed", result.error.flatten());
      throw new Error("Invalid form data");
  }

  const data = result.data;

  await prisma.product.update({
      where: { id },
      data: {
          name: data.name,
          description: data.description,
          affiliateLink: data.affiliateLink as string,
          image: data.image as string,
          currency: data.currency,
          originalPrice: data.originalPrice,
          salePrice: data.salePrice,
          color: data.color,
          colorRange: data.colorRange || [],
          variant: data.variant,
          specification: data.specification,
          isPromotion: data.isPromotion,
          saleStartDate: data.saleStartDate ? new Date(data.saleStartDate) : null,
          saleEndDate: data.saleEndDate ? new Date(data.saleEndDate) : null,
      }
  });

  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProduct(id: string) {
  const session = await getSession();

  if (!session) {
      throw new Error("Unauthorized");
  }

  await prisma.product.delete({
      where: { id }
  });

  revalidatePath("/admin/products");
  return { success: true };
}
