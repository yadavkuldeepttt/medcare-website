import { useT } from "../i18n";
import PortraitPlaceholder from "./PortraitPlaceholder";
import Parallax from "./Parallax";
import { DemoTag, Field } from "./primitives";

export function PortraitFrame({ className = "", caption = true }) {
  const { t } = useT();
  return (
    <figure className={className}>
      <div className="relative aspect-[4/5] overflow-hidden bg-mint">
        <Parallax className="absolute inset-0"><PortraitPlaceholder className="size-full" /></Parallax>
        <DemoTag className="absolute left-3 top-3 bg-forest !text-white">{t("common.demoPortrait")}</DemoTag>
      </div>
      {caption && (
        <figcaption className="mt-3 text-xs text-muted">
          {t("pharmacist.caption")}
        </figcaption>
      )}
    </figure>
  );
}

/** Large editorial pharmacist presentation. `page` adds the professional information list. */
export default function PharmacistFeature({ pharmacist, pharmacy, page = false }) {
  const { t, tx } = useT();
  return (
    <div className={`grid items-start ${page ? "grid-cols-1 gap-10" : "grid-cols-[6.5rem_minmax(0,1fr)] gap-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8"} lg:grid-cols-12 lg:gap-16`}>
      <PortraitFrame caption={page} className={`lg:col-span-5 ${page ? "mx-auto w-full max-w-[340px] lg:max-w-none lg:sticky lg:top-28" : ""}`} />
      <div className="lg:col-span-7 lg:pt-6">
        <p className="eyebrow">{t("pharmacist.eyebrow")}</p>
        {page ? (
          <h1 className="title-xl mt-4">{tx(pharmacist.name)}</h1>
        ) : (
          <h3 className="title-xl mt-2 !text-[1.75rem] sm:mt-4 sm:!text-[2.25rem] lg:!text-[4rem]">{tx(pharmacist.name)}</h3>
        )}

        <div className="mt-4 border-y border-forest/15 py-4 sm:mt-8 sm:py-6">
          <p className="label">{t("pharmacist.regLabel")}</p>
          <p className="mono mt-2 text-xl font-semibold text-forest min-[400px]:text-2xl sm:text-4xl">{pharmacist.registrationNumber}</p>
          <DemoTag className="mt-3">{t("common.demoCredential")}</DemoTag>
        </div>

        {page && (
          <dl className="mt-10">
            <Field label={t("pharmacist.role")}>{t("pharmacist.roleValue")}</Field>
            <Field label={t("pharmacist.registeredWith")}>{tx(pharmacist.council)}</Field>
            <Field label={t("pharmacist.practisingAt")}>
              {tx(pharmacy.name)}
              <span className="block text-muted">{tx(pharmacy.city)}, {tx(pharmacy.state)}</span>
            </Field>
            {pharmacy.isDemo !== false && (
              <Field label={t("pharmacist.status")}>
                {t("pharmacist.statusValue")}
              </Field>
            )}
            <div className="border-t border-line" />
          </dl>
        )}
      </div>
    </div>
  );
}
