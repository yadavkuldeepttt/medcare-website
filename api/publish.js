import { db } from "./_lib/db.js";
import { requireAdmin } from "./_lib/auth.js";

// "I've finished this week's stock check": stamps the public last-updated date as today and schedules the next one 7 days out.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!requireAdmin(req, res)) return;
  res.setHeader("Cache-Control", "no-store");
  try {
    const rows = await db()`
      UPDATE stock_meta
      SET last_updated = (now() at time zone 'Asia/Kolkata')::date,
          next_due = (now() at time zone 'Asia/Kolkata')::date + 7
      WHERE id = 1
      RETURNING last_updated::text AS "lastUpdated", next_due::text AS "nextDue", cadence`;
    res.status(200).json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not publish" });
  }
}
