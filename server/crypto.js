const bytes = (s) => new TextEncoder().encode(s);
export const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const unhex = (s) => Uint8Array.from(s.match(/../g) ?? [], (h) => parseInt(h, 16));

export const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", bytes(s)));

const hmacKey = (secret) => crypto.subtle.importKey("raw", bytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
export const hmac = async (secret, s) => hex(await crypto.subtle.sign("HMAC", await hmacKey(secret), bytes(s)));
// Constant time, so response times don't reveal how much of a guess was right.
export const hmacOk = async (secret, s, mac) => crypto.subtle.verify("HMAC", await hmacKey(secret), unhex(mac), bytes(s));

// Authenticator app codes (RFC 6238). Returns the 30-second step that matched, or 0.
export async function totp(secret, code, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return 0;
  const key = await crypto.subtle.importKey("raw", base32(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const step = Math.floor(now / 30000);
  for (const s of [step, step - 1, step + 1]) {
    const msg = new DataView(new ArrayBuffer(8));
    msg.setUint32(4, s);
    const mac = new DataView(await crypto.subtle.sign("HMAC", key, msg));
    const n = (mac.getUint32(mac.getUint8(19) & 15) & 0x7fffffff) % 1e6;
    if (String(n).padStart(6, "0") === code) return s;
  }
  return 0;
}

function base32(s) {
  let bits = "";
  for (const c of s) bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0");
  return Uint8Array.from(bits.match(/.{8}/g), (b) => parseInt(b, 2));
}
