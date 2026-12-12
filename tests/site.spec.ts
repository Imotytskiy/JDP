import { createHash } from "node:crypto";
import { access, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { HtmlValidate } from "html-validate";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { documents, legacyPages } from "./routes";

const publicRoot = "https://imotytskiy.github.io/JDP/";
const canonicalPages = legacyPages.filter((route) => route !== "index.html");

test("every legacy route and PDF responds under the GitHub Pages base path", async ({ request }) => {
  for (const route of legacyPages) {
    const response = await request.get(`./${route}`);
    expect(response.ok(), route).toBeTruthy();
    expect(response.headers()["content-type"], route).toContain("text/html");
  }
  for (const pdf of documents) {
    const response = await request.head(`./${pdf}`);
    expect(response.ok(), pdf).toBeTruthy();
    expect(response.headers()["content-type"], pdf).toContain("application/pdf");
  }
});

test("all originals and PDFs survive the build byte for byte", async () => {
  const existing = (await readdir("images", { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) => join(entry.parentPath, entry.name));
  const digest = async (path: string) => createHash("sha256").update(await readFile(path)).digest("hex");
  for (const path of [...existing, ...documents]) {
    expect(await digest(join("dist", path)), path).toBe(await digest(path));
  }
});

test("built HTML, metadata, assets and fragment links are valid", async () => {
  const validator = new HtmlValidate({
    extends: ["html-validate:recommended"],
    rules: { "void-style": "off", "require-sri": "off" },
  });
  const titles = new Set<string>();
  const fragments: { from: string; to: string }[] = [];
  const ids = new Map<string, Set<string>>();
  const linkedFiles = new Set<string>();

  for (const route of canonicalPages) {
    const source = await readFile(join("dist", route || "index.html"), "utf8");
    const validation = await validator.validateString(source);
    expect(validation.results.flatMap((result) => result.messages.map((message) => message.message)), route).toEqual([]);
    const parseErrors: string[] = [];
    const html = parse(source, { onParseError: (error) => parseErrors.push(error.code) });
    const pageIds = new Set<string>();
    let headings = 0;
    let main = 0;
    let canonical = "";
    let description = "";
    let openGraphImage = "";
    const check = (value: string) => {
      const url = new URL(value, new URL(route, publicRoot));
      if (url.origin !== new URL(publicRoot).origin || !url.href.startsWith(publicRoot)) return;
      const file = decodeURIComponent(url.pathname.slice("/JDP/".length)) || "index.html";
      linkedFiles.add(file);
      if (url.hash) fragments.push({ from: route, to: `${file}${url.hash}` });
    };
    const visit = (node: DefaultTreeAdapterTypes.Node) => {
      if ("attrs" in node) {
        const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
        if (attrs.id) {
          expect(pageIds.has(attrs.id), `${route} duplicate ID ${attrs.id}`).toBe(false);
          pageIds.add(attrs.id);
        }
        if (node.tagName === "title") {
          const title = node.childNodes.find((child) => "value" in child)?.value;
          expect(title).toBeTruthy();
          expect(titles.has(title!)).toBe(false);
          titles.add(title!);
        }
        if (node.tagName === "h1") headings++;
        if (node.tagName === "main") main++;
        if (attrs.rel === "canonical") canonical = attrs.href;
        if (attrs.name === "description") description = attrs.content;
        if (attrs.property === "og:image") openGraphImage = attrs.content;
        if (attrs.property === "og:url" || attrs.property === "og:image") check(attrs.content);
        for (const value of [attrs.href, attrs.src, attrs["data-view"]]) if (value) check(value);
        for (const entry of attrs.srcset?.split(",") ?? []) check(entry.trim().split(/\s+/)[0]);
        if (node.tagName === "img" && attrs.src) {
          expect(attrs.width && attrs.height, `${route}, image dimensions`).toBeTruthy();
          expect(attrs.alt, `${route}, image alt`).toBeDefined();
        }
      }
      if ("childNodes" in node) node.childNodes.forEach(visit);
    };
    visit(html);
    expect(parseErrors, route).toEqual([]);
    expect(headings, route).toBe(1);
    expect(main, route).toBe(1);
    expect(canonical, route).toBe(new URL(route, publicRoot).href);
    expect(description.length, route).toBeGreaterThan(35);
    expect(openGraphImage, route).toMatch(/^https:\/\/imotytskiy\.github\.io\/JDP\//);
    ids.set(route || "index.html", pageIds);
  }

  for (const file of linkedFiles) await access(join("dist", file));
  for (const fragment of fragments) {
    const [file, id] = fragment.to.split("#");
    expect(ids.get(file)?.has(decodeURIComponent(id)), `${fragment.from}: ${fragment.to}`).toBe(true);
  }
  const sitemap = await readFile("dist/sitemap.xml", "utf8");
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]).sort())
    .toEqual(canonicalPages.map((route) => new URL(route, publicRoot).href).sort());
  expect(await readFile("dist/robots.txt", "utf8")).toContain(`Sitemap: ${publicRoot}sitemap.xml`);
});

for (const route of canonicalPages) {
  test(`responsive and accessible at 320px: ${route || "homepage"}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`./${route}`);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const report = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(report.violations).toEqual([]);
  });
}

test("homepage and case-study navigation work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://127.0.0.1:4321/JDP/" });
  try {
    const page = await context.newPage();
    await page.goto("./");
    await page.getByRole("link", { name: "Zobacz projekty" }).click();
    await expect(page).toHaveURL(/#projekty$/);
    await page.getByRole("link", { name: /Forest House Warszawa/ }).click();
    await expect(page.getByRole("heading", { name: "Forest House", level: 1 })).toBeVisible();
    const photo = page.locator(".gallery-item").first();
    await photo.click();
    await expect(page).toHaveURL(/\/images\/warsaw\/8\.jpg$/);
  } finally {
    await context.close();
  }
});

test("contact form handles provider failure and success without sending real email", async ({ page }) => {
  let submissions = 0;
  await page.route(/api\.emailjs\.com\//, async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204 });
      return;
    }
    submissions++;
    await route.fulfill({ status: submissions === 1 ? 500 : 200, body: "test response" });
  });
  await page.goto("./html/contacts.html");
  await page.getByLabel("Imię i nazwisko").fill("Test Portfolio");
  await page.getByLabel("E-mail").fill("form-test@example.com");
  const message = page.getByRole("textbox", { name: "Wiadomość (wymagane)", exact: true });
  await message.fill("Wiadomość testowa.");
  const submit = page.getByRole("button", { name: "Wyślij wiadomość" });
  await submit.click();
  expect(submissions).toBe(0);
  await page.getByLabel("Wyrażam zgodę").check();
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Nie udało się");
  await expect(message).toHaveValue("Wiadomość testowa.");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Wiadomość została wysłana");
  await expect(message).toBeEmpty();
  expect(submissions).toBe(2);
});
