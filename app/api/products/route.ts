import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { ProductDataSchema } from "@/lib/productSchema";
import { createProduct } from "@/lib/productService";

// GET /api/products — public. Storefront browsing must stay open to
// unauthenticated visitors, so only ACTIVE products are exposed here
// unless the caller is an authenticated admin asking for everything.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const wantsAll = searchParams.get("all") === "true";

  let includeAll = false;
  if (wantsAll) {
    const { isAdmin } = await requireAdmin();
    includeAll = isAdmin;
  }

  const products = await prisma.product.findMany({
    where: includeAll ? undefined : { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

// POST /api/products — admin only. Creates the product in MongoDB and
// registers the matching Stripe Product/Price.
export async function POST(req: Request) {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProductDataSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product payload", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await createProduct(parsed.data);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
