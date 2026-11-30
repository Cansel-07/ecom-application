import { z } from "zod";

export const PRODUCT_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

export const ProductImageSchema = z.object({
  path: z.string().min(1, "Image is required."),
  alt: z.string().min(1, "Alt text is required."),
  sortOrder: z.coerce.number().int().min(0),
});

/**
 * Shared Zod schema for the admin product form. `price` is the human
 * facing dollar amount (e.g. "19.99") collected from the form; it is
 * converted to whole-cent `priceAmount` before hitting the database.
 * Used for BOTH client-side validation (in ProductForm) and server-side
 * validation (in the Server Actions) so the rules never drift apart.
 */
export const ProductFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters."),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  price: z
    .string()
    .trim()
    .min(1, "Price is required.")
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, {
      message: "Price must be a positive number.",
    }),
  currency: z
    .string()
    .trim()
    .length(3, "Currency must be a 3-letter ISO code (e.g. USD).")
    .transform((v) => v.toUpperCase()),
  sku: z.string().trim().min(3, "SKU must be at least 3 characters."),
  status: z.enum(PRODUCT_STATUSES),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  images: z.array(ProductImageSchema).min(1, "At least one image is required."),
});

export type ProductFormValues = z.infer<typeof ProductFormSchema>;

/**
 * Normalized product shape consumed by `lib/productService.ts`. Unlike
 * `ProductFormSchema` (used by the admin HTML form, where price is a
 * human-typed dollar string), `priceAmount` here is already a whole-cent
 * integer.
 */
export const ProductDataSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters."),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  priceAmount: z.coerce.number().int().min(1, "priceAmount must be a positive integer (whole cents)."),
  currency: z
    .string()
    .trim()
    .length(3, "Currency must be a 3-letter ISO code (e.g. USD).")
    .transform((v) => v.toUpperCase()),
  sku: z.string().trim().min(3, "SKU must be at least 3 characters."),
  status: z.enum(PRODUCT_STATUSES),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  images: z.array(ProductImageSchema).min(1, "At least one image is required."),
});

export type ProductData = z.infer<typeof ProductDataSchema>;
