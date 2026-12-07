import { createFileRoute } from "@tanstack/react-router";
import content from "@/content";
import layout from "@/layout";
import { useSite } from "./__root";
import { headFor } from "@/lib/site-head";

const { brand } = content;
const seo = content.seoPages[brand.defaultLang].contact;

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => headFor("/contact", seo.title, seo.description),
});

function ContactPage() {
  const { data, setLang } = useSite();
  const Contact = layout.Contact;
  return <Contact data={data} setLang={setLang} />;
}
