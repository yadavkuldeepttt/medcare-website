import { useT } from "../i18n";
import { useMemo, useState } from "react";
import { PageIntro, Notice, DemoTag } from "../components/primitives";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import LastUpdated from "../components/LastUpdated";
import { useMockData } from "../lib/useMockData";

export default function HospitalPricingPage() {
  const { t, fmtINR } = useT();
  const { data, loading, error, reload } = useMockData("hospital");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.items.filter((r) => !s || [r.brand, r.generic, r.manufacturer].some((v) => v.toLowerCase().includes(s)));
  }, [data, q]);

  return (
    <>
      <PageIntro
        eyebrow={t("hospital.eyebrow")}
        title={t("hospital.title")}
        lead={t("hospital.lead")}
      >
        {data && <LastUpdated date={data.lastUpdated} cadence="Periodic" />}
      </PageIntro>

      <div className="wrap space-y-8 py-10 sm:py-14">
        <Notice><DemoTag force className="mr-2" />{t("hospital.notice")}</Notice>
        <p className="text-[14px] text-muted"><strong className="text-ink">PTR / PTC</strong> · {t("hospital.legend")}</p>

        {error ? (
          <ErrorState onRetry={reload} />
        ) : loading ? (
          <SkeletonLoader variant="list" count={6} />
        ) : (
          <>
            <div>
              <label htmlFor="hp-search" className="sr-only">{t("hospital.search")}</label>
              <input
                id="hp-search"
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("hospital.search")}
                className="h-14 w-full border-b-2 border-forest bg-white px-4 font-heading text-lg font-semibold outline-none transition-colors placeholder:font-medium placeholder:text-muted/70 focus:border-emerald"
              />
            </div>

            {rows.length === 0 ? (
              <EmptyState title={t("hospital.empty")} description={t("hospital.emptyDesc")} />
            ) : (
              <>
                <div className="hidden md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">Hospital pharmacy price disclosure (demo)</caption>
                    <thead>
                      <tr className="border-b border-forest">
                        {["hospital.manufacturer", "hospital.brand", "hospital.generic"].map((h) => <th key={h} scope="col" className="label pb-3 pr-4">{t(h)}</th>)}
                        <th scope="col" className="label pb-3 text-right">PTR</th>
                        <th scope="col" className="label pb-3 pl-6 text-right">PTC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="border-b border-line text-[14px] transition-colors hover:bg-mint/50">
                          <td className="py-4 pr-4 text-muted">{r.manufacturer}</td>
                          <th scope="row" className="py-4 pr-4 font-heading text-base font-bold">{r.brand}</th>
                          <td className="py-4 pr-4 text-ink/75">{r.generic}</td>
                          <td className="py-4 text-right font-semibold tabular-nums">{fmtINR(r.ptr)}</td>
                          <td className="py-4 pl-6 text-right font-semibold tabular-nums">{fmtINR(r.ptc)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="md:hidden">
                  {rows.map((r) => (
                    <li key={r.id} className="border-b border-line py-5 first:border-t">
                      <p className="font-heading text-[17px] font-bold">{r.brand}</p>
                      <p className="text-[14px] text-ink/75">{r.generic}</p>
                      <p className="mt-0.5 text-xs text-muted">{r.manufacturer}</p>
                      <dl className="mt-3 grid grid-cols-2 gap-4">
                        <div><dt className="label">PTR</dt><dd className="mt-0.5 text-lg font-bold tabular-nums">{fmtINR(r.ptr)}</dd></div>
                        <div><dt className="label">PTC</dt><dd className="mt-0.5 text-lg font-bold tabular-nums">{fmtINR(r.ptc)}</dd></div>
                      </dl>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
