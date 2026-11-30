"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { z } from "zod";
import { PRODUCT_STATUSES, ProductFormSchema } from "@/lib/productSchema";
import { getImageUrl } from "@/lib/images";
import type { ProductActionState } from "./types";

// Client-side validation uses the same schema as the server, minus the
// `images` array (which is validated separately against the image rows UI).
const ClientFieldsSchema = ProductFormSchema.omit({ images: true });

export interface ProductFormImageRow {
  key: string;
  existingPath: string;
  alt: string;
  sortOrder: number;
  file: File | null;
  previewUrl: string;
}

export interface ProductFormInitialValues {
  title: string;
  description: string;
  price: string;
  currency: string;
  sku: string;
  status: (typeof PRODUCT_STATUSES)[number];
  stock: string;
  images: { path: string; alt: string; sortOrder: number }[];
}

interface ProductFormProps {
  action: (state: ProductActionState, formData: FormData) => Promise<ProductActionState>;
  initialState: ProductActionState;
  initialValues?: ProductFormInitialValues;
  submitLabel: string;
}

let rowKeySeq = 0;
function makeRow(partial: Partial<ProductFormImageRow> = {}): ProductFormImageRow {
  rowKeySeq += 1;
  return {
    key: `row-${rowKeySeq}`,
    existingPath: "",
    alt: "",
    sortOrder: 0,
    file: null,
    previewUrl: "",
    ...partial,
  };
}

export default function ProductForm({ action, initialState, initialValues, submitLabel }: ProductFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const [pending, startTransition] = useTransition();
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});

  const [rows, setRows] = useState<ProductFormImageRow[]>(() =>
    initialValues?.images.length
      ? initialValues.images.map((img, index) =>
          makeRow({
            existingPath: img.path,
            alt: img.alt,
            sortOrder: img.sortOrder ?? index,
            previewUrl: getImageUrl(img.path),
          })
        )
      : [makeRow({ sortOrder: 0 })]
  );

  const addRow = () => setRows((prev) => [...prev, makeRow({ sortOrder: prev.length })]);
  const removeRow = (key: string) => setRows((prev) => prev.filter((row) => row.key !== key));

  const updateRow = (key: string, patch: Partial<ProductFormImageRow>) =>
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const handleFileChange = (key: string, file: File | null) => {
    updateRow(key, { file, previewUrl: file ? URL.createObjectURL(file) : "" });
  };

  const fieldError = (name: string) => clientErrors[name]?.[0] || state.fieldErrors?.[name]?.[0];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    const fields = {
      title: formData.get("title"),
      description: formData.get("description"),
      price: formData.get("price"),
      currency: formData.get("currency"),
      sku: formData.get("sku"),
      status: formData.get("status"),
      stock: formData.get("stock"),
    };

    const result = ClientFieldsSchema.safeParse(fields);
    const hasImage = rows.some((row) => row.file || row.existingPath);

    if (!result.success || !hasImage) {
      const errors: Record<string, string[]> = result.success
        ? {}
        : (z.flattenError(result.error).fieldErrors as Record<string, string[]>);
      if (!hasImage) {
        errors.images = ["At least one image is required."];
      }
      setClientErrors(errors);
      return;
    }

    setClientErrors({});
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {state.error && (
        <div className="p-3 rounded-md bg-red-50 text-red-800 text-sm border border-red-200">
          {state.error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          name="title"
          defaultValue={initialValues?.title}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
          required
        />
        {fieldError("title") && <p className="text-red-600 text-xs mt-1">{fieldError("title")}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          name="description"
          defaultValue={initialValues?.description}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
          required
        />
        {fieldError("description") && <p className="text-red-600 text-xs mt-1">{fieldError("description")}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={initialValues?.price}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
            required
          />
          {fieldError("price") && <p className="text-red-600 text-xs mt-1">{fieldError("price")}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
          <input
            name="currency"
            defaultValue={initialValues?.currency ?? "USD"}
            maxLength={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 uppercase"
            required
          />
          {fieldError("currency") && <p className="text-red-600 text-xs mt-1">{fieldError("currency")}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
          <input
            name="sku"
            placeholder="HP-100-BLK"
            defaultValue={initialValues?.sku}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
            required
          />
          {fieldError("sku") && <p className="text-red-600 text-xs mt-1">{fieldError("sku")}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            defaultValue={initialValues?.stock ?? "0"}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
            required
          />
          {fieldError("stock") && <p className="text-red-600 text-xs mt-1">{fieldError("stock")}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          name="status"
          defaultValue={initialValues?.status ?? "ACTIVE"}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
        >
          {PRODUCT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">Images</label>
          <button
            type="button"
            onClick={addRow}
            className="text-sm text-blue-600 hover:underline"
          >
            + Add image
          </button>
        </div>

        {(clientErrors.images || state.fieldErrors?.images) && (
          <p className="text-red-600 text-xs mb-2">
            {clientErrors.images?.[0] || state.fieldErrors?.images?.[0]}
          </p>
        )}

        <div className="space-y-3">
          {rows.map((row, index) => (
            <div key={row.key} className="flex items-center gap-3 p-3 border border-gray-200 rounded-md bg-white">
              {row.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.previewUrl} alt="" className="w-14 h-14 object-cover rounded-md border" />
              ) : (
                <div className="w-14 h-14 rounded-md bg-gray-100 flex items-center justify-center text-[10px] text-gray-400">
                  No image
                </div>
              )}

              <input type="hidden" name={`images[${index}].existingPath`} value={row.existingPath} />

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                name={`images[${index}].file`}
                onChange={(e) => handleFileChange(row.key, e.target.files?.[0] || null)}
                className="text-xs flex-1"
              />

              <input
                name={`images[${index}].alt`}
                placeholder="Alt text"
                value={row.alt}
                onChange={(e) => updateRow(row.key, { alt: e.target.value })}
                className="w-40 px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
              />

              <input
                type="number"
                name={`images[${index}].sortOrder`}
                value={row.sortOrder}
                min={0}
                onChange={(e) => updateRow(row.key, { sortOrder: Number(e.target.value) || 0 })}
                className="w-16 px-2 py-1 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
                title="Sort order"
              />

              <button
                type="button"
                onClick={() => removeRow(row.key)}
                disabled={rows.length === 1}
                className="text-red-500 hover:text-red-700 text-sm disabled:text-gray-300"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 disabled:bg-gray-400"
      >
        {pending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
