import { useT } from "../i18n";
import { Link } from "react-router-dom";
import { usePharmacy } from "../lib/DataProvider";
import { directionsUrl } from "../lib/maps";
import { NAV_ITEMS, AVAILABILITY_LINK, OPTIONAL_NAV } from "./navItems";

export default function PremiumFooter() {
  const { t, tx } = useT();
  const pharmacy = usePharmacy();
  const { address, optionalBusiness: biz } = pharmacy;
  const links = [AVAILABILITY_LINK, ...NAV_ITEMS, OPTIONAL_NAV];
  return (
    <footer className="no-print bg-forest text-white">
      <div className="wrap pb-10 pt-16 lg:pt-24">
        <p className="font-heading text-[clamp(2.5rem,9vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-white/95">
          {tx(pharmacy.name)}
        </p>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 md:grid-cols-12">
          <address className="text-sm not-italic leading-relaxed text-white/70 md:col-span-5">
            <span className="label !text-white/45">{t("common.premises")}</span>
            <span className="mt-3 block">{address.lines.map(tx).join(", ")}</span>
            <span className="block">{tx(address.city)}, {tx(address.state)} – {address.pin}</span>
            <a href={directionsUrl(pharmacy)} target="_blank" rel="noopener noreferrer" className="link-u mt-3 inline-block font-semibold text-white">{t("dir.open")}</a>
            <span className="label mt-6 block !text-white/45">{t("footer.contact")}</span>
            <span className="mt-3 block">{biz.phone} · {biz.email}</span>
            <span className="block">{tx(biz.hours)}</span>
          </address>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p className="label !text-white/45">{t("footer.explore")}</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} viewTransition className="link-u text-white/80 hover:text-white">{t(l.key)}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="label !text-white/45">{t("footer.notice")}</p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {t("footer.noticeText")}
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>{pharmacy.isDemo !== false ? t("footer.demo") : t("footer.disclaimer")}</p>
          <p>{t("footer.built")}</p>
        </div>
      </div>
    </footer>
  );
}
