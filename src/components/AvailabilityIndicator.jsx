import { useT } from "../i18n";
const MAP = {
  in_stock: { color: "#15966B", text: "text-forest" },
  low: { color: "#C98A1B", text: "text-amber-ink" },
  out_of_stock: { color: "#69766F", text: "text-muted" },
};

/** Shape + label, not colour alone: filled = in stock, half = limited, ring = out of stock. */
export default function AvailabilityIndicator({ status }) {
  const { t } = useT();
  const m = MAP[status] ?? MAP.out_of_stock;
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-semibold ${m.text}`}>
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
        <circle cx="6" cy="6" r="4.9" fill="none" stroke={m.color} strokeWidth="1.4" />
        {status === "in_stock" && <circle cx="6" cy="6" r="3.2" fill={m.color} />}
        {status === "low" && <path d="M6 2.8a3.2 3.2 0 0 0 0 6.4z" fill={m.color} />}
      </svg>
      {t(`status.${status in MAP ? status : "out_of_stock"}`)}
    </span>
  );
}
