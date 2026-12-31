// Shared helpers for the medicine catalogue: composition shape, search haystack, dosage-form groups.

export const FORM_GROUPS = ["Tablet", "Capsule", "Syrup", "Injection"];

/** Dosage form -> filter group. Anything that is not one of the four named forms is "Other". */
export const formGroup = (form = "") => FORM_GROUPS.find((g) => g.toLowerCase() === form.trim().toLowerCase()) ?? "Other";

export const isAvailable = (status) => status === "in_stock" || status === "low";

const unitOf = (s) => (/[A-Za-z%]+(?:\s*[wv]\/[wv])?\s*$/.exec(s.trim()) ?? [""])[0];

/**
 * Per-ingredient strengths for legacy records that only carry one combined strength string
 * ("50/500 mg", "500 mg/250 IU"). Only splits when the number of parts equals the number of
 * ingredients; otherwise strengths stay blank rather than guessed.
 */
export function splitStrengths(names, strength = "") {
  const s = strength.trim();
  if (names.length === 1) return [s];
  const parts = s.split("/").map((p) => p.trim());
  if (!s || parts.length !== names.length) return names.map(() => "");
  const last = unitOf(parts[parts.length - 1]);
  return parts.map((p) => (/[A-Za-z]/.test(p) ? p : last ? `${p} ${last}` : p));
}

/** Guarantees every medicine has a structured composition array, whatever the source (JSON, API, older rows). */
export function normalizeMedicine(m) {
  let composition = Array.isArray(m.composition) ? m.composition.filter((c) => c?.name) : [];
  if (!composition.length) {
    const names = String(m.generic ?? "").split("+").map((x) => x.trim()).filter(Boolean);
    const strengths = splitStrengths(names, m.strength);
    composition = names.map((name, i) => ({ name, strength: strengths[i] ?? "" }));
  }
  return {
    ...m,
    composition,
    strength: m.strength ?? "",
    pack: m.pack ?? "",
    manufacturer: m.manufacturer ?? "",
    verified: m.verified === true,
  };
}

export const compositionText = (m) => m.composition.map((c) => [c.name, c.strength].filter(Boolean).join(" ")).join(" + ");

const norm = (s) => String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** One lowercase string covering brand, generic, each ingredient, each strength, the full composition and the manufacturer. */
export function searchHaystack(m) {
  return norm(
    [
      m.brand,
      m.generic,
      m.strength,
      m.manufacturer,
      compositionText(m),
      ...m.composition.flatMap((c) => [c.name, c.strength]),
    ].join(" | ")
  );
}

/** Every whitespace-separated word of the query must appear; "500mg" also matches "500 mg". */
export function matchesQuery(hay, query) {
  const q = norm(query);
  if (!q) return true;
  const compactHay = hay.replace(/\s+/g, "");
  return q.split(" ").every((w) => hay.includes(w) || compactHay.includes(w));
}

/**
 * Other listings that contain exactly the same set of ingredient names. Shown for reference only:
 * strengths and forms can differ, so they are never presented as substitutes.
 */
export function sameIngredientListings(m, all) {
  const key = (x) => x.composition.map((c) => norm(c.name)).sort().join("|");
  const k = key(m);
  return all.filter((x) => x.id !== m.id && key(x) === k);
}
