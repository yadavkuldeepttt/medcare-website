import { useT } from "../i18n";
import { Fragment, useState } from "react";
import AvailabilityIndicator from "./AvailabilityIndicator";
import MedicineDrawer from "./MedicineDrawer";
import { CompositionLine, Mark, VerifyTag } from "./Composition";

const COLS = "md:grid-cols-[minmax(0,1fr)_9.5rem_6.5rem]";

export default function MedicineAvailabilityList({ items, query = "", grouped = false, all = items }) {
  const { t, tx, fmtDate } = useT();
  const [openId, setOpenId] = useState(null);
  const selected = openId && (all.find((m) => m.id === openId) ?? items.find((m) => m.id === openId));
  let lastLetter = "";
  return (
    <div>
      <div className={`hidden gap-6 border-b border-forest px-1 pb-3 md:grid ${COLS}`}>
        <span className="label">{t("list.medicine")} · {t("med.composition")}</span>
        <span className="label">{t("list.availability")}</span>
        <span className="label text-right">{t("list.updated")}</span>
      </div>

      <ul>
        {items.map((m) => {
          const letter = m.brand[0].toUpperCase();
          const showLetter = grouped && letter !== lastLetter;
          lastLetter = letter;
          const meta = [tx(m.form), m.manufacturer, m.pack].filter(Boolean);
          return (
            <Fragment key={m.id}>
              {showLetter && (
                <li aria-hidden className="flex items-center gap-4 pb-1 pt-8 first:pt-4">
                  <span className="font-heading text-sm font-bold text-emerald">{letter}</span>
                  <span className="h-px flex-1 bg-line" />
                </li>
              )}
              <li className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpenId(m.id)}
                  aria-haspopup="dialog"
                  aria-label={t("med.viewDetails", { name: m.brand })}
                  className={`group grid w-full grid-cols-[1fr_auto] items-start gap-x-4 gap-y-2 px-1 py-5 text-left transition-colors hover:bg-mint/50 md:items-center md:gap-6 md:py-6 ${COLS}`}
                >
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-heading text-[19px] font-bold leading-snug tracking-tight sm:text-[21px]">
                      <span><Mark text={m.brand} query={query} /></span>
                      {!m.verified && <VerifyTag verified={false} />}
                    </p>
                    <div className="mt-1.5">
                      <CompositionLine medicine={m} query={query} />
                    </div>
                    <p className="mt-2 text-[13px] text-muted">
                      {meta.length ? meta.join(" · ") : t("med.notRecorded")}
                      <span className="mx-1.5 text-line">|</span>
                      {tx(m.category)}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:block">
                    <AvailabilityIndicator status={m.status} />
                    <span className="text-[12px] text-muted md:hidden">{t("list.updatedOn", { date: fmtDate(m.updated) })}</span>
                  </div>
                  <span className="hidden whitespace-nowrap text-right text-[13px] text-muted md:block">{fmtDate(m.updated)}</span>
                </button>
              </li>
            </Fragment>
          );
        })}
      </ul>

      {selected && <MedicineDrawer medicine={selected} all={all} onClose={() => setOpenId(null)} />}
    </div>
  );
}
