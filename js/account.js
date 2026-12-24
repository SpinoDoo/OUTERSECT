import "./shop.js";
import { $, api, passwordKey, checkNewPassword, onSubmit, el, euro, day, itemList } from "./api.js";

const STATUS = { new: "Sent, waiting for our reply", accepted: "Accepted", done: "Done", declined: "Declined" };
const show = (id) => {
  for (const s of document.querySelectorAll("[data-view]")) s.hidden = s.id !== id;
};
let me;

async function load() {
  const { user, orders } = await api("me");
  me = user;
  if (!user) return show("signed-out");
  $("#hello").textContent = `Signed in as ${user.email}`;
  $("#orders").replaceChildren(
    ...(orders.length
      ? orders.map((o) => el("article", { className: "order" }, el("h3", {}, o.ref), el("p", {}, `${day(o.created)}. ${STATUS[o.status]}.`), itemList(o.items), el("p", {}, el("b", {}, euro(o.total)))))
      : [el("p", {}, "No order requests yet.")]),
  );
  show("signed-in");
}

onSubmit($("#login"), async ({ email, password }) => {
  await api("login", { email, key: await passwordKey(email, password) });
  $("#login").reset();
  await load();
});
onSubmit($("#register"), async ({ name, email, password }) => {
  checkNewPassword(email, password);
  await api("register", { name, email, key: await passwordKey(email, password) });
  $("#register").reset();
  await load();
});
onSubmit($("#change"), async ({ password, next }) => {
  checkNewPassword(me.email, next);
  await api("password", { key: await passwordKey(me.email, password), newKey: await passwordKey(me.email, next) });
  $("#change").reset();
  return "Password changed. Your other devices were signed out.";
});
onSubmit($("#delete"), async ({ password }) => {
  await api("delete-account", { key: await passwordKey(me.email, password) });
  $("#delete").reset();
  await load();
  $("#login [role=status]").textContent = "Your account was deleted.";
});
onSubmit($("#logout"), async () => {
  await api("logout", {});
  await load();
});
onSubmit($("#export"), async () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(await api("export"), null, 2)], { type: "application/json" }));
  el("a", { href: url, download: "outer-sect-my-data.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const token = location.hash.match(/^#reset=([0-9a-f]{64})$/)?.[1];
if (token) {
  history.replaceState(null, "", "account.html"); // keep the link out of the browser history
  show("reset");
  onSubmit($("#reset form"), async ({ email, password }) => {
    checkNewPassword(email, password);
    await api("reset", { token, email, key: await passwordKey(email, password) });
    await load();
  });
} else {
  load().catch((err) => {
    $("#problem p").textContent = err.message;
    show("problem");
  });
}
