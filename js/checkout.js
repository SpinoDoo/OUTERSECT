import { readBag, saveBag, find } from "./shop.js";
import { COUNTRIES } from "./countries.js";
import { $, api, onSubmit, el, euro, country, itemList } from "./api.js";

const form = $("#order");
form.elements.country.append(...COUNTRIES.map((c) => el("option", { value: c }, country(c))).sort((a, b) => a.text.localeCompare(b.text)));

function draw() {
  const items = readBag().map((l) => ({ ...find(l.id), ...l }));
  $("#summary").replaceChildren(
    ...(items.length
      ? [itemList(items), el("p", {}, el("b", {}, `Total ${euro(items.reduce((n, i) => n + i.qty * i.price, 0))}`), ", without delivery")]
      : [el("p", {}, "Your bag is empty."), el("a", { className: "button", href: "index.html#shop" }, "See the first drop")]),
  );
  form.hidden = !items.length;
}
draw();
addEventListener("bag", draw);

let id = crypto.randomUUID(); // the same for every retry, so one order can't be sent twice
addEventListener("bag", () => (id = crypto.randomUUID()));

let user = null;
api("me").then(
  (me) => {
    user = me.user;
    if (!user) return;
    form.elements.name.value ||= user.name;
    form.elements.email.value = user.email;
    form.elements.email.readOnly = true;
    $("#as-guest").hidden = true;
  },
  () => {},
);

onSubmit(form, async ({ name, email, country, note, website }) => {
  const items = readBag().map(({ id, size, qty }) => ({ id, size, qty }));
  const { ref } = await api("order", { id, name, email, country, note, website, items });
  saveBag([]);
  $("#checkout-page").replaceChildren(
    el("h1", { tabIndex: -1 }, "Request sent"),
    el("p", {}, "Your number is ", el("b", {}, ref), ". Nothing was charged. We’ll reply by email to tell you if we can make it, the delivery cost and how to pay."),
    user ? el("a", { className: "button", href: "account.html" }, "See your requests") : el("a", { className: "button", href: "index.html" }, "Back to the shop"),
  );
  $("#checkout-page h1").focus();
});
