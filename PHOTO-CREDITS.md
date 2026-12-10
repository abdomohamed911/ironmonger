# Photo credits

Every photograph in the catalogue comes from Pexels and is used under the Pexels
licence, which allows free commercial use with no payment and no attribution
requirement. Attribution is not required; it is given here anyway.

The licence on https://www.pexels.com/license/ says, in its own words: "All photos
and videos on Pexels are free to use. Attribution is not required. Giving credit to
the photographer or Pexels is not necessary but always appreciated. You can modify
the photos and videos from Pexels."

Each row names the piece, the file in `web/src/assets/photos/`, the photographer,
and the page the licence was checked on.

| Piece | File | Photographer | Licence checked at |
| --- | --- | --- | --- |
| No. 4 Cast Iron Skillet | `web/src/assets/photos/crop/skillet.jpg` | Klaus Nielsen | https://www.pexels.com/photo/6294377/ |
| Carbon Steel Chef Knife | `web/src/assets/photos/crop/knife.jpg` | kaboompics | https://www.pexels.com/photo/4226864/ |
| Stoneware Pour-Over Set | `web/src/assets/photos/crop/pourOver.jpg` | Anna Tukhfatullina Food Photographer/Stylist | https://www.pexels.com/photo/2616164/ |
| Walnut Cutting Board | `web/src/assets/photos/crop/board.jpg` | kaboompics | https://www.pexels.com/photo/4397795/ |
| Enamel Mug | `web/src/assets/photos/crop/mug.jpg` | Mr. Mockup | https://www.pexels.com/photo/12024967/ |
| Linen Tea Towels, pair | `web/src/assets/photos/crop/towel.jpg` | Tima Miroshnichenko | https://www.pexels.com/photo/4805238/ |
| Oak Monitor Riser | `web/src/assets/photos/crop/riser.jpg` | minhphuc .workspace | https://www.pexels.com/photo/28228019/ |
| Brass Desk Lamp | `web/src/assets/photos/crop/lamp.jpg` | Tatyana Doloman | https://www.pexels.com/photo/30752778/ |
| Grid Notebook, A5 | `web/src/assets/photos/crop/notebook.jpg` | PNW Production | https://www.pexels.com/photo/8250886/ |
| Felt Desk Mat | `web/src/assets/photos/crop/mat.jpg` | minhphuc .workspace | https://www.pexels.com/photo/28228014/ |
| Mechanical Pencil, 0.5 mm | `web/src/assets/photos/crop/pencil.jpg` | Soc Nang Dong | https://www.pexels.com/photo/34511907/ |
| Waxed Canvas Tote | `web/src/assets/photos/crop/tote.jpg` | Michael Burrows | https://www.pexels.com/photo/7129196/ |
| Leather Card Wallet | `web/src/assets/photos/crop/wallet.jpg` | Gül Işık | https://www.pexels.com/photo/27467367/ |
| Weekender Duffel | `web/src/assets/photos/crop/duffel.jpg` | Erik Mclean | https://www.pexels.com/photo/5120082/ |
| Wool Camp Blanket | `web/src/assets/photos/crop/blanket.jpg` | qiana zhang | https://www.pexels.com/photo/11125918/ |
| Canvas Rucksack | `web/src/assets/photos/crop/rucksack.jpg` | Ivan S | https://www.pexels.com/photo/9630186/ |
| Folding Camp Stool | `web/src/assets/photos/crop/stool.jpg` | Yusron El Jihan | https://www.pexels.com/photo/10513798/ |
| Enamel Camp Cup | `web/src/assets/photos/crop/cup.jpg` | Andrzej Gdula | https://www.pexels.com/photo/12037258/ |

## Switching back to the illustrated set

`web/src/data/renders.ts` holds one switch:

```ts
export const CATALOGUE_ART: "photos" | "renders" = "photos";
```

Set it to `"renders"` to put the drawn set back across every product card, the
product page and the buyer photos, with no other change. Both sets stay in the
repository either way.

## How the files were prepared

Each photo was downloaded at 1200px wide from `images.pexels.com`, centre-cropped
to a 4:5 frame at 900 x 1125, and saved at JPEG quality 88, so every tile in the
catalogue shares one crop ratio and one background treatment. Nothing is
stretched.
