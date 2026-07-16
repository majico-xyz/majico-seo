import type { MetadataRoute } from "next";
import type { BlogPost } from "@majico-xyz/blog";
export type SitemapBlogPostSource = Pick<BlogPost, "slug" | "updated_at">;
/**
 * Published posts for sitemap.xml: live DB first, seed fallback only when empty/unavailable.
 */
export declare function resolveSitemapBlogPosts(): Promise<SitemapBlogPostSource[]>;
export declare function buildBlogPostSitemapEntries(posts: SitemapBlogPostSource[], baseUrl?: string, now?: Date): MetadataRoute.Sitemap;
/** Invalidate cached sitemap and blog index after publishing posts (Next.js runtime only). */
export declare function revalidateBlogIndexing(): Promise<void>;
