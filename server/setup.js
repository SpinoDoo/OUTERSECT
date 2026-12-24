// Puts the shop online on your own Cloudflare account, and updates it later. Safe to run again.
// Start it with setup.cmd (Windows) or: npm install && npm run setup
// To replace a lost or leaked owner key: npm run setup -- --new-owner-key
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const CONFIG = "wrangler.local.jsonc";
const bin = "node_modules/wrangler/bin/wrangler.js";
const quiet = (...args) => spawnSync(process.execPath, [bin, ...args], { encoding: "utf8", stdio: ["inherit", "pipe", "pipe"] });
const run = (...args) => {
  if (spawnSync(process.execPath, [bin, ...args], { stdio: "inherit" }).status) stop("That step didn’t work. The lines above say why. You can run this again.");
};
const stop = (why) => {
  console.error("\n" + why);
  process.exit(1);
};
const json = (r, what) => {
  try {
    if (r.status === 0) return JSON.parse(r.stdout);
  } catch {}
  stop(`Couldn’t read ${what} from Cloudflare:\n${r.stderr || r.stdout}`);
};

console.log("1. Signing in to Cloudflare. If your browser opens, press Allow there.");
if (quiet("whoami", "--json").status) run("login");

console.log("\n2. Database, kept in the EU.");
const find = () => json(quiet("d1", "list", "--json"), "your databases").find((d) => d.name === "outer-sect");
if (!find()) run("d1", "create", "outer-sect", "--jurisdiction", "eu", "--no-update-config");
const id = find()?.uuid ?? stop("The database wasn’t created.");
writeFileSync(CONFIG, readFileSync("wrangler.jsonc", "utf8").replace("00000000-0000-0000-0000-000000000000", id));
run("d1", "migrations", "apply", "outer-sect", "--remote", "-c", CONFIG);

console.log("\n3. Private settings.");
// Only a clear "no such shop yet" counts as a first run. Replacing PEPPER by mistake would lock every customer out.
const list = quiet("secret", "list", "--format", "json", "-c", CONFIG);
const first = list.status !== 0 && /If this is a new Worker/.test(list.stderr + list.stdout);
const have = first ? [] : json(list, "the shop’s settings").map((s) => s.name);
const secrets = {};
const random = () => randomBytes(32).toString("base64url");

if (!have.includes("PEPPER")) secrets.PEPPER = random();
const ask = createInterface({ input: process.stdin, output: process.stdout });
if (!have.includes("CONTACT")) {
  console.log("EU privacy law says customers must see who runs the shop. These two are shown on the privacy page.");
  const name = (await ask.question("Your name: ")).trim();
  const email = (await ask.question("Contact email for customers: ")).trim();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) stop("Both are needed before the shop can take requests. Run this again.");
  secrets.CONTACT = `${name}, ${email}`;
}
if (!have.includes("NOTIFY_URL")) {
  const url = (await ask.question("Discord webhook address for new order alerts (press Enter to skip): ")).trim();
  if (url.startsWith("https://")) secrets.NOTIFY_URL = url;
}
ask.close();

const ownerFile = join(homedir(), "outer-sect-owner-login.txt");
const newOwner = !have.includes("OWNER_KEY") || !have.includes("OWNER_TOTP") || process.argv.includes("--new-owner-key");
if (newOwner) {
  secrets.OWNER_KEY = random();
  secrets.OWNER_TOTP = Array.from(randomBytes(32), (b) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"[b & 31]).join("");
  writeFileSync(ownerFile, `OUTER SECT OWNER SIGN-IN. Keep this private and never send it to anyone.

1. Save this owner key in your password manager:
${secrets.OWNER_KEY}

2. In an authenticator app (such as Google Authenticator), choose "Enter a setup key".
   Account: Outer Sect. Type: time based. Key:
${secrets.OWNER_TOTP}

3. Open your shop's address with /orders.html at the end, and sign in with the owner key
   and the 6-digit code from the app.

4. When that works, delete this file and empty the recycle bin.
`, { mode: 0o600 });
}

console.log("\n4. Putting the shop online.");
const dir = mkdtempSync(join(tmpdir(), "outer-sect-"));
const file = join(dir, "secrets.json");
let status;
try {
  writeFileSync(file, JSON.stringify(secrets), { mode: 0o600 });
  const extra = Object.keys(secrets).length ? ["--secrets-file", file] : [];
  status = spawnSync(process.execPath, [bin, "deploy", "-c", CONFIG, ...extra], { stdio: "inherit" }).status;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (status) stop("The shop didn’t go online. The lines above say why. You can run this again.");

console.log("\nDone. The shop’s address is the workers.dev link above. Your orders page is the same address with /orders.html at the end.");
if (newOwner) {
  console.log(`Your owner sign-in is in ${ownerFile}. Save it in a password manager, then delete the file.`);
  if (process.platform === "win32") spawnSync("notepad", [ownerFile]);
}
