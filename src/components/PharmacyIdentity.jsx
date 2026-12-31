import { useT } from "../i18n";
import { directionsUrl } from "../lib/maps";
export default function PharmacyIdentity({ pharmacy }) {
  const { t, tx } = useT();
  const { address } = pharmacy;
  return (
    <div>
      <p className="label">{t("common.firmName")}</p>
      <h3 className="title-xl mt-3">{tx(pharmacy.name)}</h3>
      <address className="mt-6 max-w-sm border-l-2 border-emerald pl-4 text-[15px] not-italic leading-relaxed text-ink/80">
        <span className="label mb-1 block">{t("common.premises")}</span>
        {address.lines.map((l) => (
          <span key={l} className="block">{tx(l)}</span>
        ))}
        <span className="block">{tx(address.city)}, {tx(address.state)} – {address.pin}</span>
      </address>
      <a href={directionsUrl(pharmacy)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 items-center border border-forest/25 px-5 text-sm font-semibold text-forest transition-all hover:border-forest hover:bg-forest hover:text-white active:scale-[0.97]">
        {t("dir.get")}
      </a>
    </div>
  );
}
