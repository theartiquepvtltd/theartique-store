export const businessName = "TheArtique";
export const legalName = "TheArtique";
export const siteTagline = "Automate. Engage. Grow.";
export const siteTitle = `${businessName} — ${siteTagline}`;
export const siteDescription =
  "Web development, AI automation, trading systems, API integration, and ongoing software support from an independent technology studio.";
export const servicesDescription =
  `Explore web development, AI automation, algorithmic trading systems, API integration, and ongoing software maintenance from ${businessName}.`;
export const brandLogoPath = "/brand/logo.png";
export const brandFaviconPath = "/brand/favicon.ico";
export const favicon16Path = "/favicon_io/favicon-16x16.png";
export const favicon32Path = "/favicon_io/favicon-32x32.png";
export const appleTouchIconPath = "/favicon_io/apple-touch-icon.png";
export const androidChrome192Path = "/favicon_io/android-chrome-192x192.png";
export const androidChrome512Path = "/favicon_io/android-chrome-512x512.png";
export const webManifestPath = "/manifest.webmanifest";
export const brandThemeColor = "#202f48";

export const address =
  "Unit-311 Rg trade tower Netaji Subhash palace pitampura new delhi Pin code - 110034";

export const supportEmail = "connect@theartique.in";

export const gstin = "07AAGCT7292L1ZO";

// Share of each order's total that is paid up front. Read from ADVANCE_PAYMENT_PERCENT
// (an integer from 0 to 100). Startup fails if it is missing or invalid, so the
// split can never silently fall back to a guessed value.
function readAdvancePaymentPercent(raw: string | undefined): number {
  const value = raw?.trim() ?? "";
  if (!/^\d{1,3}$/.test(value) || Number(value) > 100) {
    throw new Error(
      "ADVANCE_PAYMENT_PERCENT must be set in .env to a whole number from 0 to 100.",
    );
  }
  return Number(value);
}

export const advancePaymentPercent = readAdvancePaymentPercent(
  process.env.ADVANCE_PAYMENT_PERCENT,
);
