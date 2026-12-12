import { readFile, readdir } from "node:fs/promises";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { expect, test } from "@playwright/test";

test("legacy pages parse cleanly and use unique IDs and one Bootstrap version", async () => {
  const pages = ["index.html", ...(await readdir("html")).filter((file) => file.endsWith(".html")).map((file) => `html/${file}`)];
  for (const page of pages) {
    const source = await readFile(page, "utf8");
    const errors: string[] = [];
    const ids = new Set<string>();
    const document = parse(source, { onParseError: (error) => errors.push(error.code) });
    const visit = (node: DefaultTreeAdapterTypes.Node) => {
      if ("attrs" in node) {
        const id = node.attrs.find((attribute) => attribute.name === "id")?.value;
        if (id) {
          if (ids.has(id)) errors.push(`Duplicate ID: ${id}`);
          ids.add(id);
        }
      }
      if ("childNodes" in node) node.childNodes.forEach(visit);
    };
    visit(document);
    expect(errors, page).toEqual([]);
    expect(source, page).not.toMatch(/jquery|bootstrap\/4\./i);
  }
});
