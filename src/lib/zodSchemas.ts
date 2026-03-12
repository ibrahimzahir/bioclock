import { z } from "zod";

// ==================== SHARED VALIDATION SCHEMAS ====================

export const slugSchema = z
  .string()
  .min(3, "Slug must be at least 3 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain only lowercase letters, numbers, and hyphens");

export const urlSchema = z
  .string()
  .url("Must be a valid URL")
  .optional()
  .or(z.literal(""));

export const imageSchema = z.string().optional().or(z.literal(""));

// ==================== STACK SCHEMAS ====================

export const stackTypeSchema = z.enum(["PERSONAL", "CURATED"]);

export const createStackSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: slugSchema,
  description: z.string().optional(),
  content: z.string().optional(),
  coverImage: urlSchema,
  isPublished: z.boolean(),
  type: stackTypeSchema,
  curatorName: z.string().optional(),
  sourceUrl: urlSchema,
  productIds: z.array(z.string()).min(1, "Select at least one product"),
}).refine((data) => {
  if (data.type === "CURATED") {
    return !!data.curatorName && data.curatorName.length > 0;
  }
  return true;
}, {
  message: "Curator name is required for curated stacks",
  path: ["curatorName"],
}).refine((data) => {
    if (data.type === "CURATED") {
      return !!data.sourceUrl && data.sourceUrl.length > 0; // Check length if string
    }
    return true;
  }, {
    message: "Source URL is required for curated stacks",
    path: ["sourceUrl"],
  });

export type CreateStackInput = z.infer<typeof createStackSchema>;

// ==================== PRODUCT SCHEMAS ====================

export const createProductSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  affiliateLink: z.string().url("Must be a valid URL"),
  image: z.string().url("Must be a valid URL"),
  currency: z.string().default("USD"),
  category: z.string().optional(),
  // Pricing
  originalPrice: z.coerce.number().min(0).optional(),
  salePrice: z.coerce.number().min(0).optional(),
  // Variants & Colors
  color: z.string().optional(),
  colorRange: z.array(z.string()).optional(),
  variant: z.string().optional(),
  specification: z.string().optional(),
  // Promotions
  isPromotion: z.boolean().default(false),
  saleStartDate: z.string().optional(), // ISO date string
  saleEndDate: z.string().optional(), // ISO date string
}).refine((data) => {
  if (data.originalPrice && data.salePrice) {
    return data.salePrice < data.originalPrice;
  }
  return true;
}, {
  message: "Sale price must be lower than original price",
  path: ["salePrice"],
}).refine((data) => {
  if (data.saleStartDate && data.saleEndDate) {
    return new Date(data.saleEndDate) >= new Date(data.saleStartDate);
  }
  return true;
}, {
  message: "Sale end date must be after start date",
  path: ["saleEndDate"],
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

// ==================== AUTH SCHEMAS ====================

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ==================== PROJECT SCHEMAS ====================

export const createProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: slugSchema,
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().optional(),
  coverImage: urlSchema,
  isPublished: z.boolean().default(false),
  products: z.array(z.string()).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

// ==================== USER SCHEMAS ====================

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: passwordSchema,
  role: z.enum(["USER", "ADMIN"]),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

// ==================== TOOL SCHEMAS ====================

export const createToolCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: slugSchema,
  description: z.string().optional(),
  order: z.coerce.number().int().default(0),
});

export type CreateToolCategoryInput = z.infer<typeof createToolCategorySchema>;

export const createToolTagSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: slugSchema,
});

export type CreateToolTagInput = z.infer<typeof createToolTagSchema>;

export const createToolSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: slugSchema,
  title: z.string().optional(), // SEO title
  description: z.string().min(10, "Description must be at least 10 characters"),
  usage: z.string().optional(),
  advantages: z.string().optional(),
  image: imageSchema,
  websiteUrl: urlSchema,
  docsUrl: urlSchema,
  isPublished: z.boolean().default(false),
  categoryId: z.string().min(1, "Category is required"),
  tagIds: z.array(z.string()).optional(),
});

export type CreateToolInput = z.infer<typeof createToolSchema>;
