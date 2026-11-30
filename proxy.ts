import { NextResponse, type NextRequest } from "next/server";
import { auth0 } from "./lib/auth0";

const PROTECTED_PAGES = ["/profile", "/admin"];
const PROTECTED_APIS = ["/api/profile", "/api/admin"];

export default async function proxy(request: NextRequest) {
  // Always let the Auth0 SDK handle /auth/* routes and keep the session cookie rolling.
  const authResponse = await auth0.middleware(request);

  const { pathname, search } = request.nextUrl;
  const isProtectedPage = PROTECTED_PAGES.some((p) =>
    pathname === p || pathname.startsWith(`${p}/`)
  );
  const isProtectedApi = PROTECTED_APIS.some((p) =>
    pathname === p || pathname.startsWith(`${p}/`)
  );

  if (pathname.startsWith("/auth")) return authResponse;

  if (!isProtectedPage && !isProtectedApi) {
    return authResponse;
  }

  const session = await auth0.getSession(request);
  if (session) {
    return authResponse;
  }

  if (isProtectedApi) {
    return NextResponse.json(
      { success: false, message: "You must be logged in to perform this action." },
      { status: 401 }
    );
  }

  const loginUrl = new URL("/auth/login", request.nextUrl.origin);
  loginUrl.searchParams.set("returnTo", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};