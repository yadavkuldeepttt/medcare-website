import { db } from "./_lib/db.js";
import { requireAdmin } from "./_lib/auth.js";

const s = (v, max = 160) => String(v ?? "").toWellFormed().trim().slice(0, max);
const arr = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);

/** Whitelist the shape so only known, length-limited fields are ever stored. */
function sanitize(b = {}) {
  const hi = b.hi ?? {};
  const licences = arr(b.licences, 6)
    .map((l, i) => ({ id: `lic-${i + 1}`, form: s(l?.form, 40), number: s(l?.number, 60), scope: s(l?.scope) }))
    .filter((l) => l.number);
  const city = s(b.city, 80);
  const state = s(b.state, 80);
  return {
    isDemo: Boolean(b.isDemo),
    name: s(b.name),
    city,
    state,
    address: { lines: arr(b.address?.lines, 4).map((x) => s(x)).filter(Boolean), city, state, pin: s(b.address?.pin, 10) },
    licenceHolder: s(b.licenceHolder),
    mapsUrl: /^https:\/\/\S+$/i.test(s(b.mapsUrl, 500)) ? s(b.mapsUrl, 500) : "",
    licences,
    pharmacist: {
      name: s(b.pharmacist?.name),
      registrationNumber: s(b.pharmacist?.registrationNumber, 60),
      council: s(b.pharmacist?.council),
      photo: null,
    },
    optionalBusiness: {
      phone: s(b.optionalBusiness?.phone, 40),
      email: s(b.optionalBusiness?.email, 100),
      hours: s(b.optionalBusiness?.hours),
      note: "Optional business information. Not part of the reported regulatory disclosures.",
    },
    hi: {
      name: s(hi.name),
      licenceHolder: s(hi.licenceHolder),
      addressLines: arr(hi.addressLines, 4).map((x) => s(x)),
      city: s(hi.city, 80),
      state: s(hi.state, 80),
      pharmacistName: s(hi.pharmacistName),
      council: s(hi.council),
      hours: s(hi.hours),
      forms: arr(hi.forms, 6).map((x) => s(x, 40)),
      scopes: arr(hi.scopes, 6).map((x) => s(x)),
    },
  };
}

// Admin: replace the pharmacy profile (name, address, licences, pharmacist, contact, Hindi equivalents).
export default async function handler(req, res) {
  if (req.method !== "PUT") return res.status(405).json({ error: "Method not allowed" });
  if (!requireAdmin(req, res)) return;
  res.setHeader("Cache-Control", "no-store");

  const data = sanitize(req.body);
  if (!data.name) return res.status(400).json({ error: "Pharmacy name is required" });
  if (!data.address.lines.length || !data.city || !data.state) return res.status(400).json({ error: "Address, city and state are required" });
  if (!data.licences.length) return res.status(400).json({ error: "Add at least one drug licence" });
  if (!data.licenceHolder) return res.status(400).json({ error: "Licence holder is required" });
  if (!data.pharmacist.name || !data.pharmacist.registrationNumber) return res.status(400).json({ error: "Pharmacist name and registration number are required" });

  try {
    await db()`INSERT INTO pharmacy_profile (id, data) VALUES (1, ${JSON.stringify(data)}::jsonb)
               ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not save" });
  }
}
