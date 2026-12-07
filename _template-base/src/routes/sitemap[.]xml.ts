import { createFileRoute } from "@tanstack/react-router";
import content from "@/content";
import { buildSitemap, siteUrlOf } from "@/lib/seo";

/** /sitemap.xml: the site's pages with absolute URLs on the live host (T-0403). */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(buildSitemap(siteUrlOf(content.brand)), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
