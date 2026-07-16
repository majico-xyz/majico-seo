import type { MetadataRoute } from "next";
import type { BlogPost } from "@majico-xyz/blog";
import { listPublishedBlogPosts } from "@majico-xyz/blog";
import { SEED_BLOG_POSTS } from "@majico-xyz/blog";
import { getSeoBaseUrl } from "./site-config.js";

export type SitemapBlogPostSource = Pick<BlogPost, "slug" | "updated_at">;

/**
 * Published posts for sitemap.xml: live DB first, seed fallback only when empty/unavailable.
 */
export async function resolveSitemapBlogPosts(): Promise<
  SitemapBlogPostSource[]
> {
  let posts: SitemapBlogPostSource[] = [];
  try {
    posts = await listPublishedBlogPosts({ skipSeedBootstrap: true });
  } catch (err) {
    console.warn(
      "[sitemap] blog posts unavailable:",
      err instanceof Error ? err.message : String(err)
    );
  }
  if (posts.length === 0) {
    posts = SEED_BLOG_POSTS;
    console.warn("[sitemap] using seed blog posts fallback");
  }
  return posts;
}

export function buildBlogPostSitemapEntries(
  posts: SitemapBlogPostSource[],
  baseUrl: string = getSeoBaseUrl(),
  now: Date = new Date()
): MetadataRoute.Sitemap {
  return posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updated_at ? new Date(post.updated_at) : now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
}

/** Invalidate cached sitemap and blog index after publishing posts (Next.js runtime only). */
export async function revalidateBlogIndexing(): Promise<void> {
  try {
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/sitemap.xml");
    revalidatePath("/blog");
  } catch (err) {
    console.warn(
      "[blog] revalidateBlogIndexing skipped:",
      err instanceof Error ? err.message : String(err)
    );
  }
}
