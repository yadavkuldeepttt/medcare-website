import { useT } from "../i18n";

const OPTIONS = [
  { value: "en", label: "EN", full: "English" },
  { value: "hi", label: "हिं", full: "हिन्दी" },
];

/** Two-option language toggle. `dark` for the green mobile menu, `compact` for the phone top bar. */
export default function LanguageSwitch({ dark = false }) {
  const { lang, setLang, t } = useT();
  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={`inline-flex border p-px ${dark ? "border-white/25" : "border-forest/20"}`}
    >
      {OPTIONS.map((o) => {
        const on = lang === o.value;
        return (
          <button
            key={o.value}
            type="button"
            lang={o.value}
            onClick={() => setLang(o.value)}
            aria-pressed={on}
            title={o.full}
            className={`font-bold transition-all active:scale-95 ${dark ? "h-8 px-3 text-[13px]" : "h-6 min-w-7 px-1.5 text-[11px]"} ${
              on
                ? dark ? "bg-white text-forest" : "bg-forest text-white"
                : dark ? "text-white/70 hover:text-white" : "text-ink/60 hover:text-forest"
            }`}
          >
            {dark ? o.full : o.label}
          </button>
        );
      })}
    </div>
  );
}
