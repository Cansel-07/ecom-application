import { NextResponse, type NextRequest } from "next/server";
import { auth0 } from "./lib/auth0";

// Public storefront browsing (home page, product listing, cart, checkout,
// success) must never be blocked for guests. Only these areas require an
// authenticated session; admin role is checked separately inside those
// routes (see lib/admin.ts) since Proxy only has access to the cookie,
// not a database lookup.
const PROTECTED_PAGES = ["/profile", "/admin"];

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export default async function proxy(request: NextRequest) {
  // Always let the Auth0 SDK handle its own routes (/auth/login, /auth/callback,
  // /auth/logout, /auth/profile, ...) and keep the session cookie rolling.
  const authResponse = await auth0.middleware(request);

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/auth")) {
    return authResponse;
  }

  if (!matches(pathname, PROTECTED_PAGES)) {
    return authResponse;
  }

  const session = await auth0.getSession(request);
  if (session) {
    return authResponse;
  }

  const loginUrl = new URL("/auth/login", request.nextUrl.origin);
  loginUrl.searchParams.set("returnTo", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
