import "server-only";
import { auth0 } from "./auth0";

/**
 * Admin authorization: anyone whose verified email is in the ADMIN_EMAILS
 * env var (comma separated) is treated as an admin. This keeps the setup
 * simple for a course project while still requiring an explicit allow-list
 * rather than trusting every authenticated Auth0 user.
 */
function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}

export interface AdminCheckResult {
  authenticated: boolean;
  isAdmin: boolean;
  email?: string | null;
}

/** Use inside Server Actions / Route Handlers that must be admin-only. */
export async function requireAdmin(): Promise<AdminCheckResult> {
  const session = await auth0.getSession();
  if (!session) {
    return { authenticated: false, isAdmin: false };
  }
  return {
    authenticated: true,
    isAdmin: isAdminEmail(session.user.email),
    email: session.user.email,
  };
}
