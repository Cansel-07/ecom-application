"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/admin";
import { toRelativeBlobPath } from "@/lib/images";
import { decimalToCents } from "@/lib/money";
import { ProductFormSchema } from "@/lib/productSchema";
import { createProduct, updateProduct, deleteProduct } from "@/lib/productService";
import type { ProductActionState } from "./types";

interface ParsedImage {
  path: string;
  alt: string;
  sortOrder: number;
}

/**
 * Reads the `images[<index>].*` fields out of the submitted FormData,
 * uploading any new files to Vercel Blob on the server (never the browser),
 * and falling back to the already-stored relative path for rows that were
 * not changed in the form.
 */
async function collectImages(formData: FormData): Promise<{ images: ParsedImage[]; error?: string }> {
  const indices = new Set<number>();
  for (const key of formData.keys()) {
    const match = key.match(/^images\[(\d+)\]\./);
    if (match) indices.add(Number(match[1]));
  }

  const images: ParsedImage[] = [];

  for (const index of Array.from(indices).sort((a, b) => a - b)) {
    const alt = (formData.get(`images[${index}].alt`) as string | null)?.trim() ?? "";
    const sortOrderRaw = formData.get(`images[${index}].sortOrder`) as string | null;
    const sortOrder = Number.parseInt(sortOrderRaw ?? `${index}`, 10) || index;
    const file = formData.get(`images[${index}].file`) as File | null;
    const existingPath = (formData.get(`images[${index}].existingPath`) as string | null) ?? "";

    let path = existingPath;

    if (file && file.size > 0) {
      try {
        const blob = await put(`products/${Date.now()}-${file.name}`, file, {
          access: "public",
          addRandomSuffix: true,
        });
        path = toRelativeBlobPath(blob.url);
      } catch (error) {
        return { images: [], error: `Image upload failed: ${(error as Error).message}` };
      }
    }

    if (!path) {
      // An empty trailing row the UI added but the admin never filled in.
      continue;
    }

    images.push({ path, alt: alt || "Product image", sortOrder });
  }

  return { images };
}

function buildInputFromForm(formData: FormData, images: ParsedImage[]) {
  return {
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    currency: formData.get("currency"),
    sku: formData.get("sku"),
    status: formData.get("status"),
    stock: formData.get("stock"),
    images,
  };
}

export async function createProductAction(
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return { error: "You are not authorized to perform this action." };
  }

  const { images, error: uploadError } = await collectImages(formData);
  if (uploadError) {
    return { error: uploadError };
  }

  const parsed = ProductFormSchema.safeParse(buildInputFromForm(formData, images));
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createProduct({
      title: parsed.data.title,
      description: parsed.data.description,
      priceAmount: decimalToCents(parsed.data.price),
      currency: parsed.data.currency,
      sku: parsed.data.sku,
      status: parsed.data.status,
      stock: parsed.data.stock,
      images: parsed.data.images,
    });
  } catch (error) {
    return { error: (error as Error).message || "Failed to create product." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateProductAction(
  id: string,
  _prevState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return { error: "You are not authorized to perform this action." };
  }

  const { images, error: uploadError } = await collectImages(formData);
  if (uploadError) {
    return { error: uploadError };
  }

  const parsed = ProductFormSchema.safeParse(buildInputFromForm(formData, images));
  if (!parsed.success) {
    return { error: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updateProduct(id, {
      title: parsed.data.title,
      description: parsed.data.description,
      priceAmount: decimalToCents(parsed.data.price),
      currency: parsed.data.currency,
      sku: parsed.data.sku,
      status: parsed.data.status,
      stock: parsed.data.stock,
      images: parsed.data.images,
    });
  } catch (error) {
    return { error: (error as Error).message || "Failed to update product." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteProductAction(id: string): Promise<void> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    throw new Error("You are not authorized to perform this action.");
  }

  await deleteProduct(id);
  revalidatePath("/");
  revalidatePath("/admin");
}
