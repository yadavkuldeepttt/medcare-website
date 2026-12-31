import { db, STATUSES, TABLES } from "./_lib/db.js";
import { requireAdmin } from "./_lib/auth.js";
import crypto from "node:crypto";

const clean = (v, max = 120) => String(v ?? "").toWellFormed().trim().slice(0, max);

async function validCategory(sql, kind, name) {
  const rows = await sql`SELECT 1 FROM categories WHERE kind = ${kind} AND name = ${name}`;
  return rows.length > 0;
}

// Admin writes: POST = create, PUT = update, DELETE = remove. Every change stamps "updated" with today's date (IST).
export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  res.setHeader("Cache-Control", "no-store");

  const { kind, id, item = {} } = req.body ?? {};
  const table = TABLES[kind];
  if (!table) return res.status(400).json({ error: "Unknown list" });
  const sql = db();

  try {
    if (req.method === "DELETE") {
      if (!id) return res.status(400).json({ error: "Missing id" });
      await sql.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
      return res.status(200).json({ ok: true });
    }

    if (req.method !== "POST" && req.method !== "PUT") return res.status(405).json({ error: "Method not allowed" });

    const status = clean(item.status, 20);
    const category = clean(item.category);
    if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid availability" });
    if (!(await validCategory(sql, kind, category))) return res.status(400).json({ error: "Invalid category" });

    if (kind === "stock") {
      // Composition is a list of { name, strength }, one per active ingredient; blank rows are dropped.
      const composition = (Array.isArray(item.composition) ? item.composition : [])
        .slice(0, 8)
        .map((c) => ({ name: clean(c?.name, 80), strength: clean(c?.strength, 40) }))
        .filter((c) => c.name);
      const f = {
        brand: clean(item.brand),
        generic: clean(item.generic) || composition.map((c) => c.name).join(" + "),
        strength: clean(item.strength, 40),
        form: clean(item.form, 40),
        pack: clean(item.pack, 60),
        manufacturer: clean(item.manufacturer, 80),
        verified: item.verified === true,
      };
      if (!f.brand || !f.generic) return res.status(400).json({ error: "Brand name and at least one active ingredient are required" });
      const comp = JSON.stringify(composition);
      if (req.method === "POST") {
        const nid = `m${crypto.randomUUID().slice(0, 8)}`;
        await sql`INSERT INTO stock_items (id, brand, generic, composition, strength, form, pack, manufacturer, category, status, verified, updated)
                  VALUES (${nid}, ${f.brand}, ${f.generic}, ${comp}::jsonb, ${f.strength}, ${f.form}, ${f.pack}, ${f.manufacturer}, ${category}, ${status}, ${f.verified}, (now() at time zone 'Asia/Kolkata')::date)`;
        return res.status(201).json({ ok: true, id: nid });
      }
      await sql`UPDATE stock_items SET brand=${f.brand}, generic=${f.generic}, composition=${comp}::jsonb, strength=${f.strength}, form=${f.form},
                pack=${f.pack}, manufacturer=${f.manufacturer}, verified=${f.verified},
                category=${category}, status=${status}, updated=(now() at time zone 'Asia/Kolkata')::date WHERE id=${id}`;
      return res.status(200).json({ ok: true });
    }

    const f = { name: clean(item.name), description: clean(item.description, 200), name_hi: clean(item.name_hi) || null, description_hi: clean(item.description_hi, 200) || null };
    if (!f.name) return res.status(400).json({ error: "Name is required" });
    if (req.method === "POST") {
      const nid = `p${crypto.randomUUID().slice(0, 8)}`;
      await sql`INSERT INTO product_items (id, name, description, name_hi, description_hi, category, status, updated)
                VALUES (${nid}, ${f.name}, ${f.description}, ${f.name_hi}, ${f.description_hi}, ${category}, ${status}, (now() at time zone 'Asia/Kolkata')::date)`;
      return res.status(201).json({ ok: true, id: nid });
    }
    await sql`UPDATE product_items SET name=${f.name}, description=${f.description}, name_hi=${f.name_hi}, description_hi=${f.description_hi},
              category=${category}, status=${status}, updated=(now() at time zone 'Asia/Kolkata')::date WHERE id=${id}`;
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not save" });
  }
}
