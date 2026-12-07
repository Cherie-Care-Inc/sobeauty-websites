/**
 * Pure helpers of the builder (copy hygiene, site URL, titles), kept apart from
 * build-from-brief.ts so they can be tested without running a build.
 */

export const BASE_DOMAIN = "sobeauty.business";

/** Em dash (U+2014) and en dash (U+2013), written as escapes so no em dash sits in the source. */
const DASHES = /\s*[\u2014\u2013]\s*/g;

/** Copy hygiene for body text: no em/en dash (a comma instead), no doubled spaces, trimmed. */
export const clean = (s: unknown): string => String(s ?? "")
  .replace(DASHES, ", ").replace(/,\s*,/g, ", ").replace(/\s*,\s*([.!?])/g, "$1")
  .replace(/[ \t]+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();

export const cleanList = (xs: unknown): string[] => (Array.isArray(xs) ? xs.map(clean).filter(Boolean) : []);

/**
 * Title hygiene: the title separator is a middle dot with spaces (" · "), the
 * one the generated titles already use. An em/en dash becomes that separator.
 */
export const cleanTitle = (s: unknown): string => String(s ?? "")
  .replace(DASHES, " · ").replace(/(\s·\s)+/g, " · ").replace(/^\s*·\s*|\s*·\s*$/g, "")
  .replace(/[ \t]+/g, " ").trim();

/** The live host of a member site. A preview build still declares the live host as canonical. */
export const liveHost = (slug: string): string => `${slug}.${BASE_DOMAIN}`;
export const siteUrlFor = (slug: string): string => `https://${liveHost(slug)}`;
export const previewHost = (slug: string): string => `${slug}-preview.${BASE_DOMAIN}`;

/** SEO fields of content.brand: always the live host; a preview build is also noindex. */
export const brandSeo = (slug: string, preview: boolean): { siteUrl: string; noindex?: true } =>
  ({ siteUrl: siteUrlFor(slug), ...(preview ? { noindex: true as const } : {}) });

/** Default home title when the brief gives none: "<brand> · <city>". */
export const defaultTitle = (brand: string, city?: string): string =>
  cleanTitle(`${brand}${city ? ` · ${city}` : ""}`);

/** Only http(s) URLs may reach the page (a demo brief can carry file:// URLs). */
export const httpUrl = (u: unknown): string => (typeof u === "string" && /^https?:\/\//i.test(u) ? u : "");
