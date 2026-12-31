import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { en, hi, hiData } from "./strings";

const DICT = { en, hi };
const LOCALE = { en: "en-IN", hi: "hi-IN" };
const KEY = "medcare-lang";

const Ctx = createContext(null);

// Hindi equivalents entered in the admin panel; merged over the built-in demo translations.
let hiExtra = {};
export function setHiExtra(map) {
  hiExtra = map;
}

function initialLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "hi") return saved;
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith("hi") ? "hi" : "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => {
    const dict = DICT[lang];
    const t = (key, vars) => {
      let s = dict[key] ?? en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
      return s;
    };
    // Translate a data value (name, category, description); unknown values pass through.
    const tx = (text) => (lang === "hi" ? hiExtra[text] ?? hiData[text] ?? text : text);
    const dateFmt = new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const inrFmt = new Intl.NumberFormat(LOCALE[lang], { style: "currency", currency: "INR", minimumFractionDigits: 2 });
    return {
      lang,
      setLang,
      t,
      tx,
      fmtDate: (iso) => (iso ? dateFmt.format(new Date(iso)) : "—"),
      fmtINR: (n) => inrFmt.format(n),
    };
  }, [lang, setLang, hiExtra]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
