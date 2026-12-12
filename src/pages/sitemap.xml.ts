import type { APIRoute } from "astro";
import { getProjects } from "../lib/projects";
import { detailPath, sitePath } from "../lib/site";

export const GET: APIRoute = async ({ site }) => {
  const entries = await getProjects();
  const paths = ["", ...["about", "oferta", "contacts", ...entries.map((entry) => entry.id)].map(detailPath)];
  const urls = paths.map((path) => `  <url><loc>${new URL(sitePath(path), site).href}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
