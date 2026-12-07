/** Binds the pure SEO helpers to this site's content (one import for the routes). */
import content from "@/content";
import { heroImg } from "@/assets/generated-images";
import { ogImageOf, pageHead, siteUrlOf, structuredDataWithImage } from "./seo";

const { brand } = content;

export const SITE_URL = siteUrlOf(brand);
export const OG_IMAGE = ogImageOf(SITE_URL, heroImg, brand.logoUrl);
export const STRUCTURED_DATA = structuredDataWithImage(content.structuredData, OG_IMAGE);

/** Head tags of one page of this site. */
export const headFor = (path: string, title: string, description: string) =>
  pageHead({
    siteUrl: SITE_URL,
    path,
    title,
    description,
    image: OG_IMAGE,
    noindex: brand.noindex,
  });
