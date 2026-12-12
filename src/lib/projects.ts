import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;
export type GalleryGroup = Project["data"]["groups"][number];

export async function getProjects() {
  const entries = await getCollection("projects");
  return entries.sort((first, second) => first.data.order - second.data.order);
}
