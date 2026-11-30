"use client";

import { useActionState } from "react";
import { updateProductAction, type ProductFormState } from "./actions";

const initialState: ProductFormState = { success: false, error: null };

interface Props {
  product: {
    id: string;
    title: string;
    description: string;
    price: number;
    imageUrl: string | null;
  };
}

export default function EditProductForm({ product }: Props) {
  const action = updateProductAction.bind(null, product.id);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-gray-900">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Edit Product</h2>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="existingImageUrl" value={product.imageUrl ?? ""} />

        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Product Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            defaultValue={product.title}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={product.description}
            rows={3}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
            Price ($)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            defaultValue={product.price}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
          />
        </div>

        <div>
          <label htmlFor="file" className="block text-sm font-medium text-gray-700 mb-1">
            Replace Product Image (optional)
          </label>
          {product.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.title} className="w-24 h-24 object-cover rounded-md mb-2" />
          )}
          <input
            id="file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 disabled:bg-gray-400"
        >
          {pending ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {state.error && (
        <div className="mt-4 p-3 rounded-md bg-red-50 text-red-900 text-sm break-all border border-red-200">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="mt-4 p-3 rounded-md bg-emerald-50 text-emerald-900 text-sm border border-emerald-200">
          Product updated successfully.
        </div>
      )}
    </div>
  );
}
