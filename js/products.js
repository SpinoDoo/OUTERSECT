// Everything you sell is listed here. To swap a product, change its entry and
// put its pictures in /img as <id>-front.webp, <id>-back.webp (1500 x 2000)
// and <id>-front-750.webp, <id>-back-750.webp (750 x 1000).

export const SHOP = {
  currency: "EUR",
  ordersOpen: false, // the bag works, but checkout only explains that orders are closed
};

export const PRODUCTS = [
  {
    id: "ninth-bolt",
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
];
