/**
 * Product images are stored in MongoDB as a *relative* blob path (e.g.
 * `products/abc123-headphones.png`), never the full Vercel Blob base URL.
 * This keeps the stored data portable across blob stores/environments.
 * `NEXT_PUBLIC_BLOB_BASE_URL` (e.g. `https://<store-id>.public.blob.vercel-storage.com`)
 * is used to rebuild the full, displayable URL on demand.
 */

const BLOB_BASE_URL = process.env.NEXT_PUBLIC_BLOB_BASE_URL?.replace(/\/+$/, "");

/** Strip the blob store's base URL (if present) so only the relative path is stored. */
export function toRelativeBlobPath(urlOrPath: string): string {
  if (!urlOrPath) return urlOrPath;

  if (BLOB_BASE_URL && urlOrPath.startsWith(BLOB_BASE_URL)) {
    return urlOrPath.slice(BLOB_BASE_URL.length).replace(/^\/+/, "");
  }

  try {
    const parsed = new URL(urlOrPath);
    return parsed.pathname.replace(/^\/+/, "");
  } catch {
    // Already a relative path.
    return urlOrPath.replace(/^\/+/, "");
  }
}

/** Build the full, browser-displayable URL for a stored relative path. */
export function getImageUrl(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;

  return BLOB_BASE_URL ? `${BLOB_BASE_URL}/${path}` : `/${path}`;
}
