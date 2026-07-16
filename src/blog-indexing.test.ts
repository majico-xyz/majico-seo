import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_BLOG_POSTS } from "@majico-xyz/blog";
import {
  buildBlogPostSitemapEntries,
  resolveSitemapBlogPosts,
} from "./blog-indexing.js";
import { getSeoBaseUrl } from "./site-config.js";

const mockListPublishedBlogPosts = vi.fn();

vi.mock("@/lib/blog/posts", () => ({
  listPublishedBlogPosts: (...args: unknown[]) =>
    mockListPublishedBlogPosts(...args),
}));

describe("blog sitemap indexing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.MAJICO_PUBLIC_URL = "https://majico.xyz";
  });

  it("uses seed fallback only when DB returns no posts", async () => {
    mockListPublishedBlogPosts.mockResolvedValueOnce([]);
    const posts = await resolveSitemapBlogPosts();

    expect(mockListPublishedBlogPosts).toHaveBeenCalledWith({
      skipSeedBootstrap: true,
    });
    expect(posts).toEqual(SEED_BLOG_POSTS);
  });

  it("includes every slug when DB returns N published posts", async () => {
    const dbPosts = [
      { slug: "post-alpha", updated_at: "2026-06-01T00:00:00.000Z" },
      { slug: "post-beta", updated_at: "2026-06-02T00:00:00.000Z" },
      { slug: "post-gamma", updated_at: "2026-06-03T00:00:00.000Z" },
    ];
    mockListPublishedBlogPosts.mockResolvedValueOnce(dbPosts);

    const posts = await resolveSitemapBlogPosts();
    const base = getSeoBaseUrl();
    const entries = buildBlogPostSitemapEntries(posts, base);

    expect(posts).toEqual(dbPosts);
    for (const post of dbPosts) {
      expect(entries.some((e) => e.url === `${base}/blog/${post.slug}`)).toBe(
        true
      );
    }
  });

  it("prefers live DB posts over seed fallback (no seed slugs when DB has data)", async () => {
    const livePosts = [
      { slug: "live-only-post", updated_at: "2026-06-10T00:00:00.000Z" },
    ];
    mockListPublishedBlogPosts.mockResolvedValueOnce(livePosts);

    const posts = await resolveSitemapBlogPosts();
    const base = getSeoBaseUrl();
    const entries = buildBlogPostSitemapEntries(posts, base);

    expect(entries.some((e) => e.url.endsWith("/blog/live-only-post"))).toBe(
      true
    );
    for (const seed of SEED_BLOG_POSTS) {
      expect(entries.some((e) => e.url.endsWith(`/blog/${seed.slug}`))).toBe(
        false
      );
    }
  });

  it("picks up newly added posts on subsequent sitemap resolution", async () => {
    const initial = [
      { slug: "existing-post", updated_at: "2026-06-01T00:00:00.000Z" },
    ];
    const withNew = [
      ...initial,
      { slug: "brand-new-post", updated_at: "2026-06-18T00:00:00.000Z" },
    ];
    mockListPublishedBlogPosts
      .mockResolvedValueOnce(initial)
      .mockResolvedValueOnce(withNew);

    const first = await resolveSitemapBlogPosts();
    const second = await resolveSitemapBlogPosts();
    const base = getSeoBaseUrl();

    expect(
      buildBlogPostSitemapEntries(first, base).some((e) =>
        e.url.endsWith("/blog/brand-new-post")
      )
    ).toBe(false);
    expect(
      buildBlogPostSitemapEntries(second, base).some((e) =>
        e.url.endsWith("/blog/brand-new-post")
      )
    ).toBe(true);
  });
});
