import { db } from "./_lib/db.js";
import { makeToken, passwordOk, setSession } from "./_lib/auth.js";

const MAX_FAILS = 8; // per IP per 15 minutes

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const ip = String(req.headers["x-forwarded-for"] ?? "unknown").split(",")[0].trim();
  const sql = db();

  try {
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM login_attempts WHERE ip = ${ip} AND at > now() - interval '15 minutes'`;
    if (n >= MAX_FAILS) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });

    if (!passwordOk(req.body?.password ?? "")) {
      await sql`INSERT INTO login_attempts (ip) VALUES (${ip})`;
      await new Promise((r) => setTimeout(r, 500));
      return res.status(401).json({ error: "Incorrect password" });
    }
    await sql`DELETE FROM login_attempts WHERE ip = ${ip}`;
    setSession(res, makeToken());
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Sign-in unavailable" });
  }
}
