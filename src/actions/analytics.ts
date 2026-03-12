'use server';

import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export async function trackClick(productId: string, stackId?: string) {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "unknown";
  const ip = headersList.get("x-forwarded-for") || "unknown"; // rigorous IP hashing requires more logic/salt

  // Simple logging for now
  await prisma.clickEvent.create({
      data: {
          productId,
          stackId,
          userAgent,
          ipHash: ip // storing raw/partial IP for now, ideally hash it
      }
  });
}
