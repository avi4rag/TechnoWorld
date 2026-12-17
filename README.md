# Techno World

A quotation-driven LED display and signage catalogue for New Delhi, India. The app runs on React, React Router and Vite. The production build prerenders each route, including every listing, and hydrates the same React components on direct visits.

## Run locally

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. Browse `/categories`, search `/products`, save products to `/quote`, or preview a scrolling message at `/simulator`.

## Verify the production build

```sh
npm run lint
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort
```

The static checker inspects generated routes, internal links, product images, prices, units, specifications, order details and structured data. A checkout with the original private capture also compares the imported records to their source. Browser tests and the screenshot matrix are described in [QA](docs/QA.md).

## Catalogue maintenance

* `src/data/products.json` contains the 259 source records. Keep the original IDs stable, including disambiguating suffixes. Category membership is recorded in `categories.json`. Each category has a cover in `covers.json` and belongs to a navigation group in `src/range.js`.
* `image-map.json` contains each photo's card and full WebP URL and dimensions under `public/media/catalog`. Keep the existing source photos with their own products. Edit featured items, lighting samples and the gallery in `showroom.json`. The opening illustration has three sizes in `public/media`.
* `pricing.json` accepts exact, starting or request modes and per-product overrides. Preserve the units. `order-info.json` maps available minimums and external brochures to the appropriate listings.
* `company.json`, `community.json` and `videos.json` supply company details, review snapshots and YouTube associations. Confirm publication rights before adding new material.
* The private archive under `analysis` is excluded from version control and is unnecessary to run the store. With a complete archive, `python scripts/prepare-catalog.py` and `node scripts/prepare-order-info.mjs` regenerate the source imports. Review the changes before committing because regeneration overwrites local data edits. Review count assertions in `scripts/verify-catalogue.mjs` after intentionally changing the inventory.

## Enquiry delivery

With no configuration, the form validates the request and prepares a draft for the published office address. The visitor can open the draft in their mail app, copy it, download it, or call sales. The basket stores product IDs on the device.

For automatic delivery, copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_ACCESS_KEY` to the public form key for the designated inbox. Rebuild and perform an authorised receipt test. Set `VITE_WHATSAPP_NUMBER` only after verifying a business number with country code. Leave it blank to hide WhatsApp. Never put server credentials in client variables. Image uploads need a separate storage or form integration.

## Publishing

The project includes Netlify and Vercel configurations. Build with `npm run build` and publish only `dist`. Check the canonical origin in `src/seo.js` before changing domains. The build produces HTML, the sitemap, robots file and error page. Review the [design](docs/DESIGN_DECISIONS.md), [photography](docs/PHOTOGRAPHY.md) and [business questions](docs/CONTENT_DECISIONS.md) before launching.