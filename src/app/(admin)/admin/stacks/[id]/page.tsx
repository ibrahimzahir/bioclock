import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { StackForm } from "../new/stack-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditStackPage({ params }: Props) {
  const { id } = await params;
  
  const stack = await prisma.stack.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { order: 'asc' }
      }
    }
  });
  
  if (!stack) notFound();

  // Fetch all products for the MultiSelect options
  const allProducts = await prisma.product.findMany({ 
    orderBy: { name: 'asc' },
    select: { id: true, name: true, image: true }
  });

  return (
    <div>
      <StackForm 
        products={allProducts} 
        initialData={{
            ...stack,
            products: stack.products.map(p => ({ productId: p.productId }))
        }} 
      />
    </div>
  );
}
