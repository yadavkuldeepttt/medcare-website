import { neon } from "@neondatabase/serverless";

let client;

/** Lazily created so importing this module never throws when DATABASE_URL is missing. */
export function db() {
  if (!client) client = neon(process.env.DATABASE_URL);
  return client;
}

export const TABLES = { stock: "stock_items", products: "product_items" };
export const STATUSES = ["in_stock", "low", "out_of_stock"];
// Today's date in India, so "updated today" matches the owner's calendar.
export const TODAY_IST = "(now() at time zone 'Asia/Kolkata')::date";
