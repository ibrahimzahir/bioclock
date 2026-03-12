import { AdminPageHeader } from "@/components/admin-page-header";
import { ToolForm } from "../tool-form";
import { getToolById } from "@/actions/tools";
import { getToolCategories } from "@/actions/tool-categories";
import { getToolTags } from "@/actions/tool-tags";
import { notFound } from "next/navigation";

interface EditToolPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditToolPage({ params }: EditToolPageProps) {
  const { id } = await params;
  
  const [tool, categories, tags] = await Promise.all([
    getToolById(id),
    getToolCategories(),
    getToolTags(),
  ]);

  if (!tool) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Edit Tool"
        description={`Editing: ${tool.name}`}
      />
      <ToolForm categories={categories} tags={tags} initialData={tool} />
    </div>
  );
}
