import { useCallback, useEffect, useState } from "react";
import hospital from "../data/hospital.json";
import { useData } from "./DataProvider";

const seen = new Set();
// The hospital price list is static demo data; simulate a short round-trip once so the skeleton state is visible.
const loadHospital = () =>
  new Promise((resolve) => {
    setTimeout(() => {
      seen.add("hospital");
      resolve(hospital);
    }, seen.has("hospital") ? 0 : 650);
  });

/** pharmacy / stock / products come from the database (already loaded by DataProvider); hospital is static demo data. */
export function useMockData(key) {
  const app = useData();
  const [hosp, setHosp] = useState({ data: null, loading: key === "hospital", error: null });

  const run = useCallback(() => {
    if (key !== "hospital") return;
    let alive = true;
    setHosp({ data: null, loading: true, error: null });
    loadHospital().then((data) => alive && setHosp({ data, loading: false, error: null }));
    return () => {
      alive = false;
    };
  }, [key]);

  useEffect(() => run(), [run]);

  if (key === "hospital") return { ...hosp, reload: run };
  return { data: app[key], loading: false, error: null, reload: () => app.refresh() };
}
