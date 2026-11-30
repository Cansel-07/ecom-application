import { prisma } from '@/lib/prisma';
import ProductCard from './components/ProductCard';

// Always render on request so products added via the admin panel show up immediately.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="p-8 max-w-7xl mx-auto min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900">Discover Products</h1>
        <p className="text-gray-500 mt-2">Find the best items and add them to your cart.</p>
      </header>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <span className="text-5xl">🛍️</span>
          <h3 className="text-2xl font-bold mt-4 text-gray-800">No products yet</h3>
          <p className="text-gray-500 mt-2">Check back later or add some from the Admin panel.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
