import { useT } from "../i18n";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { NAV_ITEMS, AVAILABILITY_LINK, OPTIONAL_NAV } from "./navItems";
import { usePharmacy } from "../lib/DataProvider";
import LanguageSwitch from "./LanguageSwitch";

/** Full-screen editorial menu with large type and generous touch targets. */
export default function MobileNavigation({ open, onClose }) {
  const { t, tx } = useT();
  const pharmacy = usePharmacy();
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div id="mobile-nav" role="dialog" aria-modal="true" aria-label="Menu" className="no-print sheet-in fixed inset-0 z-[60] flex flex-col bg-forest text-white lg:hidden">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <span className="font-heading text-[15px] font-extrabold tracking-tight">{tx(pharmacy.name)}</span>
        <button type="button" onClick={onClose} aria-label={t("nav.close")} className="grid size-11 place-items-center -mr-2">
          <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
      </div>

      <nav aria-label="Mobile" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-6 pt-2">
        {[AVAILABILITY_LINK, ...NAV_ITEMS].map((l, i) => (
          <NavLink
            key={l.to}
            to={l.to}
            viewTransition
            end={l.end}
            onClick={onClose}
            style={{ animationDelay: `${i * 45}ms` }}
            className={({ isActive }) =>
              `rise flex items-baseline gap-4 border-b border-white/10 py-4 font-heading text-[28px] font-bold [@media(max-height:760px)]:py-3 [@media(max-height:760px)]:text-[24px] tracking-tight transition-colors ${
                isActive ? "text-white" : "text-white/55 hover:text-white"
              }`
            }
          >
            <span className="mono w-6 text-xs font-normal text-emerald">{String(i + 1).padStart(2, "0")}</span>
            {t(l.key)}
          </NavLink>
        ))}
        <div className="mt-6"><LanguageSwitch dark /></div>
        <NavLink to={OPTIONAL_NAV.to} onClick={onClose} className="mt-5 block text-sm font-semibold text-white/60 hover:text-white">
          {t(OPTIONAL_NAV.key)} <span className="text-white/35">· {t("nav.optional")}</span>
        </NavLink>
      </nav>

      <p className="shrink-0 border-t border-white/10 px-5 py-4 text-xs text-white/50">
        {tx(pharmacy.city)}, {tx(pharmacy.state)}{pharmacy.isDemo !== false && ` · ${t("nav.demoPharmacy")}`}
      </p>
    </div>
  );
}
