import { useT } from "../i18n";
import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { usePharmacy } from "../lib/DataProvider";
import { NAV_ITEMS, AVAILABILITY_LINK } from "./navItems";
import MobileNavigation from "./MobileNavigation";
import LanguageSwitch from "./LanguageSwitch";

export function Monogram({ className = "size-9" }) {
  return (
    <span className={`grid shrink-0 place-items-center bg-forest ${className}`} aria-hidden>
      <svg viewBox="0 0 32 32" className="size-[62%]"><path d="M14 6h4v8h8v4h-8v8h-4v-8H6v-4h8z" fill="#15966B" /></svg>
    </span>
  );
}

export default function PremiumNavigation() {
  const { t, tx } = useT();
  const pharmacy = usePharmacy();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => close(), [pathname, close]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header data-site-header className={`no-print sticky top-0 z-50 border-b bg-ivory/90 backdrop-blur-md transition-colors ${scrolled ? "border-line" : "border-transparent"}`}>
        <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-[72px]">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={t("nav.home", { name: tx(pharmacy.name) })}>
            <Monogram />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-heading text-[15px] font-extrabold tracking-tight">{tx(pharmacy.name)}</span>
              <span className="block truncate text-[11px] text-muted">{tx(pharmacy.city)}, {tx(pharmacy.state)}</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_ITEMS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} viewTransition className={({ isActive }) => `link-u text-sm font-semibold ${isActive ? "text-forest" : "text-ink/65 hover:text-forest"}`} aria-current={undefined}>
                {({ isActive }) => <span aria-current={isActive ? "page" : undefined} className="link-u">{t(l.key)}</span>}
              </NavLink>
            ))}
            <Link to={AVAILABILITY_LINK.to} viewTransition className="inline-flex h-10 items-center bg-forest px-5 text-sm font-semibold text-white transition-all hover:bg-emerald active:scale-[0.97]">
              {t(AVAILABILITY_LINK.key)}
            </Link>
            <LanguageSwitch />
          </nav>

          <div className="flex items-center gap-1 lg:hidden">
            <LanguageSwitch />
            <Link to={AVAILABILITY_LINK.to} className="hidden h-10 items-center bg-forest px-4 text-[13px] font-semibold text-white min-[480px]:inline-flex">
              {t("nav.medicines")}
            </Link>
            <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-nav" aria-label={t("nav.open")} className="grid size-11 place-items-center -mr-2">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 8h16M4 16h16" /></svg>
            </button>
          </div>
        </div>
      </header>
      <MobileNavigation open={open} onClose={close} />
    </>
  );
}
