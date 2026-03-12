import { ProjectForm } from "../_components/project-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
      where: { id },
      include: { products: true }
  });

  if (!project) notFound();

  const products = await prisma.product.findMany({
      select: { id: true, name: true, image: true }
  });

  const productOptions = products.map(p => ({
      label: p.name,
      value: p.id,
      image: p.image,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Edit Project</h1>
      </div>
       <div>
         <ProjectForm initialData={project} products={productOptions} />
      </div>
    </div>
  )
}
