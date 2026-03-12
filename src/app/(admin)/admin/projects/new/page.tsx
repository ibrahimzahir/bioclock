import { ProjectForm } from "../_components/project-form";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function NewProjectPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">Create Project</h1>
      </div>
      <ProjectForm products={productOptions} />
    </div>
  )
}
