import ProductForm from "../ProductForm";
import { createProductAction } from "../actions";
import { initialProductActionState } from "../types";

export default function NewProductPage() {
  return (
    <div className="p-10 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">New Product</h1>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <ProductForm
          action={createProductAction}
          initialState={initialProductActionState}
          submitLabel="Create Product"
        />
      </div>
    </div>
  );
}
