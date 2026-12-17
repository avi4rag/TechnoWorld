# Techno World storefront

A visitor can browse by product, search a material, compare indicative prices and send one enquiry for several items. The design keeps the product, unit and next action together. The header and mobile action bar expose the published sales number without suggesting an unverified WhatsApp account.

## Direction and references

[Techno World](https://www.technoworldpro.com/) supplied the catalogue, business details, photographs and product associations. [ARC India](https://www.e-arc.in/product/led-sign-board/) was reviewed for the way it connects applications, signage photographs and enquiries. The interface, text and imagery here were developed independently of ARC.

The original homepage screenshots prompted three changes. The opening now shows a dimensional sign in context, product categories start within the first screen, and the simulator lives alongside relevant display boards. The theme control moved to the footer. A new red TW monogram, charcoal type, white catalogue and navy utility areas form the digital identity. DM Sans and Manrope load locally. Standard content stops at 1,420 px.

## Image policy

The opening café scene is a generated illustration labelled “Shopfront concept”. The other two slides, gallery, categories, materials and listings use photographs from the original business inventory. No named installation or client relationship is implied. The slider advances only on a user action. The marketing banner has three WebP sizes and gets high loading priority.

The [photo audit](PHOTOGRAPHY.md) found no reliable matching day and night pair. The comparison instead shows six real catalogue examples with advice on choosing a finish or lighting type. Selection data is in `src/data/showroom.json` and `src/data/covers.json`.

## Buying journey

The 34-category directory and four navigation groups lead to the original listings. Cards pair price and unit with specifications. Direct quote links preselect a product. A customer can also build a basket and request different quantities and sizes. The simulator adds the selected message and settings to an editable request.

The design does not take payment or infer delivery, installation or warranty promises. Owner decisions are in [Content decisions](CONTENT_DECISIONS.md).