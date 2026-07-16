import { describe, expect, it } from "vitest";
import { validateSitemapXmlBody } from "./validate-sitemap-xml.js";
import { serializeRobotsTxt, serializeSitemapXml } from "./serialize-routes.js";

describe("serialize-routes", () => {
  it("serializes sitemap entries to valid UTF-8 XML", () => {
    const xml = serializeSitemapXml([
      {
        url: "https://majico.xyz/blog",
        lastModified: new Date("2026-06-01T12:00:00.000Z"),
        changeFrequency: "weekly",
        priority: 0.9,
      },
      {
        url: "https://majico.xyz/blog/technical-seo-nextjs-saas",
        lastModified: new Date("2026-06-01T12:00:00.000Z"),
        priority: 0.7,
      },
    ]);
    const result = validateSitemapXmlBody(Buffer.from(xml, "utf8"), {
      contentType: "application/xml; charset=utf-8",
    });
    expect(result.issues).toEqual([]);
    expect(result.urlCount).toBe(2);
    expect(xml).toContain('encoding="UTF-8"');
  });

  it("serializes robots rules with allow, disallow, and sitemap line", () => {
    const txt = serializeRobotsTxt({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/canvas/"],
      },
      sitemap: "https://majico.xyz/sitemap.xml",
    });
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Allow: /");
    expect(txt).toContain("Disallow: /api/");
    expect(txt).toContain("Sitemap: https://majico.xyz/sitemap.xml");
  });
});
