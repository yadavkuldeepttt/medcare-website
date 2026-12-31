import crypto from "node:crypto";

const COOKIE = "mc_admin";
const TTL_MS = 8 * 60 * 60 * 1000;

const hmac = (v) => crypto.createHmac("sha256", process.env.SESSION_SECRET).update(v).digest("hex");
const sha = (v) => crypto.createHash("sha256").update(String(v)).digest();

export function passwordOk(input) {
  if (!process.env.ADMIN_PASSWORD) return false;
  return crypto.timingSafeEqual(sha(input), sha(process.env.ADMIN_PASSWORD));
}

export function makeToken() {
  const exp = String(Date.now() + TTL_MS);
  return `${exp}.${hmac(exp)}`;
}

function verify(token) {
  if (!token || !process.env.SESSION_SECRET) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = hmac(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export function isAuthed(req) {
  const raw = req.headers.cookie ?? "";
  const m = raw.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE}=`));
  return verify(m?.slice(COOKIE.length + 1));
}

export function setSession(res, token, maxAgeSec = TTL_MS / 1000) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}`,
  );
}

/** Guard for admin routes. Returns true when the request may continue. */
export function requireAdmin(req, res) {
  if (isAuthed(req)) return true;
  res.status(401).json({ error: "Not signed in" });
  return false;
}
