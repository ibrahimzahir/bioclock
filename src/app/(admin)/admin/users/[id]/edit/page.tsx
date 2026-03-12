import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EditUserForm } from "./edit-user-form";

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage(props: EditUserPageProps) {
  const params = await props.params;
  
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    }
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <EditUserForm user={user} />
    </div>
  );
}
