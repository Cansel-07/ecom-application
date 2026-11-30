import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { centsToDecimalString } from "@/lib/money";
import ProductForm from "../../ProductForm";
import { updateProductAction } from "../../actions";
import { initialProductActionState } from "../../types";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    notFound();
  }

  const boundAction = updateProductAction.bind(null, product.id);

  return (
    <div className="p-10 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Edit Product</h1>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <ProductForm
          action={boundAction}
          initialState={initialProductActionState}
          submitLabel="Save Changes"
          initialValues={{
            title: product.title,
            description: product.description,
            price: centsToDecimalString(product.priceAmount),
            currency: product.currency,
            sku: product.sku,
            status: product.status,
            stock: String(product.stock),
            images: product.images.map((img) => ({
              path: img.path,
              alt: img.alt,
              sortOrder: img.sortOrder,
            })),
          }}
        />
      </div>
    </div>
  );
}
