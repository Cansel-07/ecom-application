import "server-only";
import { prisma } from "./prisma";
import { ProductDataSchema, type ProductData } from "./productSchema";
import type { Prisma } from "@prisma/client";

function buildImagesData(images: ProductData["images"]): Prisma.ProductImageCreateInput[] {
  return images
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({ path: img.path, alt: img.alt, sortOrder: img.sortOrder }));
}

export async function createProduct(input: ProductData) {
  const data = ProductDataSchema.parse(input);

  return prisma.product.create({
    data: {
      title: data.title,
      description: data.description,
      priceAmount: data.priceAmount,
      currency: data.currency,
      sku: data.sku,
      status: data.status,
      stock: data.stock,
      images: buildImagesData(data.images),
    },
  });
}

export async function updateProduct(id: string, input: ProductData) {
  const data = ProductDataSchema.parse(input);

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found.");
  }

  return prisma.product.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      priceAmount: data.priceAmount,
      currency: data.currency,
      sku: data.sku,
      status: data.status,
      stock: data.stock,
      images: buildImagesData(data.images),
    },
  });
}

export async function deleteProduct(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found.");
  }

  return prisma.product.delete({ where: { id } });
}
