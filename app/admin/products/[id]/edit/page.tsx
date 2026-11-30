import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import EditProductForm from "../../EditProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const adminCheck = await requireAdmin();
  if (!adminCheck.authenticated) {
    redirect("/auth/login?returnTo=/admin");
  }
  if (!adminCheck.isAdmin) {
    redirect("/admin");
  }

  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    notFound();
  }

  return (
    <div className="p-10 max-w-2xl mx-auto">
      <Link href="/admin" className="text-blue-600 hover:underline text-sm mb-4 inline-block">
        &larr; Back to Admin Dashboard
      </Link>
      <EditProductForm
        product={{
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl,
        }}
      />
    </div>
  );
}
