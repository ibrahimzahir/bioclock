'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function addProductToStack(stackId: string, productId: string) {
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

  // Get max order
  const lastItem = await prisma.stackProduct.findFirst({
      where: { stackId },
      orderBy: { order: 'desc' }
  });
  const newOrder = (lastItem?.order || 0) + 1;

  await prisma.stackProduct.create({
      data: {
          stackId,
          productId,
          order: newOrder
      }
  });

  revalidatePath(`/admin/stacks/${stackId}`);
}

export async function removeProductFromStack(stackProductId: string, stackId: string) {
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

    await prisma.stackProduct.delete({
        where: { id: stackProductId }
    });

    revalidatePath(`/admin/stacks/${stackId}`);
}
