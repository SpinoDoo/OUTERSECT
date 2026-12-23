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
      "Nine fine lines fall towards one person sitting still. Eight stop short. The ninth, in gold, lands, and they don’t move.",
    front: "Black hoodie, front: a small gold bolt on the chest",
    back: "Black hoodie, back: eight silver lines and one gold bolt that reaches a small seated figure in jade",
    details: ["Fine-line print on the back", "Small embroidered mark on the chest", "Hood with drawcord, front pocket"],
  },
  {
    id: "open-channels",
    name: "Open Channels",
    type: "T-shirt",
    price: 35,
    colour: "Black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#3f8f73",
    line: "One line of energy, crown to core.",
    story:
      "No outline, no face, only the line that energy takes down the spine. Six gates in silver, and the core lit gold inside jade rings.",
    front: "Black T-shirt, front: a short silver line ending in a small jade ring on the chest",
    back: "Black T-shirt, back: a silver line down the spine with six small circles and a jade ringed core with a gold centre",
    details: ["Fine-line print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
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
      "A cicada climbs out of its own skin and leaves it on the tree. This is the skin, drawn in outline, split down the back with light still inside.",
    front: "Black T-shirt, front: a small cicada in silver line on the chest",
    back: "Black T-shirt, back: a cicada shell in fine silver and jade lines with a gold split down the middle",
    details: ["Fine-line print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
];
