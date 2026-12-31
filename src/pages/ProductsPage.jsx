import { useT } from "../i18n";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PageIntro, Notice, DemoTag, Button } from "../components/primitives";
import AvailabilityIndicator from "../components/AvailabilityIndicator";
import LastUpdated from "../components/LastUpdated";
import Pagination from "../components/Pagination";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import { useMockData } from "../lib/useMockData";

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const { t, tx, lang } = useT();
  const { data, loading, error, reload } = useMockData("products");
  const pharmacy = useMockData("pharmacy");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const top = useRef(null);

  const items = useMemo(
    () => (data?.items ?? []).filter((p) => category === "all" || p.category === category),
    [data, category],
  );
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const upd = pharmacy.data?.stockUpdate;

  const pick = (c) => {
    setCategory(c);
    setPage(1);
  };
  const go = (n) => {
    setPage(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageIntro
        eyebrow={t("products.eyebrow")}
        title={t("products.title")}
        lead={t("products.lead")}
      >
        {upd && <LastUpdated date={upd.lastUpdated} nextDue={upd.nextDue} cadence={upd.cadence} />}
      </PageIntro>

      <div className="wrap space-y-8 py-10 sm:py-14">
        <Notice>
          <DemoTag className="mr-2" />
          {pharmacy.data?.isDemo !== false ? t("products.notice") : t("products.noticeLive")}{" "}
          <Link to="/stock" className="link-u font-semibold text-forest">{t("nav.availability")}</Link>.
        </Notice>

        {error ? (
          <ErrorState onRetry={reload} />
        ) : loading ? (
          <SkeletonLoader variant="list" count={6} />
        ) : (
          <>
            <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={t("search.category")}>
              <div className="flex min-w-max gap-6 border-b border-line">
                {["all", ...data.categories].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => pick(c)}
                    aria-pressed={category === c}
                    className={`relative whitespace-nowrap pb-3 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-emerald after:transition-transform ${
                      category === c ? "text-forest after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink"
                    }`}
                  >
                    {c === "all" ? t("products.all") : tx(c)}
                  </button>
                ))}
              </div>
            </div>

            <p ref={top} className="scroll-mt-24 text-[13px] text-muted" aria-live="polite">
              {t("products.count", { n: items.length })}
            </p>

            {items.length ? (
              <>
                <ul className="grid grid-cols-1 gap-x-14 border-t border-forest md:grid-cols-2">
                  {shown.map((p) => (
                    <li key={p.id} className="flex items-start justify-between gap-4 border-b border-line py-5 transition-colors hover:bg-mint/50">
                      <div className="min-w-0">
                        <p className="font-heading text-[17px] font-bold leading-snug tracking-tight">{lang === "hi" && p.name_hi ? p.name_hi : tx(p.name)}</p>
                        <p className="mt-0.5 text-[14px] text-ink/70">{lang === "hi" && p.description_hi ? p.description_hi : tx(p.description)}</p>
                        <p className="mt-1 text-xs text-muted">{tx(p.category)}</p>
                      </div>
                      <AvailabilityIndicator status={p.status} />
                    </li>
                  ))}
                </ul>
                <Pagination page={current} pageCount={pageCount} onPage={go} total={items.length} pageSize={PAGE_SIZE} label="products" />
              </>
            ) : (
              <EmptyState title={t("products.empty")} action={<Button variant="outline" onClick={() => pick("all")}>{t("products.showAll")}</Button>} />
            )}
          </>
        )}
      </div>
    </>
  );
}
