import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PasswordForm } from "./password-form";

interface PasswordPageProps {
  params: Promise<{ id: string }>;
}

export default async function PasswordPage(props: PasswordPageProps) {
  const params = await props.params;
  
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      email: true,
    }
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <PasswordForm userId={user.id} userEmail={user.email} />
    </div>
  );
}
