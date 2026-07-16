import type { MetadataRoute } from "next";
/** Serialize Next.js sitemap metadata to sitemaps.org XML (for tests and offline checks). */
export declare function serializeSitemapXml(entries: MetadataRoute.Sitemap): string;
/** Serialize Next.js robots metadata to robots.txt lines (for tests). */
export declare function serializeRobotsTxt(robots: MetadataRoute.Robots): string;
