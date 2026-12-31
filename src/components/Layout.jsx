import { useT } from "../i18n";
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import PremiumNavigation from "./PremiumNavigation";
import PremiumFooter from "./PremiumFooter";
import { usePharmacy } from "../lib/DataProvider";

export default function Layout() {
  const { t, tx, lang } = useT();
  const pharmacy = usePharmacy();
  const { pathname } = useLocation();

  useEffect(() => {
    const demo = pharmacy.isDemo !== false;
    document.title = `${tx(pharmacy.name)} · ${lang === "hi" ? "सार्वजनिक जानकारी" : "Public Information"}${demo ? (lang === "hi" ? " (डेमो)" : " (DEMO)") : ""}`;
  }, [pharmacy, lang, tx]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[70] bg-forest px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("skip")}
      </a>
      {pharmacy.isDemo !== false && (
        <div className="no-print bg-mint text-forest">
          <p className="wrap py-2 text-center text-[11px] font-semibold tracking-wide">{t("banner")}</p>
        </div>
      )}
      <PremiumNavigation />
      <main id="main" key={pathname} className="animate-page flex-1">
        <Outlet />
      </main>
      <PremiumFooter />
    </div>
  );
}
