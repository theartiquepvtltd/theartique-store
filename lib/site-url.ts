export function getSiteUrl(requestOrigin?: string | null): URL {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? requestOrigin ?? "http://localhost:3000";
  const parsedUrl = new URL(configuredUrl);

  if (
    (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin.");
  }

  return new URL(parsedUrl.origin);
}
