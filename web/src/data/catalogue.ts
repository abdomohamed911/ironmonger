/**
 * Sample catalogue for the shop. Names, prices and descriptions are written by
 * hand rather than generated, so the storefront reads like a real small shop
 * instead of a placeholder list. The API seeds its own, larger catalogue.
 */

export const CATEGORIES = ["Kitchen", "Desk", "Bags", "Outdoors"] as const;

export type Category = (typeof CATEGORIES)[number];

export type ArtKey =
  | "skillet"
  | "knife"
  | "pourOver"
  | "board"
  | "mug"
  | "towel"
  | "riser"
  | "lamp"
  | "notebook"
  | "mat"
  | "pencil"
  | "tote"
  | "wallet"
  | "duffel"
  | "blanket"
  | "rucksack"
  | "stool"
  | "cup";

export interface ColourOption {
  name: string;
  hex: string;
}

export interface SizeOption {
  name: string;
  priceDelta: number;
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
}

export type Badge = "bestseller" | "sale" | "new" | "low-stock";

export interface CatalogueItem {
  slug: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  art: ArtKey;
  stock: number;
  tags: string[];
  material: string;
  colours: ColourOption[];
  sizes: SizeOption[];
  reviews: Review[];
  /** What the item sold for before the current price, when it is on offer. */
  compareAtPrice?: number;
  badge?: Badge;
}

const INK: ColourOption = { name: "Ink", hex: "#26262a" };
const CREAM: ColourOption = { name: "Cream", hex: "#e7dfcd" };
const WALNUT: ColourOption = { name: "Walnut", hex: "#6b4a33" };
const OAK: ColourOption = { name: "Oak", hex: "#b08a5a" };
const BRASS: ColourOption = { name: "Brass", hex: "#b08d57" };
const RUST: ColourOption = { name: "Rust", hex: "#9b4a2b" };
const OLIVE: ColourOption = { name: "Olive", hex: "#5c6144" };
const CHARCOAL: ColourOption = { name: "Charcoal", hex: "#3b3d40" };
const NATURAL: ColourOption = { name: "Natural", hex: "#d9cfba" };
const TAN: ColourOption = { name: "Tan", hex: "#a97c50" };
const CRIMSON: ColourOption = { name: "Crimson", hex: "#c2202c" };
const NAVY: ColourOption = { name: "Navy", hex: "#1f3350" };
const WHITE: ColourOption = { name: "White", hex: "#ececeb" };
const YELLOW: ColourOption = { name: "Yellow", hex: "#e8b62c" };

export const CATALOGUE: CatalogueItem[] = [
  {
    slug: "no-4-cast-iron-skillet",
    name: "No. 4 Cast Iron Skillet",
    description:
      "Ten-inch cooking surface, cast in one piece with a helper handle. Pre-seasoned with flaxseed oil.",
    price: 68,
    category: "Kitchen",
    art: "skillet",
    stock: 14,
    tags: ["cast iron", "10 in", "oven safe"],
    material: "Cast iron",
    colours: [INK, CREAM],
    sizes: [{ name: "8 in", priceDelta: -12 }, { name: "10 in", priceDelta: 0 }, { name: "12 in", priceDelta: 16 }],
    reviews: [
      { author: "Omar H.", rating: 5, date: "2026-11-02", title: "Weeknight workhorse", body: "Heavy in the right way. Two rounds of seasoning and eggs slide." },
      { author: "Nadia S.", rating: 4, date: "2026-10-19", title: "Handle gets hot", body: "Cooks evenly on the hob and in the oven. Use a cloth on the handle." },
    ],
  },
  {
    slug: "carbon-steel-chef-knife",
    name: "Carbon Steel Chef Knife",
    description: "Eight-inch blade in AUS-10 steel at 58 HRC, full tang, pakkawood handle.",
    price: 96,
    category: "Kitchen",
    art: "knife",
    stock: 9,
    tags: ["8 in", "full tang", "hand wash"],
    material: "AUS-10 steel, pakkawood",
    colours: [WALNUT, INK],
    sizes: [{ name: "6 in", priceDelta: -18 }, { name: "8 in", priceDelta: 0 }, { name: "10 in", priceDelta: 24 }],
    reviews: [
      { author: "Yusuf A.", rating: 5, date: "2026-11-08", title: "Holds an edge", body: "Sharpened it once in two months of daily cooking. Balanced at the bolster." },
      { author: "Clara M.", rating: 4, date: "2026-09-30", title: "Heavier than expected", body: "Cuts cleanly, but I reach for the 6 inch on onions." },
    ],
  },
  {
    slug: "stoneware-pour-over-set",
    name: "Stoneware Pour-Over Set",
    description: "Matte ceramic dripper over a 600 ml glass carafe. Takes a standard #2 paper filter.",
    price: 54,
    category: "Kitchen",
    art: "pourOver",
    stock: 11,
    tags: ["600 ml", "#2 filter", "dishwasher safe"],
    material: "Ceramic and glass",
    colours: [CREAM, CHARCOAL],
    sizes: [{ name: "400 ml", priceDelta: -8 }, { name: "600 ml", priceDelta: 0 }],
    reviews: [
      { author: "Hana K.", rating: 5, date: "2026-10-27", title: "Even extraction", body: "The ribs inside the dripper keep the filter off the wall and the brew is consistent." },
      { author: "Tomas R.", rating: 4, date: "2026-09-22", title: "Carafe is heavy", body: "Good heat retention. Rinse it first or the first cup is cool." },
    ],
  },
  {
    slug: "walnut-cutting-board",
    name: "Walnut Cutting Board",
    description:
      "End-grain walnut paddle board, 40 by 28 cm, with a cut-out handle and a rounded edge for scooping.",
    price: 72,
    category: "Kitchen",
    art: "board",
    stock: 6,
    tags: ["end grain", "40 x 28 cm", "oil monthly"],
    material: "End-grain walnut",
    colours: [WALNUT],
    sizes: [{ name: "Small, 30 x 22 cm", priceDelta: -18 }, { name: "Medium, 40 x 28 cm", priceDelta: 0 }, { name: "Large, 50 x 35 cm", priceDelta: 26 }],
    reviews: [
      { author: "Sara E.", rating: 5, date: "2026-11-11", title: "Kind to knives", body: "End grain does not dull the edge. Oiled it once and it has stayed dark." },
      { author: "Peter L.", rating: 4, date: "2026-10-04", title: "Needs care", body: "Beautiful board, but it has to be dried upright or it cups." },
    ],
  },
  {
    slug: "enamel-mug",
    name: "Enamel Mug",
    description:
      "350 ml, enamel over steel, so it can go from the hob to the fire. The rim chips with use; that is expected.",
    price: 18,
    category: "Kitchen",
    art: "mug",
    stock: 40,
    tags: ["350 ml", "enamel", "camp safe"],
    material: "Enamel over steel",
    colours: [CREAM, INK, RUST],
    sizes: [{ name: "350 ml", priceDelta: 0 }, { name: "500 ml", priceDelta: 5 }],
    reviews: [
      { author: "Mariam T.", rating: 5, date: "2026-11-15", title: "Lives in my bag", body: "Chipped at the rim in week one, exactly as the listing says. Still going." },
      { author: "Jonas B.", rating: 4, date: "2026-10-08", title: "Thin walls", body: "Coffee cools quickly, which suits me. Handle is small for big hands." },
    ],
  },
  {
    slug: "linen-tea-towels",
    name: "Linen Tea Towels, pair",
    description:
      "Two towels in stonewashed European linen, 50 by 70 cm. They get softer with each wash.",
    price: 26,
    category: "Kitchen",
    art: "towel",
    stock: 22,
    tags: ["set of 2", "100% linen", "50 x 70 cm"],
    material: "Stonewashed linen",
    colours: [NATURAL, CHARCOAL, OLIVE],
    sizes: [{ name: "Pair", priceDelta: 0 }, { name: "Set of four", priceDelta: 18 }],
    reviews: [
      { author: "Iman F.", rating: 5, date: "2026-10-21", title: "Actually dries", body: "Linen does the job cotton leaves wet. Softer after three washes." },
      { author: "Ruth D.", rating: 4, date: "2026-09-12", title: "Creases", body: "No ironing in this house, so it stays crumpled. Fine by me." },
    ],
  },
  {
    slug: "oak-monitor-riser",
    name: "Aluminium Laptop Riser",
    description:
      "White powder-coated aluminium, 25 by 22 cm, holding a laptop at a fixed angle so the screen sits nearer eye level. The frame is open underneath, so a keyboard still fits on the desk, and the feet are rubber-padded.",
    price: 88,
    category: "Desk",
    art: "riser",
    stock: 8,
    tags: ["aluminium", "25 x 22 cm", "fixed angle"],
    material: "White powder-coated aluminium",
    colours: [WHITE, CHARCOAL],
    sizes: [{ name: "Standard", priceDelta: 0 }, { name: "Wide, 28 cm", priceDelta: 10 }],
    reviews: [
      { author: "Karim S.", rating: 5, date: "2026-11-05", title: "Screen at eye level", body: "Shoulders stopped aching in a week. My keyboard slides under the frame." },
      { author: "Lena P.", rating: 4, date: "2026-10-15", title: "Light, not heavy", body: "Aluminium, so it shifts if you knock it. The rubber feet keep it still in normal use." },
    ],
  },
  {
    slug: "brass-desk-lamp",
    name: "Brass Desk Lamp",
    description:
      "Patinated brass with a tilted shade and a braided cord. E27 socket, bulb not included.",
    price: 132,
    category: "Desk",
    art: "lamp",
    stock: 4,
    tags: ["brass", "E27", "inline switch"],
    material: "Patinated brass",
    colours: [BRASS, INK],
    sizes: [{ name: "Small", priceDelta: -18 }, { name: "Medium", priceDelta: 0 }],
    reviews: [
      { author: "Adel M.", rating: 5, date: "2026-11-09", title: "Warm pool of light", body: "Brass has darkened nicely. The switch is where your hand expects it." },
      { author: "Sofia G.", rating: 4, date: "2026-09-25", title: "Bulb not included", body: "Worth knowing: buy an E27 bulb with it. Shade throws light to one side." },
    ],
  },
  {
    slug: "grid-notebook-a5",
    name: "Grid Notebook, A5",
    description: "192 pages of 100 gsm grid paper, sewn so it opens flat.",
    price: 16,
    category: "Desk",
    art: "notebook",
    stock: 31,
    tags: ["A5", "grid", "192 pages"],
    material: "100 gsm paper",
    colours: [INK, RUST, OLIVE],
    sizes: [{ name: "A6", priceDelta: -4 }, { name: "A5", priceDelta: 0 }, { name: "A4", priceDelta: 7 }],
    reviews: [
      { author: "Nour A.", rating: 5, date: "2026-11-13", title: "Opens flat", body: "Sewn binding means no fight to keep the page open. Paper takes fountain ink." },
      { author: "Dana W.", rating: 4, date: "2026-10-01", title: "Dots are faint", body: "Subtle grid, which I like, but not for anyone who needs strong guides." },
    ],
  },
  {
    slug: "felt-desk-mat",
    name: "Felt Desk Mat",
    description:
      "Five-millimetre wool felt, 80 by 40 cm, with a stitched edge. Dampens keyboard noise.",
    price: 44,
    category: "Desk",
    art: "mat",
    stock: 17,
    tags: ["wool felt", "80 x 40 cm", "stitched edge"],
    material: "Wool felt",
    colours: [CHARCOAL, NATURAL, OLIVE],
    sizes: [{ name: "60 x 35 cm", priceDelta: -8 }, { name: "80 x 40 cm", priceDelta: 0 }],
    reviews: [
      { author: "Bilal K.", rating: 5, date: "2026-11-07", title: "Quiet keyboard", body: "Took the clatter out of a mechanical board. Edge stitching has held." },
      { author: "Emma C.", rating: 4, date: "2026-09-18", title: "Collects dust", body: "Wool grabs every crumb. Shake it out weekly and it looks new." },
    ],
  },
  {
    slug: "mechanical-pencil-05",
    name: "Cedar Pencil Set",
    description:
      "Yellow lacquered cedar pencils with graphite cores and pink erasers, sharpened and ready. The paint is matte, so it grips rather than slides.",
    price: 22,
    category: "Desk",
    art: "pencil",
    stock: 25,
    tags: ["cedar", "sharpened", "eraser tipped"],
    material: "Lacquered cedar",
    colours: [YELLOW, CREAM],
    sizes: [{ name: "Set of six", priceDelta: 0 }, { name: "Set of twelve", priceDelta: 8 }],
    reviews: [
      { author: "Hassan R.", rating: 5, date: "2026-10-30", title: "Sharpens cleanly", body: "The cedar takes a point without crumbling, which the cheap ones never do." },
      { author: "Ivy N.", rating: 4, date: "2026-09-14", title: "Eraser is soft", body: "Lovely to draw with. The eraser wears down faster than the pencil." },
    ],
  },
  {
    slug: "waxed-canvas-tote",
    name: "Waxed Canvas Tote",
    description:
      "18 oz waxed canvas with bridle leather handles and a riveted base, 38 by 34 cm.",
    price: 110,
    category: "Bags",
    art: "tote",
    stock: 7,
    tags: ["18 oz canvas", "leather handles", "38 x 34 cm"],
    material: "18 oz waxed canvas",
    colours: [OLIVE, CHARCOAL, TAN],
    sizes: [{ name: "Standard", priceDelta: 0 }, { name: "Large", priceDelta: 22 }],
    reviews: [
      { author: "Mona S.", rating: 5, date: "2026-11-12", title: "Takes a laptop and lunch", body: "Stiff at first, softens into shape. Rain beads off it." },
      { author: "Gareth T.", rating: 4, date: "2026-10-06", title: "No inner pocket", body: "Wax marks the first week. After that it is a good bag." },
    ],
  },
  {
    slug: "leather-card-wallet",
    name: "Leather Card Wallet",
    description:
      "Vegetable-tanned leather card holder with stitched edges and an embossed maker mark. Takes a stack of cards and a folded note. Darkens with handling.",
    price: 64,
    category: "Bags",
    art: "wallet",
    stock: 13,
    tags: ["veg-tanned", "4 slots", "saddle-stitched"],
    material: "Vegetable-tanned leather",
    colours: [TAN, INK],
    sizes: [{ name: "Four slots", priceDelta: 0 }, { name: "Six slots", priceDelta: 9 }],
    reviews: [
      { author: "Layla H.", rating: 5, date: "2026-11-03", title: "Slim", body: "Four cards and a note, no bulk in a front pocket. Tan has gone honey coloured." },
      { author: "Owen F.", rating: 4, date: "2026-09-29", title: "Stiff at first", body: "Took two weeks to give. Stitching is even." },
    ],
  },
  {
    slug: "weekender-duffel",
    name: "Weekender Duffel",
    description:
      "45 litre duffel in waxed canvas with webbing straps and a grab handle, zipped across the top.",
    price: 195,
    category: "Bags",
    art: "duffel",
    stock: 2,
    tags: ["45 l", "waxed canvas", "shoulder strap"],
    material: "Waxed canvas, webbing trim",
    colours: [CRIMSON, NAVY],
    sizes: [{ name: "35 l", priceDelta: -25 }, { name: "45 l", priceDelta: 0 }],
    reviews: [
      { author: "Rami D.", rating: 5, date: "2026-11-10", title: "Cabin sized at 45 l", body: "Two nights of clothes fit with room for shoes. Strap is comfortable." },
      { author: "Ana V.", rating: 4, date: "2026-10-12", title: "Heavy empty", body: "Built like a tent, which is the point, but it weighs before you pack." },
    ],
  },
  {
    slug: "wool-camp-blanket",
    name: "Wool Camp Blanket",
    description:
      "Recycled wool in an oatmeal knit, 200 by 140 cm. Heavy enough to sit on.",
    price: 124,
    category: "Outdoors",
    art: "blanket",
    stock: 5,
    tags: ["200 x 140 cm", "recycled wool", "whipstitched"],
    material: "Recycled wool",
    colours: [CHARCOAL, RUST, NATURAL],
    sizes: [{ name: "140 x 100 cm", priceDelta: -30 }, { name: "200 x 140 cm", priceDelta: 0 }],
    reviews: [
      { author: "Tarek B.", rating: 5, date: "2026-11-14", title: "Warm on cold ground", body: "Sat on it in the desert at 4 degrees and stayed warm through the night." },
      { author: "Hilde J.", rating: 4, date: "2026-09-20", title: "Itchy against skin", body: "Fine over clothes or as a layer. Sheds a little at first." },
    ],
  },
  {
    slug: "canvas-rucksack",
    name: "Canvas Rucksack",
    description:
      "30 litre rucksack in waxed canvas with leather straps and a buckled flap.",
    price: 148,
    category: "Outdoors",
    art: "rucksack",
    stock: 6,
    tags: ["30 l", "waxed canvas", "padded back"],
    material: "Waxed canvas",
    colours: [OLIVE, CHARCOAL],
    sizes: [{ name: "20 l", priceDelta: -20 }, { name: "30 l", priceDelta: 0 }],
    reviews: [
      { author: "Samir E.", rating: 5, date: "2026-11-06", title: "Carries well", body: "Padded back does its job on a long walk. Flap keeps rain out." },
      { author: "Kate O.", rating: 4, date: "2026-10-02", title: "Few compartments", body: "One big space plus two pockets. Packing cubes help." },
    ],
  },
  {
    slug: "folding-camp-stool",
    name: "Folding Camp Stool",
    description: "Powder-coated steel frame with a canvas seat, 32 cm high, folding flat for the car boot.",
    price: 58,
    category: "Outdoors",
    art: "stool",
    stock: 0,
    tags: ["ash frame", "32 cm", "folds flat"],
    material: "Steel and canvas",
    colours: [NATURAL, OLIVE],
    sizes: [{ name: "One", priceDelta: 0 }, { name: "Pair", priceDelta: 46 }],
    reviews: [
      { author: "Yara L.", rating: 4, date: "2026-10-25", title: "Folds flat", body: "Slides behind a car seat. Not for long dinners, but fine for a fire." },
      { author: "Miles A.", rating: 4, date: "2026-09-16", title: "Light but stable", body: "Held 95 kg without complaint on soft ground." },
    ],
  },
  {
    slug: "enamel-camp-cup",
    name: "Enamel Camp Cup",
    description: "300 ml enamel cup with a rolled rim. Weighs 140 g.",
    price: 14,
    category: "Outdoors",
    art: "cup",
    stock: 45,
    tags: ["300 ml", "enamel", "140 g"],
    material: "Enamel over steel",
    colours: [CREAM, INK, RUST],
    sizes: [{ name: "300 ml", priceDelta: 0 }, { name: "450 ml", priceDelta: 4 }],
    reviews: [
      { author: "Ziad N.", rating: 5, date: "2026-11-04", title: "Weighs nothing", body: "Packed for a week of hiking and forgot it was there." },
      { author: "Rana K.", rating: 4, date: "2026-09-27", title: "Hot rim", body: "No handle, so mind your fingers. Chips like the mug does." },
    ],
  },
];

/**
 * Offer prices and shelf badges, picked item by item. Kept in one place so the
 * catalogue above stays readable, and applied once at import time.
 */
const DEALS: Record<string, { compareAtPrice?: number; badge?: Badge }> = {
  "no-4-cast-iron-skillet": { compareAtPrice: 84, badge: "bestseller" },
  "carbon-steel-chef-knife": { compareAtPrice: 120, badge: "sale" },
  "stoneware-pour-over-set": { badge: "new" },
  "walnut-cutting-board": { compareAtPrice: 90 },
  "enamel-mug": { badge: "bestseller" },
  "linen-tea-towels-pair": { compareAtPrice: 34 },
  "oak-monitor-riser": { badge: "low-stock" },
  "brass-desk-lamp": { compareAtPrice: 160, badge: "sale" },
  "grid-notebook-a5": { badge: "new" },
  "felt-desk-mat": { compareAtPrice: 56 },
  "mechanical-pencil-05-mm": { badge: "bestseller" },
  "waxed-canvas-tote": { compareAtPrice: 138 },
  "bridle-leather-wallet": { badge: "bestseller" },
  "weekender-duffel": { compareAtPrice: 168, badge: "sale" },
  "merino-wool-blanket": { badge: "low-stock" },
  "waxed-canvas-rucksack": { compareAtPrice: 108 },
  "ash-folding-stool": { badge: "new" },
  "enamel-tumbler": { compareAtPrice: 22 },
};

for (const item of CATALOGUE) {
  const deal = DEALS[item.slug];
  if (deal) Object.assign(item, deal);
}
