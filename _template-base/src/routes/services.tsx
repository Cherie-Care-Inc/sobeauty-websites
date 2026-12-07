import { createFileRoute } from "@tanstack/react-router";
import content from "@/content";
import layout from "@/layout";
import { useSite } from "./__root";
import { headFor } from "@/lib/site-head";

const { brand } = content;
const seo = content.seoPages[brand.defaultLang].services;

export const Route = createFileRoute("/services")({
  component: ServicesPage,
  head: () => headFor("/services", seo.title, seo.description),
});

function ServicesPage() {
  const { data, setLang } = useSite();
  const Services = layout.Services;
  return <Services data={data} setLang={setLang} />;
}
