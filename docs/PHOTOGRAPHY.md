# Techno World photographic inventory

Reviewed on 21 December 2026 against the business website capture from 4 December. This audit covers the supplied catalogue and source website. Marketing artwork created for the redesign is separate.

## What is available

| Inventory | Result |
| --- | ---: |
| Source image records | 1,032 |
| Files retained in the source capture | 1,019 |
| Product image references across 259 products | 956 |
| Distinct catalogue image IDs | 942 |
| Source catalogue JPEGs / PNGs | 707 / 235 |
| Distinct source catalogue files by content | 549 |
| Distinct full-size WebPs by content | 545 |
| Catalogue originals at least 1,200 px wide | 362 |
| Catalogue originals at least 1,920 px wide | 117 |
| Catalogue originals under 600 px wide | 23 |

All 942 catalogue originals were checked against their recorded dimensions. The 1,884 WebP files were decoded and checked against their size records. Review included contact sheets of the full catalogue, remaining raster images and a separate pass over 106 landscape catalogue images at least 1,600 pixels wide with a width-to-height ratio of at least 1.3. Byte-identical files often represent the same photograph with different source URLs. Similar pictures in other sizes can still count separately.

The other 77 retained assets comprise 63 SVGs and 14 raster files. They include the company's logo, a photograph of an office, a photograph of the firm's sign, additional signage, site icons and a malformed one-pixel GIF. Twelve external image references were outside the capture scope. One CDN icon had no valid variant. None of those missing files are dependencies of the catalogue.

## Choosing photographs

[Photo selections](photo-picks.json) lists a cover for each of the 34 categories, eight featured products, six finish and lighting examples and twenty gallery options. Every entry has a matching product, image and category in the catalogue. All 68 selections have different full WebP file contents. These are editorial recommendations, so the live site can show a subset.

Use the image ID with the card or full record in `src/data/image-map.json`. Check the full uncropped view before choosing an aspect ratio. Retain all lettering, panel edges, feet and fixings where visible. Product pages need the whole image. Category counts and product links should come from the catalogue.

The strongest wide photographs either fill the frame with lettering or have centred screens. Banner crops would place text over the product or truncate a business name. The web derivatives also stop at 1,200 pixels. For a full-width hero, use a separate illustrative scene or a new commissioned photograph. Keep illustrative scenes outside the catalogue and avoid claims about clients or completed projects. No reliable matching pair showed the same view with the lights switched off and on. Separate photographs are more useful for comparing material and lighting.

## Priorities for the next shoot

1. **Shopfront hero.** Supply a landscape original at least 4,000 pixels wide showing the whole façade at dusk, with clear space to the left of the illuminated sign. Include a portrait photograph of the same façade with the sign in the top half for mobile. Lock camera position for an optional matching daylight exposure. Confirm the business has permission to feature the installation.
2. **Moment Sign Board.** The only image under `moment-sign-board`, ID `d32fb6cc9986788d`, is a source marketplace prompt asking buyers to request photos. Request a proper front view and side detail, and confirm the product name, price, unit and specifications before presenting them.
3. **Outdoor LED Video Wall Display.** Replace the 375 × 500 px view of an unlit screen, ID `9d37156de4f9f0ff`, with an in-use photograph and a separate support detail. Keep the original on file. This is the only catalogue image narrower than 400 pixels.
4. **Repeated promotional artwork.** Supply model-specific front views and connection details for scrolling boards, LED panels and video walls. The same Welcome sign, poster, panel diagram and portrait recur under several different specifications. Replace screenshots, other suppliers' watermarked views and unrelated installation credits with approved originals. Check closely related products individually before moving any photos.
5. **Materials and premises.** Photograph acrylic cut edges, metal returns, the halo gap behind letters and front lighting in consistent close-up views. Include a straight-on shot of the New Delhi entrance and a clean view of any display area. Use at least 1,600 px on the long edge for catalogue photographs. Supply permission for images that show customers, named brands or people.

## Brand and contact records

The captured logo is `analysis/assets/images/logos/techno-world-logo-3fe0ea62c3026f01.jpeg`. The logo and some LED literature show the TW globe. Other product literature uses a red and black wordmark. Ask for approved vector artwork and preferred colours before applying a refreshed identity in print.

The photograph `analysis/assets/images/site/e9f51b19a0006ced-image-1.jpeg` shows the company name, GST number and office address. Its printed email, `technoworld8961@gmail.com`, also appears in the Corporate Office section behind “View Additional Details” in `analysis/raw/enquiry.html` from the [original enquiry page](https://www.technoworldpro.com/enquiry.html). This corrects the earlier inventory's missing-email flag. Verify that the mailbox is monitored before routing submissions. The alternate numbers and domain printed on the sign need confirmation. They do not establish a WhatsApp destination.
