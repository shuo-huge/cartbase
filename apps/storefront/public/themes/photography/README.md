# Theme demo photography

These locally stored photographs are used for theme demonstration catalogs and reproducible screenshots. Brand names, prices and copy in the demos are illustrative; they are not claims about the photographed products or endorsements. Product photography may show third-party trademarks.

Source: [Unsplash](https://unsplash.com), under the [Unsplash License](https://unsplash.com/license). Check trademark and other third-party rights when reusing photographs in a real store.

Regenerate desktop and mobile captures from the actual theme renderers with:

```sh
pnpm theme:previews
```

The command uses these committed files without external requests. To intentionally download fresh copies, run `node scripts/generate-theme-previews.mjs --refresh-photos`. Preview captures require Playwright Chromium (`pnpm exec playwright install chromium`). No running store or database is needed.

Outputs: full-page previews in `apps/storefront/public/themes/previews`, desktop/mobile screenshots in `docs/images/themes`, and the compatibility atlas in `apps/storefront/public/themes/theme-previews-atlas.webp`. Catalog content lives in `scripts/lib/theme-demo.mjs`; HTML and CSS come directly from `themes/*/src/index.ts`. The README screenshot suite intentionally does not overwrite these independent theme previews.

| Local file | Photograph source | Description |
| --- | --- | --- |
| room.jpg | [photo-1600210492486-724fe5c67fb0](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0) | A sunlit living room with natural materials |
| chair.jpg | [photo-1567538096630-e0c55bd6374c](https://images.unsplash.com/photo-1567538096630-e0c55bd6374c) | Sculptural upholstered lounge chair |
| sofa.jpg | [photo-1555041469-a586c61ea9bc](https://images.unsplash.com/photo-1555041469-a586c61ea9bc) | Green upholstered sofa |
| lamp.jpg | [photo-1507473885765-e6ed057f782c](https://images.unsplash.com/photo-1507473885765-e6ed057f782c) | Adjustable metal desk lamp |
| interior.jpg | [photo-1616486338812-3dadae4b4ace](https://images.unsplash.com/photo-1616486338812-3dadae4b4ace) | A considered contemporary interior |
| beauty.jpg | [photo-1608571423902-eed4a5ad8108](https://images.unsplash.com/photo-1608571423902-eed4a5ad8108) | Skincare bottles arranged in natural light |
| serum.jpg | [photo-1620916566398-39f1143ab7be](https://images.unsplash.com/photo-1620916566398-39f1143ab7be) | Body lotion in a soft tube |
| cream.jpg | [photo-1608248543803-ba4f8c70ae0b](https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b) | Hair mask tube and packaging |
| skincare.jpg | [photo-1556229010-6c3f2c9ca5f8](https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8) | Daily treatment bottle |
| headphones.jpg | [photo-1546435770-a3e426bf472b](https://images.unsplash.com/photo-1546435770-a3e426bf472b) | Over-ear headphones on a clean background |
| speaker.jpg | [photo-1608043152269-423dbba4e7e1](https://images.unsplash.com/photo-1608043152269-423dbba4e7e1) | Portable wireless speaker |
| camera.jpg | [photo-1516035069371-29a1b244cc32](https://images.unsplash.com/photo-1516035069371-29a1b244cc32) | Compact mirrorless camera |
| watch.jpg | [photo-1523275335684-37898b6baf30](https://images.unsplash.com/photo-1523275335684-37898b6baf30) | Smartwatches with interchangeable straps |
| fashion.jpg | [photo-1483985988355-763728e1935b](https://images.unsplash.com/photo-1483985988355-763728e1935b) | Street style fashion campaign |
| coat.jpg | [photo-1539533018447-63fcce2678e3](https://images.unsplash.com/photo-1539533018447-63fcce2678e3) | Tailored neutral outerwear |
| shirt.jpg | [photo-1598554747436-c9293d6a588f](https://images.unsplash.com/photo-1598554747436-c9293d6a588f) | Relaxed blue denim jeans |
| bag.jpg | [photo-1548036328-c9fa89d128fa](https://images.unsplash.com/photo-1548036328-c9fa89d128fa) | Leather shoulder bag |
| jewelry.jpg | [photo-1617038260897-41a1f14a8ca0](https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0) | Gold jewelry with warm sculptural details |
| necklace.jpg | [photo-1599643477877-530eb83abc8e](https://images.unsplash.com/photo-1599643477877-530eb83abc8e) | Emerald-colored pendant necklace |
| ring.jpg | [photo-1605100804763-247f67b3557e](https://images.unsplash.com/photo-1605100804763-247f67b3557e) | Solitaire ring with a delicate setting |
| earrings.jpg | [photo-1535632066927-ab7c9ab60908](https://images.unsplash.com/photo-1535632066927-ab7c9ab60908) | Gemstone drop earrings |
| running.jpg | [photo-1461896836934-ffe607ba8211](https://images.unsplash.com/photo-1461896836934-ffe607ba8211) | Athletes running outdoors |
| shoe.jpg | [photo-1542291026-7eec264c27ff](https://images.unsplash.com/photo-1542291026-7eec264c27ff) | Red performance running shoe |
| trainer.jpg | [photo-1549298916-b41d501d3772](https://images.unsplash.com/photo-1549298916-b41d501d3772) | Suede everyday trainers |
| pack.jpg | [photo-1553062407-98eeb64c6a62](https://images.unsplash.com/photo-1553062407-98eeb64c6a62) | Outdoor day pack |
