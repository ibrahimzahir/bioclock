import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProductForm } from "../../new/product-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage(props: Props) {
  const params = await props.params;
  const product = await prisma.product.findUnique({
    where: { id: params.id },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <ProductForm initialData={{
        ...product,
        originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
        salePrice: product.salePrice ? Number(product.salePrice) : null,
        currency: product.currency,
      }} />
    </div>
  );
}
