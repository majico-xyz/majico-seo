import type { Metadata } from "next";
import { getPublicAppUrl } from "@majico-xyz/public-app-url";

/** Public marketing/legal paths included in sitemap.xml (excluding dynamic blog slugs). */
export const PUBLIC_STATIC_SITEMAP_PATHS = [
  "/",
  "/blog",
  "/blog/faq",
  "/report",
  "/privacy-policy",
  "/terms-of-use",
  "/cookie-policy",
  "/imprint",
] as const;

export function getSeoBaseUrl(): string {
  return getPublicAppUrl() ?? "https://majico.xyz";
}

/** Explicit indexable robots for public marketing and blog surfaces. */
export const INDEXABLE_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true },
};

export function canonicalUrl(path: string): string {
  const base = getSeoBaseUrl();
  if (path === "/" || path === "") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Landscape social preview (Open Graph / Twitter large image). */
export const SOCIAL_PREVIEW_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Majico — Brand your SaaS in one flow",
} as const;

export function defaultOgImage(): NonNullable<
  NonNullable<Metadata["openGraph"]>["images"]
> {
  return [
    {
      url: SOCIAL_PREVIEW_IMAGE.path,
      width: SOCIAL_PREVIEW_IMAGE.width,
      height: SOCIAL_PREVIEW_IMAGE.height,
      alt: SOCIAL_PREVIEW_IMAGE.alt,
    },
  ];
}

export function defaultTwitterImage(): string[] {
  return [SOCIAL_PREVIEW_IMAGE.path];
}

export function isIndexableRobots(
  robots: Metadata["robots"] | undefined
): boolean {
  if (!robots) return true;
  if (typeof robots === "string") {
    return !/\bnoindex\b/i.test(robots);
  }
  if (robots.index === false) return false;
  const google = robots.googleBot;
  if (google && typeof google !== "string" && google.index === false) {
    return false;
  }
  return true;
}
