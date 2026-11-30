import type { Metadata } from "next";
import { Auth0Provider } from "@auth0/nextjs-auth0/client";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniCommerce",
  description: "E-commerce application built with Next.js, Auth0 and Stripe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Auth0Provider>
        <body className="antialiased bg-gray-50 text-gray-900 min-h-screen">
          <CartProvider>
            <Navbar />
            <main>{children}</main>
          </CartProvider>
        </body>
      </Auth0Provider>
    </html>
  );
}