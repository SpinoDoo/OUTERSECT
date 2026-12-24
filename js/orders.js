// The owner's page. Doesn't load the shop's code, only what it needs.
import { $, api, onSubmit, el, euro, day, country, itemList } from "./api.js";

const STATUS = { new: "New", accepted: "Accepted", done: "Done", declined: "Declined" };

async function load() {
  try {
    draw(await api("owner/orders", {}));
  } catch (err) {
    if (err.status !== 401) $("#owner-login [role=status]").textContent = err.message;
    $("#owner").hidden = true;
    $("#owner-login").hidden = false;
  }
}

function draw({ orders, customers }) {
  const waiting = orders.filter((o) => o.status === "new").length;
  document.title = `${waiting ? `(${waiting}) ` : ""}Orders | Outer Sect`;
  $("#counts").textContent = `${waiting} new, ${orders.length} in total, ${customers} registered customer${customers === 1 ? "" : "s"}`;
  $("#list").replaceChildren(...(orders.length ? orders.map(card) : [el("p", {}, "No order requests yet. They show up here as soon as someone sends one.")]));
  $("#owner-login").hidden = true;
  $("#owner").hidden = false;
}

function card(o) {
  const say = el("p", { role: "status" });
  const act = (run) => async () => {
    try {
      await run();
      await load();
    } catch (err) {
      say.textContent = err.message;
    }
  };
  const status = el("select", { ariaLabel: `Status of ${o.ref}` }, ...Object.entries(STATUS).map(([value, name]) => el("option", { value, selected: value === o.status }, name)));
  status.addEventListener("change", act(() => api("owner/status", { id: o.id, status: status.value })));

  // Deleting takes two clicks, so one slip can't remove an order.
  const remove = el("button", { className: "text" }, "Delete");
  remove.addEventListener("click", () => {
    if (remove.textContent === "Delete") return void (remove.textContent = "Click again to delete for good");
    act(() => api("owner/delete", { id: o.id }))();
  });

  const subject = encodeURIComponent(`Your Outer Sect request ${o.ref}`);
  return el("article", { className: "order" },
    el("h2", {}, `${o.ref}: ${euro(o.total)}`),
    el("p", {}, `${day(o.created)}, ${o.member ? "registered customer" : "guest"}`),
    itemList(o.items),
    el("p", {}, `${o.name}, ${country(o.country)}, `, el("a", { href: `mailto:${encodeURIComponent(o.email)}?subject=${subject}` }, o.email)),
    ...(o.note ? [el("p", { className: "note" }, o.note)] : []),
    el("div", { className: "actions" }, status, remove),
    say);
}

onSubmit($("#owner-login"), async ({ key, code }) => {
  await api("owner/login", { key: key.trim(), code: code.replace(/\s/g, "") });
  $("#owner-login").reset();
  await load();
});
onSubmit($("#owner-logout"), async () => {
  await api("owner/logout", {});
  $("#list").replaceChildren();
  await load();
});
onSubmit($("#reset-link"), async ({ email }) => {
  const r = await api("owner/reset", { email });
  $("#reset-result").replaceChildren(
    el("p", {}, `Email this link to ${r.email} and to no other address. It works once, for 24 hours:`),
    el("input", { value: r.link, readOnly: true, ariaLabel: "New password link" }),
  );
});

$("#refresh").addEventListener("click", load);
load();
