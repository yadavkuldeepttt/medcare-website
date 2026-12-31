import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useT } from "../i18n";
import AvailabilityIndicator from "./AvailabilityIndicator";
import { VerifyTag } from "./Composition";
import { sameIngredientListings, compositionText } from "../lib/medicine";

const FOCUSABLE = "a[href],button:not([disabled]),[tabindex]:not([tabindex='-1'])";

function Row({ label, children }) {
  const { t } = useT();
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-line py-3.5 sm:grid-cols-[9rem_1fr]">
      <dt className="label pt-0.5">{label}</dt>
      <dd className="text-[15px] font-medium leading-relaxed">{children || <span className="font-normal text-muted">{t("med.notRecorded")}</span>}</dd>
    </div>
  );
}

/** Detail sheet: right-hand panel on desktop, bottom sheet on phones. Composition is repeated in full here. */
export default function MedicineDrawer({ medicine: m, all, onClose }) {
  const { t, tx, fmtDate } = useT();
  const panel = useRef(null);
  const related = sameIngredientListings(m, all);
  const missing = m.composition.every((c) => !c.strength);

  useEffect(() => {
    const prev = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector("[data-close]")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const nodes = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch" role="presentation">
      <div className="scrim absolute inset-0 bg-forest/40" onClick={onClose} aria-hidden />
      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${t("med.details")}: ${m.brand}`}
        className="drawer relative flex max-h-[92dvh] w-full flex-col overflow-hidden border-t-2 border-forest bg-ivory md:max-h-none md:w-[34rem] md:border-l-2 md:border-t-0"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line bg-white px-6 py-5 sm:px-8">
          <div className="min-w-0">
            <p className="label">{t("med.details")}</p>
            <h2 className="mt-1.5 break-words font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{m.brand}</h2>
            <div className="mt-2"><VerifyTag verified={m.verified} /></div>
          </div>
          <button type="button" data-close onClick={onClose} aria-label={t("med.close")} className="grid size-11 shrink-0 place-items-center text-muted transition-colors hover:text-forest">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <section aria-labelledby="comp-h">
            <h3 id="comp-h" className="label text-forest">{t("med.composition")}</h3>
            <table className="mt-3 w-full border-t-2 border-forest text-left">
              <thead className="sr-only">
                <tr><th>{t("med.ingredient")}</th><th>{t("med.strength")}</th></tr>
              </thead>
              <tbody>
                {m.composition.map((c, i) => (
                  <tr key={`${c.name}-${i}`} className="border-b border-line align-baseline">
                    <th scope="row" className="py-3.5 pr-4 text-[16px] font-semibold">{c.name}</th>
                    <td className="py-3.5 text-right">
                      {c.strength ? <span className="mono text-[17px] font-bold text-forest">{c.strength}</span> : <span className="text-[13px] italic text-muted">{t("med.strengthNotRecorded")}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {missing && m.strength && <p className="mt-2 text-[13px] text-muted">{t("med.combinedStrength", { s: m.strength })}</p>}
          </section>

          <dl className="mt-8">
            <Row label={t("med.generic")}>{m.generic}</Row>
            <Row label={t("med.form")}>{tx(m.form)}</Row>
            <Row label={t("med.pack")}>{m.pack}</Row>
            <Row label={t("med.manufacturer")}>{m.manufacturer}</Row>
            <Row label={t("med.category")}>{tx(m.category)}</Row>
            <Row label={t("med.availability")}><AvailabilityIndicator status={m.status} /></Row>
            <Row label={t("med.updated")}><time dateTime={m.updated}>{fmtDate(m.updated)}</time></Row>
            <div className="border-t border-line" />
          </dl>

          <p className={`mt-6 border-l-2 py-3 pl-4 pr-3 text-[13px] leading-relaxed text-ink/80 ${m.verified ? "border-emerald bg-mint/50" : "border-amber-dot/40 bg-amber-dot/[0.07]"}`}>
            {m.verified ? t("med.verifiedNote") : t("med.unverifiedNote")} {t("med.askPharmacist")}
          </p>

          {related.length > 0 && (
            <section className="mt-8" aria-labelledby="rel-h">
              <h3 id="rel-h" className="label text-forest">{t("med.relatedTitle")}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{t("med.relatedNote")}</p>
              <ul className="mt-3 border-t border-line">
                {related.map((r) => (
                  <li key={r.id} className="border-b border-line py-3">
                    <p className="flex items-baseline justify-between gap-4">
                      <span className="font-heading font-bold">{r.brand}</span>
                      <AvailabilityIndicator status={r.status} />
                    </p>
                    <p className="mt-0.5 text-[13px] text-muted">{compositionText(r)} · {tx(r.form)}{r.manufacturer && ` · ${r.manufacturer}`}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
}
