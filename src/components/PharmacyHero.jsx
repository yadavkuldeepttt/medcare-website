import { useT } from "../i18n";
import PortraitPlaceholder from "./PortraitPlaceholder";
import Parallax from "./Parallax";
import { ButtonLink, DemoTag } from "./primitives";

export default function PharmacyHero({ pharmacy }) {
  const { t, tx } = useT();
  const lic = pharmacy.licences[0];
  return (
    <section className="relative overflow-hidden">
      <div className="wrap grid gap-14 pb-16 pt-10 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-24 lg:pt-20">
        {/* Copy */}
        <div className="lg:col-span-7 lg:pr-10">
          <p className="eyebrow rise" style={{ "--d": 0 }}>{t("hero.eyebrow")}</p>
          <h1 className="display rise mt-5" style={{ "--d": 90 }}>
            {t("hero.h1a")} <span className="text-emerald">{t("hero.h1b")}</span>
          </h1>
          <p className="lead rise mt-6" style={{ "--d": 180 }}>
            {t("hero.lead", { name: tx(pharmacy.name), city: tx(pharmacy.city) })}
          </p>
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ "--d": 270 }}>
            <ButtonLink href="#pharmacy" variant="primary">{t("hero.explore")}</ButtonLink>
            <ButtonLink to="/stock" variant="outline">{t("hero.view")}</ButtonLink>
          </div>
          <p className="rise mt-10 border-t border-line pt-5 text-[13px] text-muted" style={{ "--d": 360 }}>
            <span className="font-semibold text-ink">{tx(pharmacy.name)}</span> · {tx(pharmacy.city)}, {tx(pharmacy.state)} · <DemoTag>{t("common.demoPharmacy")}</DemoTag>
          </p>
        </div>

        {/* Identity composition */}
        <div className="rise relative mx-auto w-full max-w-[440px] pb-20 sm:pb-24 lg:col-span-5 lg:max-w-none lg:pb-14" style={{ "--d": 200 }}>
          <div className="relative ml-auto aspect-[4/5] w-[86%] overflow-hidden bg-mint">
            <Parallax className="absolute inset-0"><PortraitPlaceholder className="size-full" /></Parallax>
            <DemoTag className="absolute right-3 top-3 bg-forest !text-white">{t("common.demoPortrait")}</DemoTag>
          </div>

          {/* licence panel */}
          <div className="absolute bottom-[26%] left-0 w-[58%] border border-line bg-white p-4 shadow-[0_18px_40px_-20px_rgba(18,60,50,0.35)] sm:p-5">
            <p className="label">{t("common.drugLicence")} · {tx(lic.form)}</p>
            <p className="mono mt-1.5 text-[13px] font-semibold text-forest sm:text-[15px]">{lic.number}</p>
            <div className="mt-3 border-t border-line pt-3">
              <p className="label">{t("common.licenceHolder")}</p>
              <p className="mt-1 text-[13px] font-medium">{tx(pharmacy.licenceHolder)}</p>
            </div>
          </div>

          {/* nameplate */}
          <div className="absolute bottom-0 right-0 w-[68%] bg-forest p-4 text-white sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">{t("common.registeredPharmacist")}</p>
            <p className="mt-1 text-sm font-bold leading-snug sm:text-base">{tx(pharmacy.pharmacist.name)}</p>
            <p className="mono mt-1.5 text-xs text-white/70">{pharmacy.pharmacist.registrationNumber}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
