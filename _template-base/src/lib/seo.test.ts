import { describe, expect, test } from "bun:test";
import {
  absoluteUrl,
  buildRobots,
  buildSitemap,
  cleanTitle,
  ogImageOf,
  pageHead,
  siteUrlOf,
  structuredDataWithImage,
} from "./seo";

const EM = "\u2014";
const SITE = "https://demo-atelier.sobeauty.business";

describe("siteUrlOf", () => {
  test("uses brand.siteUrl, without a trailing slash", () => {
    expect(siteUrlOf({ slug: "x", siteUrl: `${SITE}/` })).toBe(SITE);
  });
  test("falls back to the live host from the slug", () => {
    expect(siteUrlOf({ slug: "delie-beauty" })).toBe("https://delie-beauty.sobeauty.business");
  });
  test("ignores a relative or http siteUrl", () => {
    expect(siteUrlOf({ slug: "a", siteUrl: "/" })).toBe("https://a.sobeauty.business");
    expect(siteUrlOf({ slug: "a", siteUrl: "http://a.sobeauty.business" })).toBe(
      "https://a.sobeauty.business",
    );
  });
});

describe("pageHead", () => {
  const head = pageHead({
    siteUrl: SITE,
    path: "/services",
    title: "Maison Awa · Carte et tarifs",
    description: "d",
    image: `${SITE}/assets/hero.jpg`,
  });
  const meta = (k: string) => head.meta.find((m) => m.property === k || m.name === k)?.content;

  test("canonical is absolute and the only link", () => {
    expect(head.links).toEqual([{ rel: "canonical", href: `${SITE}/services` }]);
  });
  test("og:url is absolute and equals the canonical", () => {
    expect(meta("og:url")).toBe(`${SITE}/services`);
  });
  test("home canonical ends with a slash", () => {
    expect(pageHead({ siteUrl: SITE, path: "/", title: "t", description: "d" }).links[0].href).toBe(
      `${SITE}/`,
    );
  });
  test("og:image and twitter:image are absolute", () => {
    expect(meta("og:image")).toBe(`${SITE}/assets/hero.jpg`);
    expect(meta("twitter:image")).toBe(`${SITE}/assets/hero.jpg`);
  });
  test("no og:image tag without an image", () => {
    const h = pageHead({ siteUrl: SITE, path: "/", title: "t", description: "d", image: "" });
    expect(h.meta.some((m) => m.property === "og:image")).toBe(false);
  });
  test("title never carries an em dash", () => {
    const h = pageHead({
      siteUrl: SITE,
      path: "/",
      title: `Delie Beauty ${EM} Pose Perruque`,
      description: "d",
    });
    expect(h.meta[0].title).toBe("Delie Beauty · Pose Perruque");
    expect(JSON.stringify(h)).not.toContain(EM);
  });
  test("noindex only when asked", () => {
    expect(head.meta.some((m) => m.name === "robots")).toBe(false);
    const h = pageHead({ siteUrl: SITE, path: "/", title: "t", description: "d", noindex: true });
    expect(h.meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});

describe("ogImageOf", () => {
  test("bundled hero becomes absolute", () => {
    expect(ogImageOf(SITE, "/assets/hero-Ab12.jpg", "")).toBe(`${SITE}/assets/hero-Ab12.jpg`);
  });
  test("falls back to an http logo", () => {
    expect(ogImageOf(SITE, "", "https://cdn.example.com/logo.png")).toBe(
      "https://cdn.example.com/logo.png",
    );
  });
  test("nothing when there is no hero and no http logo", () => {
    expect(ogImageOf(SITE, "", "file:///x.png")).toBe("");
    expect(ogImageOf(SITE, "", "")).toBe("");
  });
});

describe("sitemap and robots", () => {
  test("sitemap lists the three pages with absolute URLs", () => {
    expect(buildSitemap(SITE)).toBe(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url><loc>${SITE}/</loc></url>\n  <url><loc>${SITE}/services</loc></url>\n  <url><loc>${SITE}/contact</loc></url>\n</urlset>\n`,
    );
  });
  test("robots points to the absolute sitemap", () => {
    expect(buildRobots(SITE)).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  });
  test("robots closes a preview", () => {
    expect(buildRobots(SITE, true)).toBe("User-agent: *\nDisallow: /\n");
  });
  test("absoluteUrl keeps an absolute URL", () => {
    expect(absoluteUrl(SITE, "https://x.y/z")).toBe("https://x.y/z");
  });
});

describe("cleanTitle", () => {
  test("em and en dash become the middle dot separator", () => {
    expect(cleanTitle(`A ${EM} B`)).toBe("A · B");
    expect(cleanTitle("A \u2013 B")).toBe("A · B");
    expect(cleanTitle(`A${EM}B`)).toBe("A · B");
  });
  test("keeps a plain hyphen and an existing separator", () => {
    expect(cleanTitle("Chevilly-Larue · Tresses")).toBe("Chevilly-Larue · Tresses");
  });
  test("no dangling separator", () => {
    expect(cleanTitle(`${EM} A ${EM}`)).toBe("A");
  });
});

describe("structuredDataWithImage", () => {
  test("adds the image when missing", () => {
    expect(JSON.parse(structuredDataWithImage('{"name":"x"}', `${SITE}/h.jpg`)).image).toBe(
      `${SITE}/h.jpg`,
    );
  });
  test("keeps an existing image", () => {
    expect(structuredDataWithImage('{"image":"https://a/b.png"}', `${SITE}/h.jpg`)).toBe(
      '{"image":"https://a/b.png"}',
    );
  });
});
