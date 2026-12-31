// One-off: creates tables and seeds them from the demo JSON.
//   node --env-file=.env.local db/setup.mjs
// Safe to re-run: existing rows are left alone.
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) throw new Error("DATABASE_URL is not set. Run `vercel env pull .env.local` first.");
const sql = neon(url);
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const stock = read("../src/data/stock.json");
const products = read("../src/data/products.json");
const pharmacy = read("../src/data/pharmacy.json");
import { hiData } from "../src/i18n/strings.js";

await sql`CREATE TABLE IF NOT EXISTS categories (kind text NOT NULL, name text NOT NULL, position int NOT NULL, PRIMARY KEY (kind, name))`;
await sql`CREATE TABLE IF NOT EXISTS stock_items (
  id text PRIMARY KEY, brand text NOT NULL, generic text NOT NULL, strength text NOT NULL DEFAULT '', form text NOT NULL DEFAULT '',
  category text NOT NULL, status text NOT NULL CHECK (status IN ('in_stock','low','out_of_stock')), updated date NOT NULL)`;
// Composition columns (added after the first release). Safe on both fresh and existing databases.
await sql`ALTER TABLE stock_items ADD COLUMN IF NOT EXISTS composition jsonb NOT NULL DEFAULT '[]'::jsonb`;
await sql`ALTER TABLE stock_items ADD COLUMN IF NOT EXISTS pack text NOT NULL DEFAULT ''`;
await sql`ALTER TABLE stock_items ADD COLUMN IF NOT EXISTS manufacturer text NOT NULL DEFAULT ''`;
await sql`ALTER TABLE stock_items ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false`;
await sql`CREATE TABLE IF NOT EXISTS product_items (
  id text PRIMARY KEY, name text NOT NULL, description text NOT NULL DEFAULT '', name_hi text, description_hi text,
  category text NOT NULL, status text NOT NULL CHECK (status IN ('in_stock','low','out_of_stock')), updated date NOT NULL)`;
await sql`CREATE TABLE IF NOT EXISTS stock_meta (id int PRIMARY KEY CHECK (id = 1), last_updated date NOT NULL, next_due date NOT NULL, cadence text NOT NULL)`;
await sql`CREATE TABLE IF NOT EXISTS pharmacy_profile (id int PRIMARY KEY CHECK (id = 1), data jsonb NOT NULL)`;
await sql`CREATE TABLE IF NOT EXISTS login_attempts (ip text NOT NULL, at timestamptz NOT NULL DEFAULT now())`;
await sql`CREATE INDEX IF NOT EXISTS login_attempts_ip_at ON login_attempts (ip, at)`;

for (const [kind, list] of [["stock", stock.categories], ["products", products.categories]])
  for (const [i, name] of list.entries())
    await sql`INSERT INTO categories (kind, name, position) VALUES (${kind}, ${name}, ${i}) ON CONFLICT DO NOTHING`;

for (const m of stock.items) {
  await sql`INSERT INTO stock_items (id, brand, generic, composition, strength, form, pack, manufacturer, category, status, verified, updated)
            VALUES (${m.id}, ${m.brand}, ${m.generic}, ${JSON.stringify(m.composition)}::jsonb, ${m.strength}, ${m.form}, ${m.pack}, ${m.manufacturer}, ${m.category}, ${m.status}, ${m.verified}, ${m.updated})
            ON CONFLICT DO NOTHING`;
  // Rows seeded before composition existed get it filled in; anything the owner has already edited is left alone.
  await sql`UPDATE stock_items SET composition = ${JSON.stringify(m.composition)}::jsonb, strength = ${m.strength}, pack = ${m.pack}
            WHERE id = ${m.id} AND composition = '[]'::jsonb`;
}

for (const p of products.items)
  await sql`INSERT INTO product_items (id, name, description, category, status, updated)
            VALUES (${p.id}, ${p.name}, ${p.description}, ${p.category}, ${p.status}, ${p.updated}) ON CONFLICT DO NOTHING`;

const u = pharmacy.stockUpdate;
await sql`INSERT INTO stock_meta (id, last_updated, next_due, cadence) VALUES (1, ${u.lastUpdated}, ${u.nextDue}, ${u.cadence}) ON CONFLICT DO NOTHING`;

const { stockUpdate, ...profile } = pharmacy;
const h = hiData;
profile.hi = {
  name: h[profile.name], licenceHolder: h[profile.licenceHolder],
  addressLines: profile.address.lines.map((l) => h[l] ?? ""), city: h[profile.city], state: h[profile.state],
  pharmacistName: h[profile.pharmacist.name], council: h[profile.pharmacist.council], hours: h[profile.optionalBusiness.hours],
  forms: profile.licences.map((l) => h[l.form] ?? ""), scopes: profile.licences.map((l) => h[l.scope] ?? ""),
};
await sql`INSERT INTO pharmacy_profile (id, data) VALUES (1, ${JSON.stringify(profile)}::jsonb) ON CONFLICT DO NOTHING`;

const [{ n }] = await sql`SELECT count(*)::int AS n FROM stock_items`;
console.log(`Setup complete. ${n} medicines in the database.`);
