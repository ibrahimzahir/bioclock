'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

async function getCurrentUserId() {
  const session = await getSession();
  if (!session) {
    throw new Error("Not authenticated");
  }
  return session.userId;
}

export async function getCurrentUserProfile() {
  const userId = await getCurrentUserId();
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      image: true,
      createdAt: true,
    }
  });
  
  if (!user) {
    throw new Error("User not found");
  }
  
  return user;
}

export async function updateCurrentUserProfile(formData: FormData) {
  const userId = await getCurrentUserId();
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  
  if (!email) {
    throw new Error("Email is required");
  }
  
  // Check if email is taken by another user
  const existingUser = await prisma.user.findFirst({
    where: { 
      email,
      NOT: { id: userId }
    }
  });
  
  if (existingUser) {
    throw new Error("Email is already in use");
  }
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      email,
    }
  });

  revalidatePath("/admin/account");
  return { success: true };
}

export async function updateCurrentUserPassword(formData: FormData) {
  const userId = await getCurrentUserId();
  
  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;
  
  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new Error("All password fields are required");
  }
  
  if (newPassword !== confirmPassword) {
    throw new Error("New passwords do not match");
  }
  
  if (newPassword.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }
  
  // Verify current password
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true }
  });
  
  if (!user || !user.password) {
    throw new Error("User not found");
  }
  
  const isValidPassword = await bcrypt.compare(currentPassword, user.password);
  
  if (!isValidPassword) {
    throw new Error("Current password is incorrect");
  }
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  revalidatePath("/admin/account");
  return { success: true };
}
