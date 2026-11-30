import Link from 'next/link';
import { stripe } from '@/lib/stripe';
import { formatMoney } from '@/lib/money';
import ClearCartOnLoad from './ClearCartOnLoad';

interface SuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const { session_id } = await searchParams;

  let lineItems: { description: string; quantity: number | null; amountTotal: number; currency: string }[] = [];
  let amountTotal = 0;
  let currency = 'usd';
  let loadError: string | null = null;

  if (session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id, {
        expand: ['line_items'],
      });

      amountTotal = session.amount_total ?? 0;
      currency = session.currency ?? 'usd';
      lineItems = (session.line_items?.data ?? []).map((item) => ({
        description: item.description ?? 'Item',
        quantity: item.quantity,
        amountTotal: item.amount_total,
        currency: session.currency ?? 'usd',
      }));
    } catch (error) {
      console.error('Failed to retrieve Stripe checkout session:', error);
      loadError = 'We could not load your order details, but your payment was received.';
    }
  }

  return (
    <div className="p-10 max-w-xl mx-auto text-center mt-20 bg-white rounded-2xl shadow-sm border border-gray-200">
      <ClearCartOnLoad />
      <span className="text-6xl">🎉</span>
      <h1 className="text-3xl font-extrabold text-gray-900 mt-4 mb-2">Payment Successful!</h1>
      <p className="text-gray-600 mb-6">Thank you for your purchase. Here&apos;s your order summary:</p>

      {loadError && <p className="text-amber-600 text-sm mb-6">{loadError}</p>}

      {lineItems.length > 0 && (
        <div className="text-left bg-gray-50 rounded-xl border border-gray-200 p-5 mb-6">
          <ul className="divide-y divide-gray-200">
            {lineItems.map((item, index) => (
              <li key={index} className="flex justify-between items-center py-3">
                <span className="text-gray-700">
                  {item.description}
                  {item.quantity ? <span className="text-gray-400"> × {item.quantity}</span> : null}
                </span>
                <span className="font-semibold text-gray-900">
                  {formatMoney(item.amountTotal, item.currency)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-center pt-4 mt-2 border-t border-gray-300">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-extrabold text-xl text-green-600">{formatMoney(amountTotal, currency)}</span>
          </div>
        </div>
      )}

      <Link
        href="/"
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full inline-block transition-colors"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
