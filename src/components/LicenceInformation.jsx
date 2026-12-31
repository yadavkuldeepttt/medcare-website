import { useT } from "../i18n";
import { DemoTag, Field } from "./primitives";
import Reveal from "./Reveal";

/** summary: compact ruled list for the homepage. document: full structured sheet. */
export default function LicenceInformation({ pharmacy, variant = "summary" }) {
  const { t, tx } = useT();
  const { address } = pharmacy;
  const demo = pharmacy.isDemo !== false;

  if (variant === "summary")
    return (
      <dl>
        {pharmacy.licences.map((l) => (
          <Field key={l.id} label={tx(l.form)} mono>
            {l.number}
            <DemoTag className="ml-3 align-middle">Demo</DemoTag>
          </Field>
        ))}
        <Field label={t("common.licenceHolder")}>{tx(pharmacy.licenceHolder)}</Field>
        <div className="border-t border-line" />
      </dl>
    );

  return (
    <article className="border border-line bg-white" aria-label={t("licence.sheetAria")}>
      <div className="flex items-center justify-between gap-4 border-b border-line bg-forest px-6 py-4 text-white sm:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">{t("licence.sheet")}</p>
        <DemoTag dark>{t("common.demoDocument")}</DemoTag>
      </div>

      <div className="px-6 py-8 sm:px-10 sm:py-12">
        <p className="label">{t("common.firmName")}</p>
        <h2 className="h-section mt-2">{tx(pharmacy.name)}</h2>

        {pharmacy.licences.map((l, i) => (
          <section key={l.id} className="mt-12" aria-labelledby={`${l.id}-h`}>
            <div className="flex items-baseline gap-4">
              <span className="mono text-sm text-emerald">{String(i + 1).padStart(2, "0")}</span>
              <h3 id={`${l.id}-h`} className="text-lg font-bold tracking-tight">{t("licence.itemTitle", { form: tx(l.form) })}</h3>
            </div>
            <dl className="mt-4">
              <Field label={t("licence.type")}>{tx(l.scope)}</Field>
              <Field label={t("licence.number")} mono><Reveal as="span" clip className="inline-block">{l.number}</Reveal></Field>
              <Field label={t("common.licenceHolder")}>{tx(pharmacy.licenceHolder)}</Field>
              <div className="border-t border-line" />
            </dl>
          </section>
        ))}

        <section className="mt-12" aria-labelledby="premises-h">
          <h3 id="premises-h" className="text-lg font-bold tracking-tight">{t("common.premises")}</h3>
          <dl className="mt-4">
            <Field label={t("common.address")}>
              {address.lines.map((l) => (
                <span key={l} className="block">{tx(l)}</span>
              ))}
              <span className="block">{tx(address.city)}, {tx(address.state)} – {address.pin}</span>
            </Field>
            <div className="border-t border-line" />
          </dl>
        </section>
      </div>

      <div className="border-t border-line bg-ivory px-6 py-4 text-xs leading-relaxed text-muted sm:px-10">
        {demo ? t("licence.footer") : t("licence.footerLive")}
      </div>
    </article>
  );
}
