import { stripe } from '@/lib/stripe';
import Link from 'next/link';
import ClearCartOnLoad from './ClearCartOnLoad';

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let session: any = null;
  let error: string | null = null;

  if (session_id) {
    try {
      const retrieved = await stripe.checkout.sessions.retrieve(session_id, {
        expand: ['line_items'],
      });

      session = {
        id: retrieved.id,
        amount_total: retrieved.amount_total,
        currency: retrieved.currency,
        line_items: (retrieved.line_items as any[] | undefined)?.map(
          (item) => ({
            id: item.id,
            name: item.description || item.name || 'Product',
            quantity: item.quantity,
            amount: item.amount_total || 0,
          })
        ),
      };
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to fetch session';
    }
  }

  return (
    <div className="p-10 max-w-xl mx-auto text-center mt-20 bg-white rounded-2xl shadow-sm border border-gray-200">
      <ClearCartOnLoad />
      <span className="text-6xl">🎉</span>
      <h1 className="text-3xl font-extrabold text-gray-900 mt-4 mb-2">
        Payment Successful!
      </h1>

      {error ? (
        <p className="text-red-500 mb-6">{error}</p>
      ) : session && session.line_items?.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 max-w-md mx-auto">
            {session.line_items.map((item: any, idx: number) => (
              <div key={idx} className="border rounded-md p-3 bg-gray-50">
                <h3 className="font-medium text-gray-800">{item.name}</h3>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                <p className="text-right font-bold text-blue-600">
                  ${(item.amount / 100).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xl font-bold text-gray-800 mt-4">
            Total: ${(session.amount_total || 0).toFixed(2)}
          </p>
        </>
      ) : (
        <p className="text-gray-600 mb-6">No line items found.</p>
      )}

      <Link
        href="/"
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full inline-block transition-colors mt-6"
      >
        Continue Shopping
      </Link>
    </div>
  );
}