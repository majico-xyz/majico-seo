function escapeXml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}
/** Serialize Next.js sitemap metadata to sitemaps.org XML (for tests and offline checks). */
export function serializeSitemapXml(entries) {
    const urls = entries
        .map((entry) => {
        let block = `  <url>\n    <loc>${escapeXml(entry.url)}</loc>`;
        if (entry.lastModified) {
            const lastmod = entry.lastModified instanceof Date
                ? entry.lastModified.toISOString()
                : entry.lastModified;
            block += `\n    <lastmod>${lastmod}</lastmod>`;
        }
        if (entry.changeFrequency) {
            block += `\n    <changefreq>${entry.changeFrequency}</changefreq>`;
        }
        if (entry.priority != null) {
            block += `\n    <priority>${entry.priority}</priority>`;
        }
        block += "\n  </url>";
        return block;
    })
        .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
/** Serialize Next.js robots metadata to robots.txt lines (for tests). */
export function serializeRobotsTxt(robots) {
    const rules = Array.isArray(robots.rules)
        ? robots.rules
        : robots.rules
            ? [robots.rules]
            : [];
    const lines = [];
    for (const rule of rules) {
        lines.push(`User-agent: ${rule.userAgent ?? "*"}`);
        const allows = rule.allow
            ? Array.isArray(rule.allow)
                ? rule.allow
                : [rule.allow]
            : [];
        for (const allow of allows)
            lines.push(`Allow: ${allow}`);
        const disallows = rule.disallow
            ? Array.isArray(rule.disallow)
                ? rule.disallow
                : [rule.disallow]
            : [];
        for (const disallow of disallows)
            lines.push(`Disallow: ${disallow}`);
    }
    const sitemaps = robots.sitemap
        ? Array.isArray(robots.sitemap)
            ? robots.sitemap
            : [robots.sitemap]
        : [];
    for (const sitemap of sitemaps)
        lines.push(`Sitemap: ${sitemap}`);
    return `${lines.join("\n")}\n`;
}
