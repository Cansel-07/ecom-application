import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { ProductDataSchema } from "@/lib/productSchema";
import { updateProduct, deleteProduct } from "@/lib/productService";

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/products/[id] — public, single ACTIVE product lookup.
export async function GET(_req: Request, { params }: RouteParams) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product || product.status !== "ACTIVE") {
    const { isAdmin } = await requireAdmin();
    if (!product || !isAdmin) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
  }

  return NextResponse.json(product);
}

// PUT /api/products/[id] — admin only.
export async function PUT(req: Request, { params }: RouteParams) {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = ProductDataSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product payload", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await updateProduct(id, parsed.data);
    return NextResponse.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

// DELETE /api/products/[id] — admin only.
export async function DELETE(_req: Request, { params }: RouteParams) {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    await deleteProduct(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
