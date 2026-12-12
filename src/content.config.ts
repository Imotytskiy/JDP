import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const photoSource = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  wide: z.boolean().optional(),
});

export const collections = {
  projects: defineCollection({
    loader: glob({ base: "./src/content/projects", pattern: "*.json" }),
    schema: ({ image }) => {
      const photo = photoSource.transform((value) => ({ ...value, asset: `../../../images/${value.src}` }))
        .pipe(photoSource.extend({ asset: z.preprocess((value: string) => value, image()) }));

      return z.object({
        title: z.string().min(1),
        summary: z.string().min(1),
        location: z.string(),
        year: z.string(),
        type: z.string().min(1),
        order: z.number().int().nonnegative(),
        cover: photo,
        paragraphs: z.array(z.string().min(1)).min(1),
        groups: z.array(z.object({ title: z.string().min(1), photos: z.array(photo).min(1) })).min(1),
      });
    },
  }),
};
