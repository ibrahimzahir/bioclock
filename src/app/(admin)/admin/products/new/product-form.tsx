"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProductSchema, CreateProductInput } from "@/lib/zodSchemas";
import { createProduct, updateProduct } from "@/actions/products";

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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Check, ChevronDown, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import Link from "next/link";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { SpecificationInput } from "@/components/specification-input";
// Color options with hex values for swatches
const COLOR_OPTIONS = [
  { value: "black", label: "Black", hex: "#000000" },
  { value: "white", label: "White", hex: "#FFFFFF" },
  { value: "silver", label: "Silver", hex: "#C0C0C0" },
  { value: "gold", label: "Gold", hex: "#FFD700" },
  { value: "rose-gold", label: "Rose Gold", hex: "#B76E79" },
  { value: "blue", label: "Blue", hex: "#3B82F6" },
  { value: "red", label: "Red", hex: "#EF4444" },
  { value: "green", label: "Green", hex: "#22C55E" },
  { value: "purple", label: "Purple", hex: "#A855F7" },
  { value: "pink", label: "Pink", hex: "#EC4899" },
  { value: "orange", label: "Orange", hex: "#F97316" },
  { value: "yellow", label: "Yellow", hex: "#EAB308" },
  { value: "gray", label: "Gray", hex: "#6B7280" },
  { value: "brown", label: "Brown", hex: "#92400E" },
  { value: "navy", label: "Navy", hex: "#1E3A5F" },
  { value: "other", label: "Other", hex: "linear-gradient(135deg, #f0f0f0 25%, #d0d0d0 25%, #d0d0d0 50%, #f0f0f0 50%, #f0f0f0 75%, #d0d0d0 75%)" },
];

// Currency options
const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
  { value: "GBP", label: "GBP - British Pound" },
  { value: "MVR", label: "MVR - Maldivian Rufiyaa" },
  { value: "AED", label: "AED - UAE Dirham" },
  { value: "INR", label: "INR - Indian Rupee" },
  { value: "JPY", label: "JPY - Japanese Yen" },
  { value: "CNY", label: "CNY - Chinese Yuan" },
  { value: "AUD", label: "AUD - Australian Dollar" },
  { value: "CAD", label: "CAD - Canadian Dollar" },
];

interface ProductFormProps {
  initialData?: {
    id: string;
    name: string;
    description: string;
    affiliateLink: string;
    image: string;
    originalPrice?: number | null;
    salePrice?: number | null;
    currency: string;
    color?: string | null;
    colorRange?: string[];
    variant?: string | null;
    specification?: string | null;
    isPromotion?: boolean;
    saleStartDate?: Date | null;
    saleEndDate?: Date | null;
  };
}

export function ProductForm({ initialData }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreateProductInput>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      affiliateLink: initialData?.affiliateLink || "",
      image: initialData?.image || "",
      originalPrice: initialData?.originalPrice || undefined,
      salePrice: initialData?.salePrice || undefined,
      currency: initialData?.currency || "USD",
      color: initialData?.color || "",
      colorRange: initialData?.colorRange || [],
      variant: initialData?.variant || "",
      specification: initialData?.specification || "",
      isPromotion: initialData?.isPromotion || false,
      saleStartDate: initialData?.saleStartDate 
        ? initialData.saleStartDate.toISOString().split('T')[0] 
        : "",
      saleEndDate: initialData?.saleEndDate 
        ? initialData.saleEndDate.toISOString().split('T')[0] 
        : "",
    },
  });

  const isPromotion = form.watch("isPromotion");

  function onSubmit(data: CreateProductInput) {
    startTransition(async () => {
      try {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (key === "colorRange" && Array.isArray(value)) {
            formData.append(key, value.join(", "));
          } else if (key === "isPromotion") {
            formData.append(key, value ? "true" : "false");
          } else if (value !== undefined && value !== null && value !== "") {
            formData.append(key, String(value));
          }
        });

        if (initialData) {
            await updateProduct(initialData.id, formData);
            toast.success("Product updated successfully");
        } else {
            await createProduct(formData);
            toast.success("Product created successfully");
        }
        
        router.push("/admin/products");
        router.refresh();
      } catch (error) {
        toast.error(initialData ? "Failed to update product" : "Failed to create product");
        console.error(error);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{initialData ? "Edit Product" : "Create New Product"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 2-Column Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Ergonomic Chair" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Image URL */}
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Affiliate Link */}
              <FormField
                control={form.control}
                name="affiliateLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Affiliate Link <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="https://amzn.to/..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Primary Color - Dropdown */}
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Color</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a color" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COLOR_OPTIONS.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            {color.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Variant */}
              <FormField
                control={form.control}
                name="variant"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Variant</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 256GB, Pro Max" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Available Colors - Compact Popover Multi-select */}
              <FormField
                control={form.control}
                name="colorRange"
                render={({ field }) => {
                  const selectedColors = Array.isArray(field.value) ? field.value : [];
                  return (
                    <FormItem>
                      <FormLabel>Available Colors</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              type="button"
                              className="w-full justify-between h-10 px-3"
                            >
                              {selectedColors.length > 0 ? (
                                <div className="flex items-center gap-2">
                                  <div className="flex -space-x-1">
                                    {selectedColors.slice(0, 10).map((colorValue) => {
                                      const colorOption = COLOR_OPTIONS.find((c) => c.value === colorValue);
                                      return colorOption ? (
                                        <span
                                          key={colorValue}
                                          className={`w-5 h-5 rounded-full border-2 border-background ${colorValue === "white" ? "ring-1 ring-gray-200" : ""}`}
                                          style={{ backgroundColor: colorOption.hex.startsWith("linear") ? "#ccc" : colorOption.hex }}
                                        />
                                      ) : null;
                                    })}
                                  </div>
                                  <span className="text-sm">
                                    {selectedColors.length} color{selectedColors.length !== 1 ? "s" : ""} selected
                                  </span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">Select colors...</span>
                              )}
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-3" align="start">
                          <div className="grid grid-cols-4 gap-2">
                            {COLOR_OPTIONS.map((color) => {
                              const isSelected = selectedColors.includes(color.value);
                              return (
                                <button
                                  key={color.value}
                                  type="button"
                                  onClick={() => {
                                    if (isSelected) {
                                      field.onChange(selectedColors.filter((v) => v !== color.value));
                                    } else {
                                      field.onChange([...selectedColors, color.value]);
                                    }
                                  }}
                                  className={`flex items-center gap-2 p-2 rounded-md transition-colors text-left ${
                                    isSelected
                                      ? "bg-primary/10 border border-primary"
                                      : "hover:bg-muted border border-transparent"
                                  }`}
                                >
                                  <span
                                    className={`w-4 h-4 rounded-full shrink-0 ${color.value === "white" ? "border border-gray-300" : ""}`}
                                    style={{ backgroundColor: color.hex.startsWith("linear") ? "#ccc" : color.hex }}
                                  />
                                  <span className="text-xs truncate flex-1">{color.label}</span>
                                  {isSelected && <Check className="w-3 h-3 text-primary shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                          {selectedColors.length > 0 && (
                            <div className="mt-3 pt-3 border-t">
                              <button
                                type="button"
                                onClick={() => field.onChange([])}
                                className="text-xs text-muted-foreground hover:text-foreground"
                              >
                                Clear all
                              </button>
                            </div>
                          )}
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              {/* Currency - Dropdown */}
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "USD"}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CURRENCY_OPTIONS.map((currency) => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Original Price */}
              <FormField
                control={form.control}
                name="originalPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Original Price</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01" 
                        placeholder="99.99" 
                        {...field}
                        value={typeof field.value === 'number' ? field.value : ""}
                        onChange={(e) => field.onChange(e.target.valueAsNumber || undefined)}
                      />
                    </FormControl>
                    <FormDescription>Regular/retail price</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />



              {/* Description - Full width */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Description <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <TiptapEditor
                        placeholder="Why this product?"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Specification - Full width, Key-Value Input */}
              <FormField
                control={form.control}
                name="specification"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Specifications</FormLabel>
                    <FormControl>
                      <SpecificationInput 
                        value={field.value || ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormDescription>Add key-value pairs for product specifications</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Promotion Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <FormField
                control={form.control}
                name="isPromotion"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">On Promotion</FormLabel>
                      <FormDescription>
                        Enable to set promotion duration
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

              {isPromotion && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                  <FormField
                    control={form.control}
                    name="salePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sale Price</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="79.99" 
                            {...field}
                            value={typeof field.value === 'number' ? field.value : ""}
                            onChange={(e) => field.onChange(e.target.valueAsNumber || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="saleStartDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sale Start Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="saleEndDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sale End Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

          </CardContent>
          <CardFooter className="flex justify-end gap-2 border-t px-6 py-4">
            <Button variant="outline" asChild>
              <Link href="/admin/products">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : (initialData ? "Update Product" : "Add Product")}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
