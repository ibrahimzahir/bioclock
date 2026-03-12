import { AdminPageHeader } from "@/components/admin-page-header";
import { CategoryForm } from "../category-form";
import { getToolCategoryById } from "@/actions/tool-categories";
import { notFound } from "next/navigation";

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;
  const category = await getToolCategoryById(id);

  if (!category) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Edit Category"
        description={`Editing: ${category.name}`}
      />
      <CategoryForm initialData={category} />
    </div>
  );
}
