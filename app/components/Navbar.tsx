"use client";

import Link from "next/link";
import { useUser } from "@auth0/nextjs-auth0/client";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isLoading } = useUser();
  const { cartItems } = useCart();
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between gap-4">
        <Link href="/" className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span>🛍️</span>
          MiniCommerce
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm font-medium text-gray-600 hover:text-blue-600">
            Home
          </Link>

          {user && (
            <Link
              href="/admin"
              className="text-sm font-medium text-blue-600 hover:underline px-3 py-1.5 border border-blue-600 rounded-full"
            >
              ⚙️ Admin
            </Link>
          )}

          <Link
            href="/cart"
            className="relative bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold py-1.5 px-4 rounded-full flex items-center gap-2"
          >
            🛒 Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {isLoading ? (
            <span className="h-8 w-20 animate-pulse rounded-md bg-gray-100" aria-hidden="true" />
          ) : user ? (
            <>
              <Link href="/profile" className="text-sm font-medium text-gray-600 hover:text-blue-600">
                {user.name ?? "Profile"}
              </Link>
              <a href="/auth/logout" className="text-sm font-medium text-red-500 hover:text-red-700">
                Log Out
              </a>
            </>
          ) : (
            <a href="/auth/login" className="text-sm font-medium text-blue-600 hover:underline">
              Log In
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}

export function Avatar({
  name,
  picture,
  size = 32,
}: {
  name?: string | null;
  picture?: string | null;
  size?: number;
}) {
  const style = { width: size, height: size };
  return picture ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={picture}
      alt=""
      style={style}
      className="rounded-full border border-gray-200 object-cover"
      referrerPolicy="no-referrer"
    />
  ) : (
    <span
      style={style}
      className="inline-flex items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600"
    >
      {(name ?? "?").charAt(0).toUpperCase()}
    </span>
  );
}
