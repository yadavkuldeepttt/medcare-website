import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import staticPharmacy from "../data/pharmacy.json";
import staticStock from "../data/stock.json";
import staticProducts from "../data/products.json";
import { SkeletonHero } from "../components/SkeletonLoader";
import { setHiExtra } from "../i18n";
import { normalizeMedicine } from "./medicine";

const Ctx = createContext(null);

/** Network: one shared request for pharmacy profile, medicines, products and update dates. */
let inflight;
export function fetchCatalogue({ fresh = false } = {}) {
  if (fresh || !inflight) {
    inflight = fetch(`/api/catalogue${fresh ? "?fresh=1" : ""}`, { headers: { accept: "application/json" } }).then((r) => {
      if (!r.ok) throw new Error(`catalogue ${r.status}`);
      return r.json();
    });
    inflight.catch(() => {
      inflight = null;
    });
  }
  return inflight;
}

/** English -> Hindi pairs from the Hindi fields the owner fills in the admin panel. */
function hindiMap(p) {
  const h = p.hi ?? {};
  const m = {};
  const add = (en, hi) => en && hi && (m[en] = hi);
  add(p.name, h.name);
  add(p.licenceHolder, h.licenceHolder);
  p.address.lines.forEach((l, i) => add(l, h.addressLines?.[i]));
  add(p.city, h.city);
  add(p.state, h.state);
  add(p.pharmacist.name, h.pharmacistName);
  add(p.pharmacist.council, h.council);
  add(p.optionalBusiness.hours, h.hours);
  p.licences.forEach((l, i) => {
    add(l.form, h.forms?.[i]);
    add(l.scope, h.scopes?.[i]);
  });
  return m;
}

const withComposition = (stock) => ({ ...stock, items: stock.items.map(normalizeMedicine) });

function compose(api) {
  const pharmacy = api?.pharmacy
    ? { ...api.pharmacy, stockUpdate: { ...staticPharmacy.stockUpdate, ...api.stockUpdate } }
    : staticPharmacy;
  setHiExtra(api?.pharmacy ? hindiMap(pharmacy) : {});
  return {
    pharmacy,
    stock: withComposition(api?.stock ?? staticStock),
    products: api?.products ?? staticProducts,
  };
}

export function DataProvider({ children }) {
  const [state, setState] = useState({ ready: false, data: null });

  const refresh = useCallback(async ({ fresh = true } = {}) => {
    let api = null;
    try {
      api = await fetchCatalogue({ fresh });
    } catch {
      /* API unavailable (plain `vite dev`): fall back to the bundled demo data */
    }
    setState({ ready: true, data: compose(api) });
  }, []);

  useEffect(() => {
    refresh({ fresh: false });
  }, [refresh]);

  const value = useMemo(() => ({ ...state.data, refresh }), [state.data, refresh]);

  // Wait for the first response so real details never flash behind placeholder demo values.
  if (!state.ready) return <SkeletonHero />;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useData = () => useContext(Ctx);
export const usePharmacy = () => useContext(Ctx).pharmacy;
