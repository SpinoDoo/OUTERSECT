// Everything you sell is listed here. To swap a product, change its entry and
// put its pictures in /img as <id>-front.webp, <id>-back.webp (1000 x 1000)
// and <id>-front-560.webp, <id>-back-560.webp (560 x 560).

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
    field: "#c4c8ca",
    line: "Eight strikes fall short. The ninth lands.",
    story:
      "A storm drops nine bolts on one person sitting still. Eight fall short. The ninth, in gold, lands, and they don’t move.",
    front: "Black hoodie, front: a small chest mark of eight silver lines and one gold bolt",
    back: "Black hoodie, back: a silver cloud drops nine bolts, the gold one reaching a seated figure in jade",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Hood with drawcord, front pocket"],
  },
  {
    id: "open-channels",
    name: "Open Channels",
    type: "T-shirt",
    price: 35,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#3f8f73",
    line: "A body drawn only from its energy.",
    story:
      "No outline, no face, only the paths that energy takes through a body at rest. The core is lit gold inside jade rings.",
    front: "Black T-shirt, front: three small linked circles on the chest, the lowest in jade and gold",
    back: "Black T-shirt, back: a seated figure made of parallel silver lines, with a gold core inside jade rings",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
  {
    id: "empty-shell",
    name: "Empty Shell",
    type: "T-shirt",
    price: 35,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#c2a14d",
    line: "The old body, left behind.",
    story:
      "A cicada climbs out of its own skin and leaves it on the tree. This is the skin, split down the back with light still inside.",
    front: "Black T-shirt, front: a small silver cicada on the chest",
    back: "Black T-shirt, back: a large silver cicada shell with jade wing veins and a gold split down the middle",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
];
