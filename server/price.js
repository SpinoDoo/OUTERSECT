import { PRODUCTS } from "../js/products.js";

// Works out the order from our own price list. Prices sent by a browser are never used.
export function priceItems(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 100) return null;
  const items = [];
  for (const l of lines) {
    const p = PRODUCTS.find((p) => p.id === l?.id);
    if (!p || !p.sizes.includes(l.size) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 10) return null;
    items.push({ id: p.id, name: p.name, type: p.type, size: l.size, qty: l.qty, price: p.price });
  }
  return { items, total: Math.round(items.reduce((n, i) => n + i.qty * i.price * 100, 0)) / 100 };
}
