import "server-only";
import { prisma } from "./prisma";
import { stripe } from "./stripe";
import { getImageUrl } from "./images";
import { ProductDataSchema, type ProductData } from "./productSchema";
import type { Prisma } from "@prisma/client";

function toStripeImageUrls(images: ProductData["images"]): string[] {
  return images
    .map((img) => getImageUrl(img.path))
    .filter((url) => /^https?:\/\//i.test(url));
}

function buildImagesData(images: ProductData["images"]): Prisma.ProductImageCreateInput[] {
  return images
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({ path: img.path, alt: img.alt, sortOrder: img.sortOrder }));
}

export async function createProduct(input: ProductData) {
  const data = ProductDataSchema.parse(input);

  const stripeProduct = await stripe.products.create({
    name: data.title,
    description: data.description,
    images: toStripeImageUrls(data.images),
  });

  const stripePrice = await stripe.prices.create({
    product: stripeProduct.id,
    unit_amount: data.priceAmount,
    currency: data.currency.toLowerCase(),
  });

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
      stripeProductId: stripeProduct.id,
      stripePriceId: stripePrice.id,
    },
  });
}

export async function updateProduct(id: string, input: ProductData) {
  const data = ProductDataSchema.parse(input);

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found.");
  }

  let stripeProductId = existing.stripeProductId;
  let stripePriceId = existing.stripePriceId;

  if (stripeProductId) {
    await stripe.products.update(stripeProductId, {
      name: data.title,
      description: data.description,
      images: toStripeImageUrls(data.images),
    });
  } else {
    const stripeProduct = await stripe.products.create({
      name: data.title,
      description: data.description,
      images: toStripeImageUrls(data.images),
    });
    stripeProductId = stripeProduct.id;
  }

  const priceChanged =
    existing.priceAmount !== data.priceAmount ||
    existing.currency !== data.currency ||
    !stripePriceId;

  if (priceChanged && stripeProductId) {
    const newPrice = await stripe.prices.create({
      product: stripeProductId,
      unit_amount: data.priceAmount,
      currency: data.currency.toLowerCase(),
    });
    // Deactivate the old price so it stops showing up as purchasable.
    if (stripePriceId) {
      await stripe.prices.update(stripePriceId, { active: false }).catch(() => undefined);
    }
    stripePriceId = newPrice.id;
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
      stripeProductId,
      stripePriceId,
    },
  });
}

export async function deleteProduct(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found.");
  }

  if (existing.stripeProductId) {
    await stripe.products.update(existing.stripeProductId, { active: false }).catch(() => undefined);
  }

  return prisma.product.delete({ where: { id } });
}
