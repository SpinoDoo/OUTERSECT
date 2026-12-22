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
    colour: "Washed black",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#b9b4a8",
    line: "Eight strikes fall short. The ninth lands.",
    story:
      "A storm drops nine bolts on one person sitting still. Eight fall short. The ninth, in red, lands, and they don’t move.",
    front: "Black hoodie, front: a small chest mark of eight pale lines and one red bolt",
    back: "Black hoodie, back: a cloud of ringed circles drops nine bolts, the red one reaching a seated figure",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Hood with drawcord, front pocket"],
  },
  {
    id: "open-channels",
    name: "Open Channels",
    type: "T-shirt",
    price: 35,
    colour: "Bone",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#c4351f",
    line: "A body drawn only from its energy.",
    story:
      "No outline, no face, only the paths that energy takes through a body at rest, and the core lit at the centre.",
    front: "Bone T-shirt, front: three linked circles on the chest, the lowest filled red",
    back: "Bone T-shirt, back: a seated figure made of parallel black lines with a red core",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
  {
    id: "empty-shell",
    name: "Empty Shell",
    type: "T-shirt",
    price: 35,
    colour: "Dark pine",
    sizes: ["S", "M", "L", "XL", "XXL"],
    field: "#b9cbb6",
    line: "The old body, left behind.",
    story:
      "A cicada climbs out of its own skin and leaves it on the tree. This is the skin, split down the back with light still inside.",
    front: "Dark green T-shirt, front: a small pale cicada on the chest",
    back: "Dark green T-shirt, back: a large pale cicada shell with a gold split down the middle",
    details: ["Large print on the back", "Small embroidered mark on the chest", "Crew neck, short sleeves"],
  },
];
