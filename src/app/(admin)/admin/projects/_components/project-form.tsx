"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProjectSchema, type CreateProjectInput } from "@/lib/zodSchemas";
import { createProject, updateProject } from "@/actions/projects";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Editor } from "@/components/editor";
import { MultiSelect, type Option } from "@/components/ui/multi-select";
import { generateSlug } from "@/lib/slug";
import { useEffect } from "react";

import { useRouter } from "next/navigation";

interface ProjectFormProps {
  initialData?: any; // Todo: stricter type with Prisma generated types
  products: Option[];
}

export function ProjectForm({ initialData, products }: ProjectFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      content: initialData?.content || "",
      excerpt: initialData?.excerpt || "",
      coverImage: initialData?.coverImage || "/images/project-stack-cover.png",
      isPublished: initialData?.isPublished || false,
      products: initialData?.products?.map((p: any) => p.productId) || [],
    },
  });

  // Auto-generate slug from title if slug is empty
  const title = form.watch("title");
  useEffect(() => {
    if (!initialData && title && !form.getValues("slug")) {
      form.setValue("slug", generateSlug(title));
    }
  }, [title, initialData, form]);

  function onSubmit(data: CreateProjectInput) {
    startTransition(async () => {
      try {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (key === 'products' && Array.isArray(value)) {
             value.forEach(v => formData.append('products', v));
          } else if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });

        if (initialData) {
          await updateProject(initialData.id, formData);
          toast.success("Project updated successfully");
        } else {
          await createProject(formData);
          toast.success("Project created successfully");
        }
        router.refresh(); // Navigate doesn't automatically refresh server components
        router.push("/admin/projects");
      } catch (error) {
        toast.error("Something went wrong");
        console.error(error);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 rounded-lg border p-6">
        
        <div className="grid gap-6 md:grid-cols-2">
            <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Title <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                    <Input placeholder="Arduino Weather Station" {...field} />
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
                <FormLabel>Slug <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                    <Input placeholder="arduino-weather-station" {...field} />
                </FormControl>
                <FormDescription>URL friendly identifier.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <FormField
          control={form.control}
          name="coverImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cover Image URL</FormLabel>
              <FormControl>
                 <Input placeholder="https://..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Article Content <span className="text-destructive">*</span></FormLabel>
              <FormControl>
                <Editor 
                    content={field.value} 
                    onChange={field.onChange} 
                    placeholder="Write your article here..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

         <FormField
          control={form.control}
          name="excerpt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Excerpt (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Short summary for preview cards..." className="resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="products"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Products Used <span className="text-destructive">*</span></FormLabel>
              <FormControl>
               <MultiSelect
                  options={products}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Select products used in this project..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isPublished"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Publish</FormLabel>
                <FormDescription>
                  Make this project visible to the public.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {initialData ? "Update Project" : "Create Project"}
        </Button>
      </form>
    </Form>
  );
}
