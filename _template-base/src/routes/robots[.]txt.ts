import { createFileRoute } from "@tanstack/react-router";
import content from "@/content";
import { buildRobots, siteUrlOf } from "@/lib/seo";

/** /robots.txt: points to the sitemap; closed on a preview build (T-0403). */
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(buildRobots(siteUrlOf(content.brand), content.brand.noindex), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
