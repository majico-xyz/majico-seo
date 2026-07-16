import { describe, expect, it } from "vitest";
import {
  canonicalUrl,
  INDEXABLE_ROBOTS,
  isIndexableRobots,
  PUBLIC_STATIC_SITEMAP_PATHS,
} from "./site-config.js";

describe("site-config", () => {
  it("lists every public static marketing/legal path for the sitemap", () => {
    expect(PUBLIC_STATIC_SITEMAP_PATHS).toEqual([
      "/",
      "/blog",
      "/blog/faq",
      "/report",
      "/privacy-policy",
      "/terms-of-use",
      "/cookie-policy",
      "/imprint",
    ]);
  });

  it("builds canonical URLs from MAJICO_PUBLIC_URL", () => {
    process.env.MAJICO_PUBLIC_URL = "https://majico.xyz";
    expect(canonicalUrl("/blog")).toBe("https://majico.xyz/blog");
    expect(canonicalUrl("/")).toBe("https://majico.xyz");
    delete process.env.MAJICO_PUBLIC_URL;
  });

  it("INDEXABLE_ROBOTS allows crawl and index", () => {
    expect(INDEXABLE_ROBOTS).toMatchObject({
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    });
    expect(isIndexableRobots(INDEXABLE_ROBOTS)).toBe(true);
  });

  it("isIndexableRobots rejects explicit noindex", () => {
    expect(isIndexableRobots({ index: false })).toBe(false);
    expect(isIndexableRobots("noindex, nofollow")).toBe(false);
    expect(isIndexableRobots(undefined)).toBe(true);
  });
});
