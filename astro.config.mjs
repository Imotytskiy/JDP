import { constants } from "node:fs";
import { cp, copyFile, mkdir, readdir } from "node:fs/promises";
import { URL } from "node:url";
import { defineConfig } from "astro/config";

const source = new URL("./", import.meta.url);
const documents = (await readdir(source)).filter((file) => file.endsWith(".pdf"));

export default defineConfig({
  site: "https://imotytskiy.github.io",
  base: "/JDP",
  output: "static",
  build: { format: "file" },
  devToolbar: { enabled: false },
  integrations: [{
    name: "jdp-legacy-files",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const originals = new URL("images/", dir);
        await mkdir(originals, { recursive: true });
        await Promise.all([
          cp(new URL("images/", source), originals, {
            recursive: true,
            mode: constants.COPYFILE_FICLONE,
            filter: (entry) => !entry.endsWith("/.DS_Store"),
          }),
          ...documents.map((file) => copyFile(new URL(file, source), new URL(file, dir), constants.COPYFILE_FICLONE)),
        ]);
      },
    },
  }],
});
