/**
 * SEO head, sitemap and robots for a member site (T-0403). Pure functions: the
 * routes pass in the content, so this file is tested without a build.
 *
 * The member site is its own canonical (https://<slug>.sobeauty.business). It
 * links to the booking page through its Book buttons and never claims it.
 */

export const SITE_DOMAIN = "sobeauty.business";

/** The pages every layout renders (Home, Services, Contact). One URL per page: the language toggle keeps the URL. */
export const SITE_PATHS = ["/", "/services", "/contact"] as const;

type BrandLike = { slug: string; siteUrl?: string; logoUrl?: string; noindex?: boolean };

/** Absolute origin of the site, without a trailing slash. */
export function siteUrlOf(brand: BrandLike): string {
  const given = (brand.siteUrl ?? "").trim().replace(/\/+$/, "");
  if (/^https:\/\/[^/]+$/i.test(given)) return given;
  return `https://${brand.slug}.${SITE_DOMAIN}`;
}

/** Absolute URL of a path ("/", "/services") or of an already absolute URL. */
export function absoluteUrl(siteUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/**
 * The social preview image: the hero the site already ships (made absolute),
 * else the logo when it is an http(s) URL, else "" (no tag, never a sample photo).
 */
export function ogImageOf(siteUrl: string, heroImg: string, logoUrl?: string): string {
  if (heroImg && !/^(data|blob|file):/i.test(heroImg)) return absoluteUrl(siteUrl, heroImg);
  if (logoUrl && /^https?:\/\//i.test(logoUrl)) return logoUrl;
  return "";
}

/** Em dash (U+2014) and en dash (U+2013) between words become the title separator " · ". */
export function cleanTitle(s: string): string {
  return s
    .replace(/\s*[\u2014\u2013]\s*/g, " · ")
    .replace(/(\s·\s)+/g, " · ")
    .replace(/^\s*·\s*|\s*·\s*$/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

type Meta = { title?: string; name?: string; property?: string; content?: string };
type Link = { rel: string; href: string };

/** Head tags of one page: title, description, og/twitter, absolute canonical and og:url. */
export function pageHead(opts: {
  siteUrl: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}): { meta: Meta[]; links: Link[] } {
  const url = absoluteUrl(opts.siteUrl, opts.path);
  const title = cleanTitle(opts.title);
  const meta: Meta[] = [
    { title },
    { name: "description", content: opts.description },
    { property: "og:title", content: title },
    { property: "og:description", content: opts.description },
    { property: "og:url", content: url },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: opts.description },
  ];
  if (opts.image) {
    meta.push(
      { property: "og:image", content: opts.image },
      { name: "twitter:image", content: opts.image },
    );
  }
  if (opts.noindex) meta.push({ name: "robots", content: "noindex" });
  return { meta, links: [{ rel: "canonical", href: url }] };
}

/** sitemap.xml for the site's pages. */
export function buildSitemap(siteUrl: string, paths: readonly string[] = SITE_PATHS): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const urls = paths
    .map((p) => `  <url><loc>${esc(absoluteUrl(siteUrl, p))}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** robots.txt: open with the sitemap, or closed on a preview build. */
export function buildRobots(siteUrl: string, noindex = false): string {
  if (noindex) return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(siteUrl, "/sitemap.xml")}\n`;
}

/** Adds the absolute image to the JSON-LD when the builder had no http(s) image to put there. */
export function structuredDataWithImage(json: string, image: string): string {
  if (!image) return json;
  try {
    const data = JSON.parse(json) as Record<string, unknown>;
    if (!data || typeof data !== "object" || data.image) return json;
    return JSON.stringify({ ...data, image });
  } catch {
    return json;
  }
}
