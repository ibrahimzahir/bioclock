"use client";

import { Editor } from "@/components/editor";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createStackSchema, CreateStackInput } from "@/lib/zodSchemas";
import { createStack, updateStack } from "@/actions/stacks";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { MultiSelect } from "@/components/ui/multi-select";
import { Switch } from "@/components/ui/switch";
import { generateSlug } from "@/lib/slug";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

interface StackFormProps {
  products: { id: string; name: string; image: string }[];
  initialData?: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    content: string | null;
    type: "PERSONAL" | "CURATED";
    curatorName: string | null;
    sourceUrl: string | null;
    isPublished: boolean;
    coverImage: string | null;
    products: { productId: string }[];
  };
}

export function StackForm({ products, initialData }: StackFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateStackInput>({
    resolver: zodResolver(createStackSchema),
    defaultValues: {
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      description: initialData?.description || "",
      content: initialData?.content || "",
      type: initialData?.type || "PERSONAL",
      curatorName: initialData?.curatorName || "",
      sourceUrl: initialData?.sourceUrl || "",
      isPublished: initialData?.isPublished || false,
      productIds: initialData?.products.map((p) => p.productId) || [],
      coverImage: initialData?.coverImage || "/images/project-stack-cover.png",
    },
  });

  const productOptions = products.map((p) => ({
    label: p.name,
    value: p.id,
    image: p.image,
  }));

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    form.setValue("name", name);
    // Only auto-generate slug in create mode or if slug is empty
    if (!initialData && name) {
      form.setValue("slug", generateSlug(name));
    }
  };

  function onSubmit(data: CreateStackInput) {
    startTransition(async () => {
      try {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (key === 'productIds') {
             formData.append(key, JSON.stringify(value));
          } else {
             if (value !== null && value !== undefined) {
                 formData.append(key, String(value));
             }
          }
        });

        if (initialData) {
            await updateStack(initialData.id, formData);
            toast.success("Stack updated successfully");
        } else {
            await createStack(formData);
            toast.success("Stack created successfully");
        }
        
        router.refresh();
        router.push("/admin/stacks");
      } catch (error) {
        toast.error(initialData ? "Failed to update stack" : "Failed to create stack");
        console.error(error);
      }
    });
  }

  const stackType = form.watch("type");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>{initialData ? "Edit Stack" : "Create New Stack"}</CardTitle>
            <CardDescription>
              {initialData ? "Update existing stack details." : "Add a new technology stack to your collection."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <Tabs
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <FormControl>
                      <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="PERSONAL">My Personal Stack</TabsTrigger>
                        <TabsTrigger value="CURATED">Curated / Professional Stack</TabsTrigger>
                      </TabsList>
                    </FormControl>
                  </Tabs>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stack Name <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input
                      placeholder={stackType === 'PERSONAL' ? "e.g. My Freelancing Stack" : "e.g. Andre Karpathy's 2026 AI Stack"}
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        handleNameChange(e);
                      }}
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
                  <FormLabel>Slug <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. ai-engineering-setup" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {stackType === 'CURATED' && (
              <FormField
                control={form.control}
                name="curatorName"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-top-2">
                    <FormLabel>Curator Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Andre Karpathy" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {stackType === 'CURATED' && (
              <FormField
                control={form.control}
                name="sourceUrl"
                render={({ field }) => (
                  <FormItem className="animate-in fade-in slide-in-from-top-2">
                    <FormLabel>Source URL</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. https://twitter.com/karpathy/status/..." {...field} />
                    </FormControl>
                    <FormDescription>Link to the original recommendation.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="productIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Products</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={productOptions}
                      selected={field.value}
                      onChange={field.onChange}
                      placeholder="Select products..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
              name="description"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Short Description <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="A short description..." 
                      className="min-h-[100px]" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Rich Content (Tiptap)</FormLabel>
                  <FormControl>
                    <Editor 
                        content={field.value || ''} 
                        onChange={field.onChange} 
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
                <FormItem className="col-span-2">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Publish immediately</FormLabel>
                      <FormDescription>
                        Make this stack visible to the public.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />

          </CardContent>
          <CardFooter className="border-t px-6 py-4 flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : (initialData ? "Update Stack" : "Create Stack")}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
