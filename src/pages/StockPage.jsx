import { useT } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageIntro, Notice, DemoTag, Button } from "../components/primitives";
import MedicineSearch from "../components/MedicineSearch";
import MedicineAvailabilityList from "../components/MedicineAvailabilityList";
import LastUpdated from "../components/LastUpdated";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import Pagination from "../components/Pagination";
import EmptyState from "../components/EmptyState";
import { useMockData } from "../lib/useMockData";
import { useCatalogue } from "../lib/useCatalogue";

export default function StockPage() {
  const { t } = useT();
  const stock = useMockData("stock");
  const pharmacy = useMockData("pharmacy");
  const [params, setParams] = useSearchParams();
  const cat = useCatalogue(stock.data?.items, 8, params.get("q") ?? "");
  const [copied, setCopied] = useState(false);

  // Keep the address bar in sync so any search can be shared as a link.
  useEffect(() => {
    const next = new URLSearchParams(params);
    cat.query.trim() ? next.set("q", cat.query.trim()) : next.delete("q");
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [cat.query]);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the address bar already holds the link */
    }
  };
  const top = useRef(null);
  const go = (n) => {
    cat.setPage(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const upd = pharmacy.data?.stockUpdate;

  return (
    <>
      <PageIntro
        eyebrow={t("stock.eyebrow")}
        title={t("stock.title")}
        lead={t("stock.lead")}
      >
        {upd && <LastUpdated date={upd.lastUpdated} nextDue={upd.nextDue} cadence={upd.cadence} />}
      </PageIntro>

      <div className="wrap space-y-8 py-10 sm:py-14">
        <Notice><DemoTag className="mr-2" />{pharmacy.data?.isDemo !== false ? t("stock.notice") : t("stock.noticeLive")}</Notice>

        {stock.error ? (
          <ErrorState onRetry={stock.reload} />
        ) : (
          <>
            <MedicineSearch
              query={cat.query}
              onQuery={cat.setQuery}
              category={cat.category}
              onCategory={cat.setCategory}
              status={cat.status}
              onStatus={cat.setStatus}
            form={cat.form}
            onForm={cat.setForm}
              categories={stock.data?.categories ?? []}
              items={stock.data?.items}
            />
            {stock.loading ? (
              <SkeletonLoader variant="list" count={8} />
            ) : (
              <>
                <div ref={top} className="flex scroll-mt-24 items-center justify-between gap-4 text-[13px] text-muted">
                  <p aria-live="polite">{t("stock.count", { n: cat.results.length, total: stock.data.items.length })}</p>
                  {cat.query.trim() && (
                    <button type="button" onClick={share} className="link-u font-semibold text-forest">{copied ? t("search.copied") : t("search.share")}</button>
                  )}
                </div>
                {cat.results.length ? (
                  <>
                    <MedicineAvailabilityList items={cat.paged} query={cat.query} grouped={!cat.query} all={stock.data.items} />
                    <Pagination page={cat.page} pageCount={cat.pageCount} onPage={go} total={cat.results.length} pageSize={cat.pageSize} />
                  </>
                ) : (
                  <EmptyState
                    title={t("empty.title")}
                    description={t("empty.desc")}
                    action={<Button variant="outline" onClick={cat.reset}>{t("empty.clear")}</Button>}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
