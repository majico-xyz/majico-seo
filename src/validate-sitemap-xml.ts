/** Google / sitemaps.org XML checks beyond HTTP 200. */

const SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const ISO8601_LASTMOD =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?$/;

export type SitemapXmlValidation = {
  size: number;
  urlCount: number;
  issues: string[];
  warnings: string[];
};

function extractTagValues(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(m[1].trim());
  return out;
}

/** Validate sitemap body bytes for GSC / sitemaps.org compliance. */
export function validateSitemapXmlBody(
  buf: Buffer | Uint8Array,
  opts?: { contentType?: string | null; hasSetCookie?: boolean }
): SitemapXmlValidation {
  const issues: string[] = [];
  const warnings: string[] = [];

  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    issues.push("UTF-8 BOM present");
  }
  if (buf.includes(0)) issues.push("NUL byte in file");

  const text = Buffer.from(buf).toString("utf8");
  const size = buf.byteLength;
  if (size > 50 * 1024 * 1024) issues.push(`File exceeds 50MB (${size} bytes)`);

  if (!text.trimStart().startsWith("<?xml")) {
    issues.push("Missing XML declaration at file start");
  }
  if (!/encoding=["']UTF-8["']/i.test(text.slice(0, 120))) {
    warnings.push("XML declaration should declare encoding=UTF-8");
  }
  if (!text.includes(`xmlns="${SITEMAP_NS}"`)) {
    issues.push(`Missing or wrong urlset xmlns (must be ${SITEMAP_NS})`);
  }
  if (!/<urlset[\s>]/.test(text) && !/<sitemapindex[\s>]/.test(text)) {
    issues.push("Root element must be urlset or sitemapindex");
  }

  const openUrlset = (text.match(/<urlset[\s>]/g) || []).length;
  const closeUrlset = (text.match(/<\/urlset>/g) || []).length;
  if (openUrlset !== closeUrlset) issues.push("Unbalanced <urlset> tags");

  if (!text.endsWith("\n")) warnings.push("No trailing newline at EOF");

  const locs = extractTagValues(text, "loc");
  if (!locs.length) issues.push("No <loc> elements found");
  if (locs.length > 50_000)
    issues.push(`Too many URLs (${locs.length} > 50000)`);

  for (const v of extractTagValues(text, "lastmod")) {
    if (!ISO8601_LASTMOD.test(v)) issues.push(`Invalid lastmod format: ${v}`);
  }

  for (const u of locs) {
    try {
      const parsed = new URL(u);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        issues.push(`loc must be http(s): ${u}`);
      }
    } catch {
      issues.push(`Invalid URL in loc: ${u}`);
    }
    if (/[<>&'"]/.test(u)) {
      issues.push(
        `Raw XML-special chars in loc (must be entity-escaped): ${u}`
      );
    }
  }

  for (const p of extractTagValues(text, "priority")) {
    const v = Number(p);
    if (Number.isNaN(v) || v < 0 || v > 1) {
      issues.push(`priority out of 0.0–1.0 range: ${p}`);
    }
  }

  const ct = opts?.contentType ?? "";
  if (ct) {
    if (!/xml/i.test(ct)) issues.push(`Content-Type is not XML: ${ct}`);
    else if (!/utf-8/i.test(ct)) {
      warnings.push(`Content-Type missing charset=utf-8: ${ct}`);
    }
    if (!/application\/xml/i.test(ct)) {
      warnings.push(
        `Content-Type is ${ct.split(";")[0].trim()} (Google accepts text/xml; application/xml is preferred)`
      );
    }
  }
  if (opts?.hasSetCookie) issues.push("Set-Cookie on sitemap response");

  return { size, urlCount: locs.length, issues, warnings };
}
