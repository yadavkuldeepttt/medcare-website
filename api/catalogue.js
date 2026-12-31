import { db } from "./_lib/db.js";

// Public read: medicines, products and the stock-update dates.
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const sql = db();
    const [stock, products, cats, meta, profile] = await Promise.all([
      sql`SELECT id, brand, generic, composition, strength, form, pack, manufacturer, category, status, verified, updated::text AS updated FROM stock_items ORDER BY brand`,
      sql`SELECT id, name, description, name_hi, description_hi, category, status, updated::text AS updated FROM product_items ORDER BY name`,
      sql`SELECT kind, name FROM categories ORDER BY kind, position`,
      sql`SELECT last_updated::text AS "lastUpdated", next_due::text AS "nextDue", cadence FROM stock_meta WHERE id = 1`,
      sql`SELECT data FROM pharmacy_profile WHERE id = 1`,
    ]);
    const names = (k) => cats.filter((c) => c.kind === k).map((c) => c.name);

    // Admin screens pass ?fresh=1 so they never see a cached copy right after saving.
    res.setHeader("Cache-Control", req.query.fresh ? "no-store" : "public, s-maxage=30, stale-while-revalidate=120");
    res.status(200).json({
      stock: { categories: names("stock"), items: stock },
      products: { categories: names("products"), items: products },
      stockUpdate: meta[0],
      pharmacy: profile[0]?.data ?? null,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not load catalogue" });
  }
}
