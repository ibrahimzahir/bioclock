'use server';

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

async function requireAdmin() {
  const session = await getSession();
  if (!session || !session.userId) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: (session as any).userId },
    select: { role: true, id: true } 
  });

  if (!user || user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  // Enhance session with user info for downstream usage if needed
  return { ...session, user }; 
}

export async function getUsers() {
  await requireAdmin();
  
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getUserById(id: string) {
  await requireAdmin();
  
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    }
  });
}

export async function updateUser(id: string, formData: FormData) {
  await requireAdmin();
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const role = formData.get("role") as string;
  
  await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      role,
    }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateUserPassword(id: string, formData: FormData) {
  await requireAdmin();
  
  const newPassword = formData.get("password") as string;
  
  if (!newPassword || newPassword.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await prisma.user.update({
    where: { id },
    data: { password: hashedPassword }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function createUser(formData: FormData) {
  await requireAdmin();
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as string || "USER";
  
  if (!email || !password) {
    throw new Error("Email and password are required");
  }
  
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });
  
  if (existingUser) {
    throw new Error("User with this email already exists");
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
    }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function deleteUser(id: string) {
  const session = await requireAdmin();
  
  // Prevent self-deletion
  if ((session.user as any).id === id) {
    throw new Error("Cannot delete your own account");
  }
  
  await prisma.user.delete({
    where: { id }
  });

  revalidatePath("/admin/users");
}
