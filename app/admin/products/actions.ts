"use server";

import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createProduct, updateProduct, deleteProduct } from "@/lib/productService";

export interface ProductFormState {
  success: boolean;
  error: string | null;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

function parseCommonFields(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priceRaw = String(formData.get("price") || "").trim();

  if (!title || !description || !priceRaw) {
    return { error: "Title, description and price are required." as const };
  }

  const price = Number(priceRaw);
  if (!Number.isFinite(price) || price <= 0) {
    return { error: "Price must be a positive number." as const };
  }

  return { title, description, price };
}

async function uploadImageIfProvided(formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { imageUrl: null as string | null, error: null as string | null };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { imageUrl: null, error: "Invalid file type. Only JPEG, PNG and WebP are allowed." };
  }

  if (file.size > MAX_SIZE) {
    return { imageUrl: null, error: "File too large. Maximum size is 5MB." };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const blob = await put(`products/${Date.now()}-${safeName}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return { imageUrl: blob.url, error: null };
}

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.isAdmin) {
    return { success: false, error: "You are not authorized to create products." };
  }

  const parsed = parseCommonFields(formData);
  if ("error" in parsed) {
    return { success: false, error: parsed.error ?? "Invalid input." };
  }

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { success: false, error: "Please select an image file." };
  }

  const { imageUrl, error: uploadError } = await uploadImageIfProvided(formData);
  if (uploadError) {
    return { success: false, error: uploadError };
  }

  try {
    await createProduct({
      title: parsed.title,
      description: parsed.description,
      price: parsed.price,
      imageUrl,
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error creating product:", error);
    return { success: false, error: "Failed to create product. Please try again." };
  }
}

export async function updateProductAction(
  id: string,
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.isAdmin) {
    return { success: false, error: "You are not authorized to edit products." };
  }

  const parsed = parseCommonFields(formData);
  if ("error" in parsed) {
    return { success: false, error: parsed.error ?? "Invalid input." };
  }

  const { imageUrl, error: uploadError } = await uploadImageIfProvided(formData);
  if (uploadError) {
    return { success: false, error: uploadError };
  }

  try {
    await updateProduct(id, {
      title: parsed.title,
      description: parsed.description,
      price: parsed.price,
      // Keep the existing image unless a new file was uploaded.
      imageUrl: (imageUrl ?? String(formData.get("existingImageUrl") || "")) || null,
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error updating product:", error);
    return { success: false, error: "Failed to update product. Please try again." };
  }
}

export async function deleteProductAction(id: string): Promise<ProductFormState> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.isAdmin) {
    return { success: false, error: "You are not authorized to delete products." };
  }

  try {
    await deleteProduct(id);
    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, error: null };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { success: false, error: "Failed to delete product." };
  }
}
