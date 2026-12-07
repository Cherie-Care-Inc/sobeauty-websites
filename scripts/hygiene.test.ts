import { describe, expect, test } from "bun:test";
import { brandSeo, clean, cleanList, cleanTitle, defaultTitle, httpUrl, liveHost, previewHost, siteUrlFor } from "./hygiene";

const EM = "\u2014";

describe("copy hygiene", () => {
  test("clean rewrites an em dash in body copy to a comma", () => {
    expect(clean(`Tresses ${EM} locs`)).toBe("Tresses, locs");
    expect(clean(`Je t'attends ${EM}.`)).toBe("Je t'attends.");
    expect(cleanList([`a ${EM} b`, ""])).toEqual(["a, b"]);
  });
  test("cleanTitle rewrites an em dash in a title to the middle dot", () => {
    expect(cleanTitle(`Delie Beauty ${EM} Pose Perruque & Braids`)).toBe("Delie Beauty · Pose Perruque & Braids");
    expect(cleanTitle(`A \u2013 B`)).toBe("A · B");
  });
  test("defaultTitle is brand · city, no em dash", () => {
    expect(defaultTitle("Maison Awa", "Abidjan")).toBe("Maison Awa · Abidjan");
    expect(defaultTitle(`Maison ${EM} Awa`)).toBe("Maison · Awa");
  });
});

describe("site URL", () => {
  test("live and preview hosts", () => {
    expect(liveHost("demo-atelier")).toBe("demo-atelier.sobeauty.business");
    expect(previewHost("demo-atelier")).toBe("demo-atelier-preview.sobeauty.business");
    expect(siteUrlFor("demo-atelier")).toBe("https://demo-atelier.sobeauty.business");
  });
  test("brandSeo: live host always, noindex only on a preview build", () => {
    expect(brandSeo("demo-atelier", false)).toEqual({ siteUrl: "https://demo-atelier.sobeauty.business" });
    expect(brandSeo("demo-atelier", true)).toEqual({ siteUrl: "https://demo-atelier.sobeauty.business", noindex: true });
  });
  test("httpUrl drops file and empty URLs", () => {
    expect(httpUrl("file:///x.jpg")).toBe("");
    expect(httpUrl("")).toBe("");
    expect(httpUrl("https://a/b.png")).toBe("https://a/b.png");
  });
});
