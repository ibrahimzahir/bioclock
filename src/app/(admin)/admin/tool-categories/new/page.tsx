import { AdminPageHeader } from "@/components/admin-page-header";
import { CategoryForm } from "../category-form";

export default function NewCategoryPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Add Category"
        description="Create a new category for developer tools"
      />
      <CategoryForm />
    </div>
  );
}
