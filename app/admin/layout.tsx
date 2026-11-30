import { redirect } from "next/navigation";
import Link from "next/link";
import { auth0 } from "@/lib/auth0";
import { isAdminEmail } from "@/lib/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth0.getSession();

  if (!session) {
    redirect("/auth/login?returnTo=/admin");
  }

  if (!isAdminEmail(session.user.email)) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-6xl mx-auto px-6 pt-8">
        <div className="flex items-center justify-between mb-2">
          <Link href="/" className="text-sm text-gray-400 hover:text-white">
            ← Back to storefront
          </Link>
          <span className="text-sm text-gray-400">
            Signed in as <span className="text-white font-medium">{session.user.email}</span>
          </span>
        </div>
      </div>
      {children}
    </div>
  );
}
