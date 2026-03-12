"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";
import { createToolTag, deleteToolTag } from "@/actions/tool-tags";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Tag {
  id: string;
  name: string;
  slug: string;
  _count: { tools: number };
}

interface TagsClientProps {
  tags: Tag[];
}

export function TagsClient({ tags }: TagsClientProps) {
  const [isPending, startTransition] = useTransition();
  const [newTagName, setNewTagName] = useState("");
  const router = useRouter();

  const handleCreate = () => {
    if (!newTagName.trim()) {
      toast.error("Tag name is required");
      return;
    }

    const slug = newTagName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("name", newTagName);
        formData.append("slug", slug);
        await createToolTag(formData);
        toast.success("Tag created successfully");
        setNewTagName("");
        router.refresh();
      } catch (error) {
        toast.error("Failed to create tag");
      }
    });
  };

  const handleDelete = (id: string, toolCount: number) => {
    if (toolCount > 0) {
      toast.error("Cannot delete tag with existing tools");
      return;
    }

    if (!confirm("Are you sure you want to delete this tag?")) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteToolTag(id);
        toast.success("Tag deleted successfully");
        router.refresh();
      } catch (error) {
        toast.error("Failed to delete tag");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Create new tag */}
      <div className="flex gap-2 max-w-md">
        <Input
          placeholder="New tag name..."
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <Button onClick={handleCreate} disabled={isPending}>
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </div>

      {/* Tags table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-center">Tools</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tags.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No tags found. Create your first tag above.
                </TableCell>
              </TableRow>
            ) : (
              tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell className="font-medium">{tag.name}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {tag.slug}
                    </code>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{tag._count.tools}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(tag.id, tag._count.tools)}
                      disabled={isPending || tag._count.tools > 0}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
