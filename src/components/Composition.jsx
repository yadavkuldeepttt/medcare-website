import { useT } from "../i18n";

export function Mark({ text, query }) {
  const q = query?.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-emerald/15 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Inline composition for list rows: each active ingredient with its own strength, never collapsed or hidden. */
export function CompositionLine({ medicine: m, query }) {
  const { t } = useT();
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[15px] leading-snug text-ink">
      <span className="sr-only">{t("med.composition")}:</span>
      {m.composition.map((c, i) => (
        <span key={`${c.name}-${i}`} className="inline-flex items-baseline gap-x-2">
          {i > 0 && <span aria-hidden className="text-emerald">+</span>}
          <span>
            <span className="font-medium"><Mark text={c.name} query={query} /></span>{" "}
            {c.strength ? (
              <span className="mono whitespace-nowrap font-semibold text-forest"><Mark text={c.strength} query={query} /></span>
            ) : (
              <span className="text-[13px] italic text-muted">{t("med.strengthNotRecorded")}</span>
            )}
          </span>
        </span>
      ))}
    </p>
  );
}

/** Verification marker. Unverified (demo) medicines are always labelled. */
export function VerifyTag({ verified }) {
  const { t } = useT();
  if (verified) return <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">{t("med.verified")}</span>;
  return (
    <span className="inline-block rounded-[2px] bg-amber-dot/15 px-1.5 py-[3px] align-middle text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-amber-ink">
      {t("med.unverified")}
    </span>
  );
}
