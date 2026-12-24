// Runs the real server code against an in-memory copy of the database: npm test
import { test, beforeEach } from "node:test";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./index.js";
import { totp } from "./crypto.js";

const URL_ = "https://shop.test";
const KEY = "a".repeat(64), KEY2 = "b".repeat(64);
let env, jar, sql;

beforeEach(() => {
  sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync(new URL("./migrations/0001_init.sql", import.meta.url), "utf8"));
  const prepare = (q, v = []) => ({
    bind: (...v) => prepare(q, v),
    first: async () => sql.prepare(q).get(...v) ?? null,
    all: async () => ({ results: sql.prepare(q).all(...v) }),
    run: async () => sql.prepare(q).run(...v),
  });
  env = {
    PEPPER: "pepper", CONTACT: "Test", OWNER_KEY: "owner-key", OWNER_TOTP: "JBSWY3DPEHPK3PXP",
    DB: { prepare, batch: (all) => Promise.all(all.map((s) => s.run())) },
  };
  jar = {};
});

async function call(name, body, { ip = "1.2.3.4", headers = {}, cookies = jar } = {}) {
  const text = body && JSON.stringify(body);
  const res = await worker.fetch(
    new Request(`${URL_}/api/${name}`, {
      method: body ? "POST" : "GET", body: text,
      headers: {
        "cf-connecting-ip": ip, cookie: Object.entries(cookies).map((c) => c.join("=")).join("; "),
        ...(body && { origin: URL_, "content-type": "application/json", "content-length": String(Buffer.byteLength(text)) }), ...headers,
      },
    }), env, { waitUntil() {} });
  for (const c of res.headers.getSetCookie()) {
    assert.match(c, /HttpOnly; Secure; SameSite=Strict/);
    const [k, v] = c.split(";")[0].split("=");
    v ? (cookies[k] = v) : delete cookies[k];
  }
  return { status: res.status, ...(await res.json()) };
}
const person = (n = 1) => ({ email: `p${n}@example.com`, name: `P ${n}`, key: KEY });
const order = (more) => ({ id: crypto.randomUUID(), name: "Guest", email: "g@example.com", country: "HU", note: "", items: [{ id: "four-seals", size: "M", qty: 2 }], ...more });
// What an authenticator app would show for the test secret (JBSWY3DPEHPK3PXP in base32).
function code(at) {
  const step = Buffer.alloc(8);
  step.writeUInt32BE(Math.floor(at / 30000), 4);
  const mac = createHmac("sha1", Buffer.from("48656c6c6f21deadbeef", "hex")).update(step).digest();
  return String((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
}

test("authenticator codes match the published test values", async () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // RFC 6238
  assert.ok(await totp(secret, "287082", 59_000));
  assert.ok(await totp(secret, "081804", 1111111109_000));
  assert.equal(await totp(secret, "081804", 59_000), 0);
});

test("register, sign out, sign in", async () => {
  assert.equal((await call("register", person())).status, 200);
  assert.equal((await call("me")).user.email, "p1@example.com");
  const old = { ...jar };
  await call("logout", {});
  assert.equal((await call("me", null, { cookies: old })).user, null);
  assert.equal((await call("login", { ...person(), key: KEY2 })).status, 403);
  assert.equal((await call("login", { ...person(), email: "nobody@example.com" })).status, 403);
  assert.equal((await call("login", { ...person(), email: " P1@Example.com" })).status, 200);
  assert.equal((await call("register", person())).status, 409);
});

test("the database holds no usable password or session", async () => {
  await call("register", person());
  const dump = JSON.stringify([sql.prepare("SELECT * FROM users").all(), sql.prepare("SELECT * FROM tokens").all()]);
  assert.ok(!dump.includes(KEY));
  assert.ok(!dump.includes(jar["__Host-session"]));
});

test("prices come from the server, and a repeated request counts once", async () => {
  const o = order({ total: 1, items: [{ id: "four-seals", size: "M", qty: 2, price: 0.01 }, { id: "ninth-bolt", size: "S", qty: 1 }] });
  const a = await call("order", o), b = await call("order", o);
  assert.equal(a.status, 200);
  assert.equal(a.ref, b.ref);
  const rows = sql.prepare("SELECT total FROM orders").all();
  assert.deepEqual(rows.map((r) => r.total), [2 * 129 + 65]);
});

test("bad orders are refused", async () => {
  const bad = [{ items: [] }, { items: [{ id: "x", size: "M", qty: 1 }] }, { items: [{ id: "ninth-bolt", size: "XS", qty: 1 }] },
    { items: [{ id: "ninth-bolt", size: "M", qty: -1 }] }, { items: [{ id: "ninth-bolt", size: "M", qty: 1.5 }] }, { items: "x" },
    { country: "US" }, { email: "a@b" }, { name: "" }, { name: {} }, { note: "x".repeat(501) }, { website: "spam" }, { id: "1" }];
  for (const b of bad) assert.equal((await call("order", order(b))).status, 400, JSON.stringify(b));
  assert.equal(sql.prepare("SELECT count(*) AS n FROM orders").get().n, 0);
});

test("customers see only their own orders, never a guest's with the same email", async () => {
  await call("order", order({ email: "p1@example.com" }), { cookies: {} });
  await call("register", person());
  assert.equal((await call("me")).orders.length, 0);
  await call("order", order());
  const mine = (await call("me")).orders;
  assert.equal(mine.length, 1);
  assert.equal(mine[0].email, "p1@example.com");
  const other = {};
  await call("register", person(2), { cookies: other });
  assert.equal((await call("me", null, { cookies: other })).orders.length, 0);
});

test("other sites and odd requests are refused", async () => {
  assert.equal((await call("order", order(), { headers: { origin: "https://evil.test" } })).status, 403);
  assert.equal((await call("order", order(), { headers: { "content-type": "text/plain" } })).status, 415);
  assert.equal((await call("order", order({ note: "x".repeat(20000) }))).status, 413);
  assert.equal((await call("constructor")).status, 404);
  assert.equal((await call("owner/orders")).status, 404);
});

test("guessing is cut off", async () => {
  await call("register", person());
  for (let i = 0; i < 15; i++) assert.equal((await call("login", { ...person(), key: KEY2 })).status, 403);
  assert.equal((await call("login", person())).status, 429);
  assert.equal((await call("login", person(), { ip: "5.6.7.8" })).status, 200);
});

test("owner page needs the key and a fresh code, and customers can't reach it", async () => {
  await call("register", person());
  await call("order", order());
  const forged = { "__Host-owner": jar["__Host-session"] };
  for (const name of ["owner/orders", "owner/status", "owner/delete", "owner/reset"])
    for (const cookies of [jar, forged, {}]) assert.equal((await call(name, { id: "x" }, { cookies })).status, 401);
  const now = code(Date.now());
  assert.equal((await call("owner/login", { key: "wrong", code: now })).status, 403);
  assert.equal((await call("owner/login", { key: "owner-key", code: "nope" })).status, 403);
  const me = {};
  assert.equal((await call("owner/login", { key: "owner-key", code: now }, { cookies: me })).status, 200);
  assert.equal((await call("owner/login", { key: "owner-key", code: now })).status, 403);
  const { orders, customers } = await call("owner/orders", {}, { cookies: me });
  assert.equal(customers, 1);
  assert.equal((await call("owner/status", { id: orders[0].id, status: "accepted" }, { cookies: me })).status, 200);
  assert.equal((await call("me")).orders[0].status, "accepted");

  // Password link: works once, only with the right email, and signs out other devices.
  const { link } = await call("owner/reset", { email: "p1@example.com" }, { cookies: me });
  const t = link.split("reset=")[1];
  assert.equal((await call("reset", { token: t, email: "p2@example.com", key: KEY2 })).status, 403);
  const old = { ...jar };
  assert.equal((await call("reset", { token: t, email: "p1@example.com", key: KEY2 })).status, 200);
  assert.equal((await call("me", null, { cookies: old })).user, null);
  assert.equal((await call("me")).user.email, "p1@example.com");
  assert.equal((await call("reset", { token: t, email: "p1@example.com", key: KEY })).status, 403);

  // Only the owner can do that, and it ends the session everywhere.
  assert.equal((await call("owner/logout", {}, { cookies: {} })).status, 401);
  await call("owner/logout", {}, { cookies: { ...me } });
  assert.equal((await call("owner/orders", {}, { cookies: me })).status, 401);
});

test("changing the password and deleting the account need the current password", async () => {
  await call("register", person());
  await call("order", order());
  assert.equal((await call("export")).orders.length, 1);
  assert.equal((await call("password", { key: KEY2, newKey: KEY2 })).status, 403);
  assert.equal((await call("password", { key: KEY, newKey: KEY2 })).status, 200);
  assert.equal((await call("delete-account", { key: KEY })).status, 403);
  assert.equal((await call("delete-account", { key: KEY2 })).status, 200);
  for (const t of ["users", "tokens", "orders"]) assert.equal(sql.prepare(`SELECT count(*) AS n FROM ${t}`).get().n, 0, t);
});

test("nothing is taken before the owner's contact details are set", async () => {
  delete env.CONTACT;
  assert.equal((await call("register", person())).status, 503);
  assert.equal((await call("order", order())).status, 503);
});

test("the daily clean-up removes only what has expired", async () => {
  await call("order", order());
  await call("order", order());
  sql.exec("UPDATE orders SET created = 0 WHERE rowid = 1");
  await worker.scheduled({}, env);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM orders").get().n, 1);
});
