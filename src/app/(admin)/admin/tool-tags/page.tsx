import { getToolTags } from "@/actions/tool-tags";
import { AdminPageHeader } from "@/components/admin-page-header";
import { TagsClient } from "./tags-client";

export default async function ToolTagsPage() {
  const tags = await getToolTags();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Tool Tags"
        description="Manage tags for developer tools (e.g. React, TypeScript, Animation)"
      />
      <TagsClient tags={tags} />
    </div>
  );
}
