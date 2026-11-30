'use client';

import { useCart } from '../context/CartContext';
import { formatMoney } from '@/lib/money';
import { getImageUrl } from '@/lib/images';

interface ProductImageProps {
  path: string;
  alt: string;
  sortOrder: number;
}

interface ProductProps {
  id: string;
  title: string;
  description: string;
  priceAmount: number;
  currency: string;
  images: ProductImageProps[];
  stripePriceId: string | null;
}

export default function ProductCard({ product }: { product: ProductProps }) {
  const { addToCart } = useCart();
  const primaryImage = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];

  const handleAddToCart = () => {
    if (!product.stripePriceId) {
      alert("This product is not registered in Stripe and cannot be added to the cart.");
      return;
    }

    addToCart({
      id: product.id,
      title: product.title,
      priceAmount: product.priceAmount,
      currency: product.currency,
      imageUrl: primaryImage ? getImageUrl(primaryImage.path) : undefined,
      stripePriceId: product.stripePriceId,
    });

    alert(`${product.title} added to cart! 🛒`);
  };

  return (
    <div className="border border-gray-200 rounded-xl p-5 shadow-sm bg-white hover:shadow-md transition-shadow flex flex-col">
      {primaryImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={getImageUrl(primaryImage.path)}
          alt={primaryImage.alt || product.title}
          className="w-full h-48 object-cover rounded-lg mb-4"
        />
      ) : (
        <div className="w-full h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400">
          No Image
        </div>
      )}
      <h2 className="text-xl font-bold text-gray-800 mb-2">{product.title}</h2>
      <p className="text-gray-500 text-sm mb-4 flex-grow line-clamp-3">{product.description}</p>
      <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
        <span className="text-2xl font-black text-blue-600">
          {formatMoney(product.priceAmount, product.currency)}
        </span>
        <button
          onClick={handleAddToCart}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
