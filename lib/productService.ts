import "server-only";
import { prisma } from "./prisma";
import { stripe } from "./stripe";

export interface ProductInput {
  title: string;
  description: string;
  price: number;
  imageUrl?: string | null;
}

export async function createProduct(input: ProductInput) {
  const stripeProduct = await stripe.products.create({
    name: input.title,
    description: input.description,
    images: input.imageUrl ? [input.imageUrl] : [],
  });

  const stripePrice = await stripe.prices.create({
    product: stripeProduct.id,
    unit_amount: Math.round(input.price * 100),
    currency: "usd",
  });

  return prisma.product.create({
    data: {
      title: input.title,
      description: input.description,
      price: input.price,
      imageUrl: input.imageUrl || null,
      stripeProductId: stripeProduct.id,
      stripePriceId: stripePrice.id,
    },
  });
}

export async function updateProduct(id: string, input: ProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found.");
  }

  let stripeProductId = existing.stripeProductId;
  let stripePriceId = existing.stripePriceId;

  if (stripeProductId) {
    await stripe.products.update(stripeProductId, {
      name: input.title,
      description: input.description,
      images: input.imageUrl ? [input.imageUrl] : [],
    });
  } else {
    const stripeProduct = await stripe.products.create({
      name: input.title,
      description: input.description,
      images: input.imageUrl ? [input.imageUrl] : [],
    });
    stripeProductId = stripeProduct.id;
  }

  const priceChanged =
    existing.price !== input.price || !stripePriceId;

  if (priceChanged && stripeProductId) {
    const newPrice = await stripe.prices.create({
      product: stripeProductId,
      unit_amount: Math.round(input.price * 100),
      currency: "usd",
    });
    if (stripePriceId) {
      await stripe.prices.update(stripePriceId, { active: false }).catch(() => undefined);
    }
    stripePriceId = newPrice.id;
  }

  return prisma.product.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      price: input.price,
      imageUrl: input.imageUrl || null,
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
