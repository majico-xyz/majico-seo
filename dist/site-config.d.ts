import type { Metadata } from "next";
/** Public marketing/legal paths included in sitemap.xml (excluding dynamic blog slugs). */
export declare const PUBLIC_STATIC_SITEMAP_PATHS: readonly ["/", "/blog", "/blog/faq", "/report", "/privacy-policy", "/terms-of-use", "/cookie-policy", "/imprint"];
export declare function getSeoBaseUrl(): string;
/** Explicit indexable robots for public marketing and blog surfaces. */
export declare const INDEXABLE_ROBOTS: NonNullable<Metadata["robots"]>;
export declare function canonicalUrl(path: string): string;
/** Landscape social preview (Open Graph / Twitter large image). */
export declare const SOCIAL_PREVIEW_IMAGE: {
    readonly path: "/og-image.png";
    readonly width: 1200;
    readonly height: 630;
    readonly alt: "Majico — Brand your SaaS in one flow";
};
export declare function defaultOgImage(): NonNullable<NonNullable<Metadata["openGraph"]>["images"]>;
export declare function defaultTwitterImage(): string[];
export declare function isIndexableRobots(robots: Metadata["robots"] | undefined): boolean;
