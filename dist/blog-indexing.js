import { listPublishedBlogPosts } from "@majico-xyz/blog";
import { SEED_BLOG_POSTS } from "@majico-xyz/blog";
import { getSeoBaseUrl } from "./site-config.js";
/**
 * Published posts for sitemap.xml: live DB first, seed fallback only when empty/unavailable.
 */
export async function resolveSitemapBlogPosts() {
    let posts = [];
    try {
        posts = await listPublishedBlogPosts({ skipSeedBootstrap: true });
    }
    catch (err) {
        console.warn("[sitemap] blog posts unavailable:", err instanceof Error ? err.message : String(err));
    }
    if (posts.length === 0) {
        posts = SEED_BLOG_POSTS;
        console.warn("[sitemap] using seed blog posts fallback");
    }
    return posts;
}
export function buildBlogPostSitemapEntries(posts, baseUrl = getSeoBaseUrl(), now = new Date()) {
    return posts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: post.updated_at ? new Date(post.updated_at) : now,
        changeFrequency: "monthly",
        priority: 0.7,
    }));
}
/** Invalidate cached sitemap and blog index after publishing posts (Next.js runtime only). */
export async function revalidateBlogIndexing() {
    try {
        const { revalidatePath } = await import("next/cache");
        revalidatePath("/sitemap.xml");
        revalidatePath("/blog");
    }
    catch (err) {
        console.warn("[blog] revalidateBlogIndexing skipped:", err instanceof Error ? err.message : String(err));
    }
}
