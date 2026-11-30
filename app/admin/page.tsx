import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import ProductForm from "./products/ProductForm";
import DeleteProductButton from "./products/DeleteProductButton";

export default async function AdminDashboard() {
  const adminCheck = await requireAdmin();

  if (!adminCheck.authenticated) {
    redirect("/auth/login?returnTo=/admin");
  }

  if (!adminCheck.isAdmin) {
    return (
      <div className="p-10 max-w-2xl mx-auto text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Admin Dashboard</h1>
        <p className="bg-white text-red-700 border border-red-200 rounded-lg p-4">
          You are signed in as {adminCheck.email}, which is not an admin account.
        </p>
      </div>
    );
  }

  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="p-10 max-w-4xl mx-auto space-y-10">
      <ProductForm />

      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Existing Products</h2>

        {products.length === 0 ? (
          <p className="text-gray-300">No products yet. Create one above.</p>
        ) : (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 divide-y divide-gray-100">
            {products.map((product) => (
              <div key={product.id} className="flex items-center gap-4 p-4">
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-md flex-shrink-0 flex items-center justify-center text-xs text-gray-400">
                    No Image
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{product.title}</p>
                  <p className="text-sm text-gray-500 truncate">{product.description}</p>
                  <p className="text-sm font-bold text-blue-600">${product.price.toFixed(2)}</p>
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Edit
                  </Link>
                  <DeleteProductButton id={product.id} title={product.title} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
