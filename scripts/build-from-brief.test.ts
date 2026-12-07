/**
 * Runs the builder (files only: never --build, --deploy or --preview) on a demo
 * brief without images, into a temp folder. The preview case is tested in hygiene.test.ts.
 */
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { spawnSync } from "child_process";

const EM = "\u2014";
const REPO = join(import.meta.dir, "..");
const work = mkdtempSync(join(tmpdir(), "t0403-"));
afterAll(() => rmSync(work, { recursive: true, force: true }));

function brief(): Record<string, any> {
  const b = JSON.parse(readFileSync(join(REPO, "_briefs/demo-atelier.json"), "utf-8"));
  b.images = {};
  b.seo = { fr: { title: `Maison Awa ${EM} Tresses à Abidjan`, description: `Salon ${EM} Cocody.` } };
  b.copy.fr.hero.desc = `Tresses et locs ${EM} à Cocody, avec soin.`;
  return b;
}

function build(): { content: any; raw: string } {
  const out = mkdtempSync(join(work, "site-"));
  const briefPath = join(out, "brief.json");
  writeFileSync(briefPath, JSON.stringify(brief()));
  const r = spawnSync("bun", [join(REPO, "scripts/build-from-brief.ts"), briefPath, "--out", join(out, "site")], { encoding: "utf-8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  const raw = readFileSync(join(out, "site/src/content.ts"), "utf-8");
  const json = raw.slice(raw.indexOf("= {") + 2, raw.lastIndexOf("};") + 1);
  return { content: JSON.parse(json), raw };
}

describe("build-from-brief", () => {
  const live = build();

  test("siteUrl is the absolute live host", () => {
    expect(live.content.brand.siteUrl).toBe("https://demo-atelier.sobeauty.business");
    expect(live.content.brand.noindex).toBeUndefined();
    expect(JSON.parse(live.content.structuredData).url).toBe("https://demo-atelier.sobeauty.business");
  });

  test("an em dash in the brief title becomes the middle dot", () => {
    expect(live.content.seo.fr.title).toBe("Maison Awa · Tresses à Abidjan");
  });

  test("an em dash in body copy becomes a comma", () => {
    expect(live.content.i18n.fr.hero.desc).toBe("Tresses et locs, à Cocody, avec soin.");
  });

  test("no em dash anywhere in the generated content", () => {
    const body = live.raw.slice(live.raw.indexOf("const content"));
    expect(body).not.toContain(EM);
  });

  test("generated page titles use the middle dot", () => {
    expect(live.content.seo.en.title).toBe("Maison Awa · Abidjan");
    expect(live.content.seoPages.fr.services.title).toBe("Maison Awa · Carte et tarifs");
  });

  test("JSON-LD carries no file:// image", () => {
    expect(JSON.parse(live.content.structuredData).image).toBeUndefined();
  });
});
