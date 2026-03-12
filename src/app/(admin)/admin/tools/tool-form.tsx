"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createToolSchema, CreateToolInput } from "@/lib/zodSchemas";
import { createTool, updateTool } from "@/actions/tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { MultiSelect } from "@/components/ui/multi-select";

interface ToolFormProps {
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  initialData?: {
    id: string;
    name: string;
    slug: string;
    title?: string | null;
    description: string;
    usage?: string | null;
    advantages?: string | null;
    image?: string | null;
    websiteUrl?: string | null;
    docsUrl?: string | null;
    isPublished: boolean;
    categoryId: string;
    tags: { tag: { id: string; name: string } }[];
  };
}

export function ToolForm({ categories, tags, initialData }: ToolFormProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const isEditing = !!initialData;

  const tagOptions = tags.map((t) => ({ value: t.id, label: t.name }));
  const initialTagIds = initialData?.tags.map((t) => t.tag.id) || [];

  const form = useForm<CreateToolInput>({
    resolver: zodResolver(createToolSchema),
    defaultValues: {
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      title: initialData?.title || "",
      description: initialData?.description || "",
      usage: initialData?.usage || "",
      advantages: initialData?.advantages || "",
      image: initialData?.image || "",
      websiteUrl: initialData?.websiteUrl || "",
      docsUrl: initialData?.docsUrl || "",
      isPublished: initialData?.isPublished || false,
      categoryId: initialData?.categoryId || "",
      tagIds: initialTagIds,
    },
  });

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    form.setValue("name", name);
    if (!isEditing) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      form.setValue("slug", slug);
    }
  };

  const onSubmit = (data: CreateToolInput) => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("name", data.name);
        formData.append("slug", data.slug);
        formData.append("title", data.title || "");
        formData.append("description", data.description);
        formData.append("usage", data.usage || "");
        formData.append("advantages", data.advantages || "");
        formData.append("image", data.image || "");
        formData.append("websiteUrl", data.websiteUrl || "");
        formData.append("docsUrl", data.docsUrl || "");
        formData.append("isPublished", String(data.isPublished));
        formData.append("categoryId", data.categoryId);
        formData.append("tagIds", (data.tagIds || []).join(","));

        if (isEditing) {
          await updateTool(initialData.id, formData);
          toast.success("Tool updated successfully");
        } else {
          await createTool(formData);
          toast.success("Tool created successfully");
        }
        router.push("/admin/tools");
        router.refresh();
      } catch (error) {
        toast.error(isEditing ? "Failed to update tool" : "Failed to create tool");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Info */}
        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Framer Motion"
                    {...field}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. framer-motion" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SEO Title</FormLabel>
              <FormControl>
                <Input placeholder="SEO-optimized title (optional)" {...field} />
              </FormControl>
              <FormDescription>Used for search engines if different from name</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tagIds"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <MultiSelect
                    options={tagOptions}
                    selected={field.value || []}
                    onChange={field.onChange}
                    placeholder="Select tags..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <TiptapEditor
                  content={field.value}
                  onChange={field.onChange}
                  placeholder="Describe this tool..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Usage */}
        <FormField
          control={form.control}
          name="usage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>How to Use</FormLabel>
              <FormControl>
                <TiptapEditor
                  content={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Explain how to use this tool..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Advantages */}
        <FormField
          control={form.control}
          name="advantages"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Advantages</FormLabel>
              <FormControl>
                <TiptapEditor
                  content={field.value || ""}
                  onChange={field.onChange}
                  placeholder="List the advantages and benefits..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Links */}
        <div className="grid gap-6 md:grid-cols-3">
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Image URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="websiteUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="docsUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Docs URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Published */}
        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Published</FormLabel>
                <FormDescription>
                  Make this tool visible on the public site
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEditing ? "Update Tool" : "Create Tool"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
