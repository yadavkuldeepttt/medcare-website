import { useT } from "../i18n";
import { PageIntro, Button } from "../components/primitives";
import LicenceInformation from "../components/LicenceInformation";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import { useMockData } from "../lib/useMockData";

export default function LicencePage() {
  const { t } = useT();
  const { data, loading, error, reload } = useMockData("pharmacy");
  const pharmacy = { data };

  return (
    <>
      <PageIntro
        eyebrow={t("licence.eyebrow")}
        title={t("licence.title")}
        lead={t("licence.lead")}
      >
        <Button variant="outline" onClick={() => window.print()}>{t("licence.print")}</Button>
      </PageIntro>
      <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          {error ? <ErrorState onRetry={reload} /> : loading ? <SkeletonLoader variant="document" /> : <LicenceInformation pharmacy={data} variant="document" />}
        </div>
        <aside className="no-print lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="label">{t("licence.read")}</p>
            <ul className="mt-4 space-y-4 border-t border-line pt-4 text-[14px] leading-relaxed text-muted">
              <li>{t("licence.r1")}</li>
              {pharmacy.data?.isDemo !== false && (
                <>
                  <li>{t("licence.r2")}</li>
                  <li>{t("licence.r3")}</li>
                </>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
