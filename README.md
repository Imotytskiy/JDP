# JDP · Yuliia Mykhailenko

Polish-language interior design portfolio. Astro renders the site to static HTML, with TypeScript for the gallery and contact interactions.

## Run locally

Use Node.js 24 and run:

```sh
npm ci
npm run dev
```

Open the `/JDP/` path on the local server. To validate the same output GitHub Pages will serve, run:

```sh
npx playwright install chromium
npm run lint
npm run check
npm run build
npm test
npm run preview
```

Run `npm run audit` after building. Set `CHROME_PATH` to an installed Chrome executable or the Chromium path from `npx playwright install chromium` if Lighthouse cannot find Chrome. The audit runs three mobile simulations per URL for the homepage, Warsaw and contact page. Median thresholds are 90 for performance and 95 for accessibility, best practices and SEO. Lighthouse saves reports under `.lighthouseci/report/`. These are lab measurements.

## Edit the portfolio

- Add project entries in `src/content/projects/` with a unique filename, order, summary, cover and gallery groups. The filename becomes the slug at `/JDP/html/<slug>.html`. Photo paths are relative to `images/`. Keep Polish alt text specific to each image.
- Astro generates responsive AVIF and WebP covers, WebP thumbnails and separate WebP lightbox images. Original image URLs under `/JDP/images/` remain available for existing links and browsing without JavaScript.
- The HTML build keeps `/JDP/`, `/JDP/index.html`, all 13 legacy `html/*.html` addresses and all five PDFs at their original public URLs. The sitemap lists the canonical homepage once.
- The contact form uses the existing EmailJS public configuration. Browser tests simulate both success and failure. Before release, verify the production origin and recipient in the EmailJS account and send a controlled test message.
- The generated sitemap is at `/JDP/sitemap.xml`. Submit this URL in Search Console. Crawler directives for the entire `imotytskiy.github.io` host are governed by its root `/robots.txt`.

## GitHub Pages rollout

1. Review the draft PR and confirm the build, browser tests and Lighthouse audit pass. Confirm the form configuration separately.
2. Merge into `carusel`. The live site currently publishes from the root of `main`. Keep that branch available for rollback and recheck the configured source before release.
3. When ready to release, switch **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The **Verify and publish portfolio** workflow verifies pull requests and pushes to `carusel`. It only publishes on a manual run from `carusel` with **Publish to the live GitHub Pages site after all checks pass** checked.
4. In the Actions run, confirm the verified artifact is deployed to the `github-pages` environment. Open the production homepage, Warsaw, contacts and a PDF and confirm the published URLs. Keep the prior Pages source and last working commit recorded so maintainers can restore the old deployment if needed.

The [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) covers how to change the publishing source.
