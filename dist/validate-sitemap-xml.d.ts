/** Google / sitemaps.org XML checks beyond HTTP 200. */
export type SitemapXmlValidation = {
    size: number;
    urlCount: number;
    issues: string[];
    warnings: string[];
};
/** Validate sitemap body bytes for GSC / sitemaps.org compliance. */
export declare function validateSitemapXmlBody(buf: Buffer | Uint8Array, opts?: {
    contentType?: string | null;
    hasSetCookie?: boolean;
}): SitemapXmlValidation;
