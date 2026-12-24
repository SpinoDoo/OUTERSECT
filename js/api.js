// Shared by the account, checkout, orders and privacy pages.

export const $ = (s, el = document) => el.querySelector(s);

export async function api(name, body) {
  let res, data;
  try {
    res = await fetch(`/api/${name}`, body && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    data = await res.json();
  } catch {
    throw new Error("Couldn’t reach the shop. Check your connection and try again.");
  }
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status });
  return data;
}

// Stretches the password in the browser, so the password itself never leaves the device
// and guessing one from a stolen database is slow. Never change these values: it would lock everyone out.
export async function passwordKey(email, password) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  const salt = await crypto.subtle.digest("SHA-256", enc.encode("outer-sect:v1:" + email.trim().toLowerCase()));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600_000 }, base, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function checkNewPassword(email, password) {
  if (password.length < 12) throw new Error("Use at least 12 characters. A few random words work well.");
  const own = email.trim().toLowerCase().split("@")[0];
  if (new Set(password).size < 5 || (own.length > 3 && password.toLowerCase().includes(own)))
    throw new Error("That password is too easy to guess. Don’t use your email or one repeated character.");
}

// Runs a form's action, showing errors in its [role=status] line and blocking double clicks.
export function onSubmit(form, action) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const say = $("[role=status]", form), button = $("button:not([type=button])", form);
    say.textContent = "One moment…";
    button.disabled = true;
    try {
      say.textContent = (await action(Object.fromEntries(new FormData(form)))) ?? "";
    } catch (err) {
      say.textContent = err.message;
    }
    button.disabled = false;
  });
}

// Builds elements from data. Text always goes in as text, so nothing a customer types can become code.
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export const euro = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n);
export const day = (t) => new Date(t).toLocaleString("en-IE", { dateStyle: "medium", timeStyle: "short" });
export const country = (code) => new Intl.DisplayNames("en", { type: "region" }).of(code);
export const itemList = (items) =>
  el("ul", {}, ...items.map((i) => el("li", {}, `${i.qty} × ${i.name}, ${i.type}, size ${i.size}: ${euro(i.qty * i.price)}`)));
