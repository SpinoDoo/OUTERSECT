import { SHOP, PRODUCTS } from "./products.js";

const KEY = "outer-sect-bag";
const MAX = 10;
const $ = (s, el = document) => el.querySelector(s);
const find = (id) => PRODUCTS.find((p) => p.id === id);
const money = (n) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: SHOP.currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
const link = (p) => `product.html?p=${p.id}`;
const picture = (p, side, sizes, extra = "") =>
  `<img src="img/${p.id}-${side}-560.webp" srcset="img/${p.id}-${side}-560.webp 560w, img/${p.id}-${side}.webp 1000w" sizes="${sizes}" width="1000" height="1000" alt="${p[side]}" ${extra}>`;

/* ---------- bag ---------- */

let memory = [];
function readBag() {
  let raw = memory;
  try {
    raw = JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {}
  if (!Array.isArray(raw)) return [];
  // Drop anything that is no longer sold.
  return raw.filter((l) => l && find(l.id)?.sizes.includes(l.size) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX);
}
function saveBag(bag) {
  memory = bag;
  try {
    localStorage.setItem(KEY, JSON.stringify(bag));
  } catch {}
  drawBag();
}
function setQty(id, size, change) {
  const bag = readBag();
  const line = bag.find((l) => l.id === id && l.size === size);
  if (line) line.qty = Math.min(MAX, line.qty + change);
  else if (change > 0) bag.push({ id, size, qty: change });
  saveBag(bag.filter((l) => l.qty > 0));
}

const dialog = document.createElement("dialog");
dialog.id = "bag";
dialog.setAttribute("aria-labelledby", "bag-title");
dialog.innerHTML = `
  <div class="bag-head"><h2 id="bag-title">Your bag</h2><button class="text" data-close>Close</button></div>
  <div id="bag-lines"></div>
  <div id="bag-foot"></div>`;
document.body.append(dialog);

function drawBag() {
  const bag = readBag();
  const count = bag.reduce((n, l) => n + l.qty, 0);
  const total = bag.reduce((n, l) => n + l.qty * find(l.id).price, 0);
  for (const el of document.querySelectorAll("[data-count]")) el.textContent = count;
  $("#bag-lines").innerHTML = bag.length
    ? bag
        .map((l) => {
          const p = find(l.id);
          const step = (d, label, sign, off) =>
            `<button data-step="${d}" data-id="${p.id}" data-size="${l.size}" aria-label="${label} ${p.name}, size ${l.size}" ${off ? "disabled" : ""}>${sign}</button>`;
          return `<div class="line">
            <a href="${link(p)}" style="background:${p.field}">${picture(p, "back", "96px")}</a>
            <div><b>${p.name}</b><span>${p.type}, size ${l.size}</span>
              <div class="qty">${step(-1, "Remove one", "−")}<span>${l.qty}</span>${step(1, "Add one", "+", l.qty >= MAX)}</div></div>
            <b>${money(p.price * l.qty)}</b></div>`;
        })
        .join("")
    : `<p class="empty">Nothing in here yet.</p><a class="button" href="index.html#shop" data-close>See the first drop</a>`;
  $("#bag-foot").innerHTML = bag.length
    ? `<p class="total"><span>Total</span><b>${money(total)}</b></p>
       <button class="button wide" id="checkout">Checkout</button>
       <p id="checkout-note" role="status"></p>`
    : "";
}

function openBag() {
  drawBag();
  if (!dialog.open) dialog.showModal();
}

document.addEventListener("click", (e) => {
  const t = e.target;
  if (t === dialog || t.closest("[data-close]")) dialog.close();
  if (t.closest("[data-bag]")) openBag();

  const step = t.closest("[data-step]");
  if (step) {
    const { id, size, step: d } = step.dataset;
    setQty(id, size, Number(d));
    // The list was redrawn, so put keyboard focus back where it was.
    const again = [...dialog.querySelectorAll("[data-step]")].find((b) => b.dataset.id === id && b.dataset.size === size && b.dataset.step === d && !b.disabled);
    (again ?? $("[data-close]", dialog)).focus();
  }

  const quick = t.closest("[data-quick]");
  if (quick) {
    setQty(quick.dataset.quick, quick.dataset.size, 1);
    openBag();
  }

  if (t.id === "checkout" && !SHOP.ordersOpen) {
    $("#checkout-note").textContent = "Orders aren’t open yet, so nothing has been ordered or charged. Your bag stays saved on this device.";
  }
});
addEventListener("storage", (e) => e.key === KEY && drawBag());

/* ---------- product cards ---------- */

const card = (p) => `
  <article class="card">
    <a class="shot" href="${link(p)}" style="background:${p.field}">
      ${picture(p, "back", "(max-width:700px) 92vw, 31vw", 'loading="lazy"')}
      ${picture(p, "front", "(max-width:700px) 92vw, 31vw", 'loading="lazy" class="alt" aria-hidden="true"')}
    </a>
    <div class="row"><h3><a href="${link(p)}">${p.name}</a></h3><b>${money(p.price)}</b></div>
    <p>${p.type}, ${p.colour.toLowerCase()}</p>
    <div class="sizes" role="group" aria-label="Add ${p.name} to your bag">
      ${p.sizes.map((s) => `<button data-quick="${p.id}" data-size="${s}" aria-label="Add size ${s}">${s}</button>`).join("")}
    </div>
  </article>`;

const grid = $("#products");
if (grid) grid.innerHTML = PRODUCTS.map(card).join("");

/* ---------- product page ---------- */

const main = $("#product");
if (main) {
  const p = find(new URLSearchParams(location.search).get("p"));
  if (!p) {
    main.innerHTML = `<section class="band plain"><h1>That piece isn’t here</h1><p>It may have been renamed or retired.</p><a class="button" href="index.html#shop">See the first drop</a></section>`;
  } else {
    document.title = `${p.name} ${p.type} | Outer Sect`;
    main.innerHTML = `
      <section class="piece">
        <div class="stage" style="background:${p.field}">
          <div id="view">${picture(p, "back", "(max-width:900px) 100vw, 58vw")}</div>
          <div class="sides" role="group" aria-label="Side shown">
            <button data-side="back" aria-pressed="true">Back</button><button data-side="front" aria-pressed="false">Front</button>
          </div>
        </div>
        <form class="buy">
          <h1>${p.name}</h1>
          <p class="price">${money(p.price)}</p>
          <p>${p.story}</p>
          <fieldset><legend>Size</legend><div class="sizes">
            ${p.sizes.map((s) => `<label><input type="radio" name="size" value="${s}" required><span>${s}</span></label>`).join("")}
          </div></fieldset>
          <button class="button wide">Add to bag</button>
          <ul><li>${p.type} in ${p.colour.toLowerCase()}</li>${p.details.map((d) => `<li>${d}</li>`).join("")}</ul>
          <p class="small">The pictures are drawings of the design. Photos of the real piece will replace them. <a href="info.html">Sizing, delivery and returns</a></p>
        </form>
      </section>
      <section class="band"><h2>Also in the first drop</h2><div class="grid two">${PRODUCTS.filter((o) => o !== p).map(card).join("")}</div></section>`;
    $(".sides").addEventListener("click", (e) => {
      const side = e.target.dataset.side;
      if (!side) return;
      $("#view").innerHTML = picture(p, side, "(max-width:900px) 100vw, 58vw");
      for (const b of e.currentTarget.children) b.setAttribute("aria-pressed", b.dataset.side === side);
    });
    $(".buy").addEventListener("submit", (e) => {
      e.preventDefault();
      setQty(p.id, new FormData(e.target).get("size"), 1);
      openBag();
    });
  }
}

drawBag();
