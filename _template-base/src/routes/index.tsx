import { createFileRoute } from "@tanstack/react-router";
import content from "@/content";
import layout from "@/layout";
import { useSite } from "./__root";
import { headFor } from "@/lib/site-head";

const { brand } = content;

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () =>
    headFor("/", content.seo[brand.defaultLang].title, content.seo[brand.defaultLang].description),
});

function HomePage() {
  const { data, setLang } = useSite();
  const Home = layout.Home;
  return <Home data={data} setLang={setLang} />;
}
