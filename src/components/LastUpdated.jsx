import { useT } from "../i18n";

/** Always states that stock is a periodic snapshot, never real-time. */
export default function LastUpdated({ date, nextDue, cadence = "Weekly", className = "" }) {
  const { t, fmtDate } = useT();
  return (
    <p className={`text-[13px] leading-relaxed text-muted ${className}`}>
      <span className="label mr-2">{t("updated.label")}</span>
      <time dateTime={date} className="font-semibold text-ink">{fmtDate(date)}</time>
      <span className="mx-2 text-line">|</span>
      {t("updated.snapshot", { cadence: t(`cadence.${cadence}`) })}
      {nextDue && <> · {t("updated.next", { date: fmtDate(nextDue) })}</>}
    </p>
  );
}
