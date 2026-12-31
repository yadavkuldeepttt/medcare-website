import { useT } from "../i18n";
const range = (page, count) => {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  const out = new Set([1, count, page - 1, page, page + 1]);
  const nums = [...out].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  return nums.flatMap((n, i) => (i && n - nums[i - 1] > 1 ? ["…", n] : [n]));
};

const btn =
  "inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap px-3 text-sm font-semibold transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-30";

export default function Pagination({ page, pageCount, onPage, total, pageSize, label = "medicines" }) {
  const { t } = useT();
  if (pageCount <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav aria-label={t("page.nextPrev")} className="flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
      <p className="text-[13px] text-muted" aria-live="polite">
        {t("page.range", { from, to, total, label: t(`page.${label}`) })}
      </p>
      <div className="flex items-center">
        <button type="button" className={`${btn} text-forest hover:bg-mint`} onClick={() => onPage(page - 1)} disabled={page === 1} aria-label={t("page.prevAria")}>
          {t("page.prev")}
        </button>

        {/* compact indicator on phones, numbered on larger screens */}
        <span className="px-3 text-sm font-semibold sm:hidden">{t("page.of", { p: page, n: pageCount })}</span>
        <div className="hidden sm:flex">
          {range(page, pageCount).map((n, i) =>
            n === "…" ? (
              <span key={`e${i}`} className="grid h-11 w-8 place-items-center text-muted">…</span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => onPage(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={t("page.goTo", { n })}
                className={`${btn} ${n === page ? "bg-forest text-white" : "text-ink/70 hover:bg-mint"}`}
              >
                {n}
              </button>
            ),
          )}
        </div>

        <button type="button" className={`${btn} text-forest hover:bg-mint`} onClick={() => onPage(page + 1)} disabled={page === pageCount} aria-label={t("page.nextAria")}>
          {t("page.next")}
        </button>
      </div>
    </nav>
  );
}
