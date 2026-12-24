// The shop's server: accounts, order requests and the owner's orders page.
// Pages and pictures are static files and never reach this code.
import { SHOP } from "../js/products.js";
import { COUNTRIES } from "../js/countries.js";
import { priceItems } from "./price.js";
import { token, sha256, hmac, hmacOk, totp } from "./crypto.js";

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const SESSION = "__Host-session", OWNER = "__Host-owner";

class Stop extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const need = (ok, message, status = 400) => {
  if (!ok) throw new Stop(status, message);
};

/* ---------- checking input ---------- */

const text = (v, max, label, optional) => {
  need(typeof v === "string", `Check the ${label}.`);
  // Control characters could disguise text in the orders list.
  const s = v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  need((s || optional) && s.length <= max, s ? `The ${label} is too long.` : `Fill in the ${label}.`);
  return s;
};
const email = (v) => {
  const s = text(v, 254, "email").toLowerCase();
  need(/^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(s), "Check the email address.");
  return s;
};
// The browser stretches the password (see js/api.js) and sends only the result.
const passKey = (v) => {
  need(typeof v === "string" && /^[0-9a-f]{64}$/.test(v), "Check the password.");
  return v;
};

/* ---------- shared pieces ---------- */

const cookie = (req, name) =>
  (req.headers.get("cookie") ?? "").split("; ").find((c) => c.startsWith(name + "="))?.slice(name.length + 1) ?? "";
const setCookie = (name, value, ms) => `${name}=${value}; Path=/; Max-Age=${ms / 1000}; HttpOnly; Secure; SameSite=Strict`;

async function limit(c, what, who, max, ms) {
  const key = await hmac(c.env.PEPPER, `limit:${what}:${who}`);
  // When the limit is reached nothing is written, so a flood can't use up the database's daily writes.
  const row = await c.db(
    `INSERT INTO limits VALUES (?1, 1, ?2) ON CONFLICT (key) DO UPDATE SET
       n = CASE WHEN reset < ?3 THEN 1 ELSE n + 1 END, reset = CASE WHEN reset < ?3 THEN ?2 ELSE reset END
     WHERE n < ?4 OR reset < ?3 RETURNING n`, key, c.now + ms, c.now, max).first();
  need(row, "Too many tries. Wait a while and try again.", 429);
}

async function open(c, name, kind, ms, userId = null) {
  const t = token();
  await c.db("INSERT INTO tokens VALUES (?, ?, ?, ?)", await sha256(t), kind, userId, c.now + ms).run();
  c.cookies.push(setCookie(name, t, ms));
}
async function user(c) {
  const t = cookie(c.req, SESSION);
  return t && c.db(
    "SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.hash = ? AND t.kind = 'session' AND t.expires > ?",
    await sha256(t), c.now).first();
}
async function signedIn(c) {
  const u = await user(c);
  need(u, "Sign in first.", 401);
  return u;
}
const passMac = (c, id, key) => hmac(c.env.PEPPER, `pass:${id}:${key}`);
const passOk = (c, u, key) => hmacOk(c.env.PEPPER, `pass:${u.id}:${key}`, u.pass);
async function confirmPassword(c, u) {
  await limit(c, "confirm", u.id, 10, HOUR);
  need(await passOk(c, u, passKey(c.body.key)), "That password isn’t right.", 403);
}
const takingOrders = (c) => need(SHOP.ordersOpen && c.env.CONTACT, "Orders aren’t open yet.", 503);

const customerOrder = "SELECT ref, name, email, country, note, items, total, status, created FROM orders";
const withItems = ({ results }) => results.map((o) => ({ ...o, items: JSON.parse(o.items) }));

/* ---------- customer actions ---------- */

const GET = {
  // Kept out of the public repository, so it comes from the server's settings.
  contact: (c) => ({ contact: c.env.CONTACT ?? "" }),

  async me(c) {
    const u = await user(c);
    if (!u) return { user: null };
    return { user: { email: u.email, name: u.name }, orders: withItems(await c.db(`${customerOrder} WHERE user_id = ? ORDER BY created DESC`, u.id).all()) };
  },

  async export(c) {
    const u = await signedIn(c);
    return { account: { email: u.email, name: u.name, created: u.created }, orders: withItems(await c.db(`${customerOrder} WHERE user_id = ?`, u.id).all()) };
  },
};

const POST = {
  async register(c) {
    takingOrders(c);
    await limit(c, "register", c.ip, 5, HOUR);
    const id = crypto.randomUUID();
    const row = await c.db("INSERT INTO users VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING RETURNING id",
      id, email(c.body.email), text(c.body.name, 100, "name"), await passMac(c, id, passKey(c.body.key)), c.now).first();
    need(row, "That email can’t be registered. If it’s yours, sign in or ask us for a new password.", 409);
    await open(c, SESSION, "session", 30 * DAY, id);
  },

  async login(c) {
    const mail = email(c.body.email), key = passKey(c.body.key);
    await limit(c, "login", c.ip, 15, 15 * MIN);
    await limit(c, "login-to", mail, 30, HOUR);
    const u = await c.db("SELECT * FROM users WHERE email = ?", mail).first();
    // Same work and same answer whether or not the account exists.
    const ok = await passOk(c, u ?? { id: "none", pass: "00".repeat(32) }, key);
    need(u && ok, "The email or password isn’t right.", 403);
    await open(c, SESSION, "session", 30 * DAY, u.id);
  },

  async logout(c) {
    await c.db("DELETE FROM tokens WHERE hash = ?", await sha256(cookie(c.req, SESSION))).run();
    c.cookies.push(setCookie(SESSION, "", 0));
  },

  async password(c) {
    const u = await signedIn(c);
    await confirmPassword(c, u);
    await changePassword(c, u.id, passKey(c.body.newKey));
    await open(c, SESSION, "session", 30 * DAY, u.id);
  },

  async "delete-account"(c) {
    const u = await signedIn(c);
    await confirmPassword(c, u);
    await c.env.DB.batch([
      c.db("DELETE FROM orders WHERE user_id = ? AND status IN ('new', 'declined')", u.id),
      c.db("DELETE FROM tokens WHERE user_id = ?", u.id),
      c.db("UPDATE orders SET user_id = NULL WHERE user_id = ?", u.id),
      c.db("DELETE FROM users WHERE id = ?", u.id),
    ]);
    c.cookies.push(setCookie(SESSION, "", 0));
  },

  // The customer types their email again, because it is part of how the browser prepares the password.
  async reset(c) {
    await limit(c, "reset", c.ip, 10, HOUR);
    need(typeof c.body.token === "string", "This link isn’t valid.");
    const mail = email(c.body.email), key = passKey(c.body.key), hash = await sha256(c.body.token);
    const u = await c.db(
      "SELECT u.id FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.hash = ? AND t.kind = 'reset' AND t.expires > ? AND u.email = ?",
      hash, c.now, mail).first();
    need(u, "The email doesn’t match this link, or the link has expired or was already used.", 403);
    // Deleting first makes the link single use, even if it is sent twice at once.
    need(await c.db("DELETE FROM tokens WHERE hash = ? RETURNING hash", hash).first(), "This link was already used.", 403);
    await changePassword(c, u.id, key);
    await open(c, SESSION, "session", 30 * DAY, u.id);
  },

  async order(c) {
    takingOrders(c);
    need(!c.body.website, "The request couldn’t be sent."); // hidden field that only bots fill in
    const u = await user(c);
    const { id } = c.body;
    need(typeof id === "string" && /^[0-9a-f-]{36}$/.test(id), "Reload the page and try again.");
    const name = text(c.body.name, 100, "name");
    const mail = u ? u.email : email(c.body.email);
    const note = text(c.body.note ?? "", 500, "note", true);
    need(COUNTRIES.includes(c.body.country), "Choose a country in the EU.");
    const priced = priceItems(c.body.items);
    need(priced, "Something in your bag has changed. Open the bag and check it.");
    // A repeat of the same request (double click, lost connection) gives the first one's number.
    const sent = await c.db("SELECT ref FROM orders WHERE id = ?", id).first();
    if (sent) return sent;
    await limit(c, "order", c.ip, 5, HOUR);
    const ref = "OS-" + token().slice(0, 8).toUpperCase();
    await c.db("INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?) ON CONFLICT (id) DO NOTHING",
      id, ref, u?.id ?? null, name, mail, c.body.country, note, JSON.stringify(priced.items), priced.total, c.now).run();
    const saved = await c.db("SELECT ref FROM orders WHERE id = ?", id).first();
    if (saved.ref === ref && c.env.NOTIFY_URL) c.wait(notify(c, ref, priced));
    return saved;
  },

  /* ---------- owner actions ---------- */

  // The owner isn't a customer account, so no customer account can ever be turned into the owner's.
  async "owner/login"(c) {
    await limit(c, "owner", c.ip, 5, 15 * MIN);
    const { key, code } = c.body;
    need(c.env.OWNER_KEY && c.env.OWNER_TOTP, "The owner sign-in isn’t set up.", 503);
    need(typeof key === "string" && typeof code === "string", "The key or code isn’t right.", 403);
    const keyOk = await hmacOk(c.env.PEPPER, key, await hmac(c.env.PEPPER, c.env.OWNER_KEY));
    const step = await totp(c.env.OWNER_TOTP, code, c.now);
    need(keyOk && step, "The key or code isn’t right.", 403);
    // Each code works once.
    need(await c.db("INSERT INTO limits VALUES (?, 1, ?) ON CONFLICT DO NOTHING RETURNING n", `code:${step}`, c.now + 5 * MIN).first(),
      "That code was already used. Wait for the next one.", 403);
    await open(c, OWNER, "owner", 12 * HOUR);
  },

  async "owner/logout"(c) {
    await owner(c);
    await c.db("DELETE FROM tokens WHERE kind = 'owner'").run();
    c.cookies.push(setCookie(OWNER, "", 0));
  },

  async "owner/orders"(c) {
    await owner(c);
    return {
      orders: withItems(await c.db("SELECT id, user_id IS NOT NULL AS member, ref, name, email, country, note, items, total, status, created FROM orders ORDER BY created DESC LIMIT 500").all()),
      customers: (await c.db("SELECT count(*) AS n FROM users").first()).n,
    };
  },

  async "owner/status"(c) {
    await owner(c);
    need(["new", "accepted", "done", "declined"].includes(c.body.status), "Unknown status.");
    need(await c.db("UPDATE orders SET status = ? WHERE id = ? RETURNING id", c.body.status, String(c.body.id)).first(), "That order is gone.", 404);
  },

  async "owner/delete"(c) {
    await owner(c);
    await c.db("DELETE FROM orders WHERE id = ?", String(c.body.id)).run();
  },

  async "owner/reset"(c) {
    await owner(c);
    const u = await c.db("SELECT id, email FROM users WHERE email = ?", email(c.body.email)).first();
    need(u, "No account uses that email.", 404);
    const t = token();
    await c.env.DB.batch([
      c.db("DELETE FROM tokens WHERE kind = 'reset' AND user_id = ?", u.id),
      c.db("INSERT INTO tokens VALUES (?, 'reset', ?, ?)", await sha256(t), u.id, c.now + DAY),
    ]);
    // After the #, so it is never sent to a server or saved in a log.
    return { email: u.email, link: `${c.url.origin}/account.html#reset=${t}` };
  },
};

async function owner(c) {
  const t = cookie(c.req, OWNER);
  need(t && (await c.db("SELECT 1 FROM tokens WHERE hash = ? AND kind = 'owner' AND expires > ?", await sha256(t), c.now).first()), "Sign in first.", 401);
}

const changePassword = async (c, id, key) =>
  c.env.DB.batch([
    c.db("UPDATE users SET pass = ? WHERE id = ?", await passMac(c, id, key), id),
    c.db("DELETE FROM tokens WHERE user_id = ?", id), // signs out every device
  ]);

// Says that an order arrived, without any customer details.
async function notify(c, ref, { items, total }) {
  const count = items.reduce((n, i) => n + i.qty, 0);
  try {
    await fetch(c.env.NOTIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: `New order request ${ref}: ${count} item${count > 1 ? "s" : ""}, €${total}. ${c.url.origin}/orders.html` }),
    });
  } catch {} // the order is already saved
}

/* ---------- entry ---------- */

async function answer(c) {
  const name = c.url.pathname.slice("/api/".length);
  const actions = { GET, POST }[c.req.method];
  need(actions && Object.hasOwn(actions, name), "Not found.", 404);
  need(c.env.PEPPER, "The shop isn’t set up yet.", 503);
  if (c.req.method === "POST") {
    // Only our own pages may send anything.
    need(c.req.headers.get("origin") === c.url.origin, "Not allowed.", 403);
    need(c.req.headers.get("content-type") === "application/json", "Not allowed.", 415);
    need(Number(c.req.headers.get("content-length") ?? Infinity) <= 10_000, "That’s too much text.", 413);
    try {
      c.body = JSON.parse(await c.req.text());
    } catch {}
    need(c.body && typeof c.body === "object" && !Array.isArray(c.body), "The request couldn’t be read.");
  }
  return (await actions[name](c)) ?? {};
}

export default {
  async fetch(req, env, ctx) {
    const ip = req.headers.get("cf-connecting-ip") ?? "local";
    const c = {
      req, env, url: new URL(req.url), now: Date.now(), cookies: [],
      ip: ip.includes(":") ? network(ip) : ip,
      db: (sql, ...values) => env.DB.prepare(sql).bind(...values),
      wait: (p) => ctx.waitUntil(p),
    };
    let status = 200, body;
    try {
      body = await answer(c);
    } catch (e) {
      status = e instanceof Stop ? e.status : 500;
      body = { error: e instanceof Stop ? e.message : "Something went wrong on our side. Try again." };
      if (status === 500) console.error(e);
    }
    const headers = new Headers({
      "content-type": "application/json",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
      "strict-transport-security": "max-age=31536000",
      "cross-origin-resource-policy": "same-origin",
    });
    if (status === 200) for (const v of c.cookies) headers.append("set-cookie", v);
    return new Response(JSON.stringify(body), { status, headers });
  },

  async scheduled(_, env) {
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM tokens WHERE expires < ?").bind(now),
      env.DB.prepare("DELETE FROM limits WHERE reset < ?").bind(now),
      env.DB.prepare("DELETE FROM orders WHERE status IN ('new', 'declined') AND created < ?").bind(now - 180 * DAY),
    ]);
  },
};

// One home or phone gets a whole IPv6 /64, so count that as one visitor.
function network(ip) {
  const [head, tail] = ip.split("::");
  const a = head.split(":"), b = tail === undefined ? [] : tail.split(":");
  return [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b].slice(0, 4).join(":");
}
