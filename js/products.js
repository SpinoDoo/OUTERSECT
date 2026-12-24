// Everything you sell is listed here. To swap a product, change its entry and
// put its pictures in /img as <id>-front.webp, <id>-back.webp (1500 x 2000)
// and <id>-front-750.webp, <id>-back-750.webp (750 x 1000).
// Entries with wide: true use 1500 x 1200 and 750 x 600 pictures instead.
// A bundle lists the products it contains in "includes" and has its own price.

export const SHOP = {
  currency: "EUR",
  ordersOpen: false, // the bag works, but checkout only explains that orders are closed
};

const BRIEFS = {
  collection: "seals",
  type: "Boxer briefs",
  price: 39,
  colour: "Black and jade",
  sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
  wide: true,
};

export const PRODUCTS = [
  {
    id: "ninth-bolt",
    collection: "drop",
    name: "Ninth Bolt",
    type: "Hoodie",
    price: 65,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    line: "Eight strikes fall short. The ninth lands.",
    story:
      "A storm drops nine bolts on one person sitting still. Eight fall short. The ninth, in gold, lands, and they don’t move.",
    front: "Black hoodie on a hanger, front: a small chest mark of eight silver lines and one gold bolt",
    back: "Black hoodie on a hanger, back: a silver cloud drops nine bolts, the gold one reaching a seated figure in jade",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Hood and front pocket"],
  },
  {
    id: "open-channels",
    collection: "drop",
    name: "Open Channels",
    type: "T-shirt",
    price: 35,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    line: "A body drawn only from its energy.",
    story:
      "No outline, no face, only the paths that energy takes through a body at rest. The core is lit gold inside jade rings.",
    front: "Black T-shirt on a hanger, front: three small linked circles on the chest, the lowest in jade and gold",
    back: "Black T-shirt on a hanger, back: a seated figure made of parallel silver lines, with a gold core inside jade rings",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
  {
    id: "empty-shell",
    collection: "drop",
    name: "Empty Shell",
    type: "T-shirt",
    price: 35,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    line: "The old body, left behind.",
    story:
      "A cicada climbs out of its own skin and leaves it on the tree. This is the skin, split down the back with light still inside.",
    front: "Black T-shirt on a hanger, front: a small silver cicada on the chest",
    back: "Black T-shirt on a hanger, back: a large silver cicada shell with jade wing veins and a gold split down the middle",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
  {
    ...BRIEFS,
    id: "four-seals",
    name: "Four Seals",
    type: "Bundle of 4 boxer briefs",
    price: 129,
    includes: ["outer-gate", "nine-seals", "sealed-shut", "raw-jade"],
    line: "All four pairs, one size.",
    story: "One of each: Outer Gate, Nine Seals, Sealed Shut and Raw Jade, all in the size you choose.",
    front: "Four pairs of black and jade boxer briefs laid flat, fronts",
    back: "Four pairs of black and jade boxer briefs laid flat, backs",
    details: ["One pair of each design", "All four in the same size", "Stretch fabric, 96% polyester"],
  },
  {
    ...BRIEFS,
    id: "outer-gate",
    name: "Outer Gate",
    line: "The seal of the lowest rank.",
    story: "A jade seal on the leg and a full sealing ring across the back. The characters read “outer gate”, the old name for the outer sect.",
    front: "Black boxer briefs with a jade waistband, front: a jade seal with two characters on one leg",
    back: "Black boxer briefs with a jade waistband, back: a jade seal inside a large ring with eight trigrams",
    details: ["Jade waistband with a gold line", "Large print on the back", "Stretch fabric, 96% polyester"],
  },
  {
    ...BRIEFS,
    id: "nine-seals",
    name: "Nine Seals",
    line: "Nine marks, one in gold.",
    story: "Nine small picture seals repeat all over: mountain, water, lightning and more. On each side, a single one is stamped in gold.",
    front: "Black boxer briefs, front: rows of small jade picture seals with one in gold, and a plain black front panel",
    back: "Black boxer briefs, back: rows of small jade picture seals with one in gold",
    details: ["All-over print", "Black waistband with a jade line", "Stretch fabric, 96% polyester"],
  },
  {
    ...BRIEFS,
    id: "sealed-shut",
    name: "Sealed Shut",
    line: "Do not open.",
    story: "Paper talismans keep things locked away. One runs down the leg, and two cross over the back. The character on them means “to seal”.",
    front: "Black boxer briefs, front: a jade talisman strip down one leg",
    back: "Black boxer briefs, back: two jade talisman strips crossed in an X",
    details: ["Large print on the back", "Black waistband with a gold line", "Stretch fabric, 96% polyester"],
  },
  {
    ...BRIEFS,
    id: "raw-jade",
    name: "Raw Jade",
    line: "Uncut, unpolished.",
    story: "The stone before anyone carves it, veined and uneven, with one small gold seal to say whose it is.",
    front: "Jade stone patterned boxer briefs, front: black front panel and a small gold seal on one leg",
    back: "Jade stone patterned boxer briefs, back: a small gold seal on one side",
    details: ["All-over stone print", "Black waistband and front panel", "Stretch fabric, 96% polyester"],
  },
];
