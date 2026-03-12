import { AdminPageHeader } from "@/components/admin-page-header";
import { ToolForm } from "../tool-form";
import { getToolCategories } from "@/actions/tool-categories";
import { getToolTags } from "@/actions/tool-tags";

export default async function NewToolPage() {
  const [categories, tags] = await Promise.all([
    getToolCategories(),
    getToolTags(),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Add Tool"
        description="Create a new developer tool, library, or package"
      />
      <ToolForm categories={categories} tags={tags} />
    </div>
  );
}
