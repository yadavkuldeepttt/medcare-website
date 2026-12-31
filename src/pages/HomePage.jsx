import { useT } from "../i18n";
import PharmacyHero from "../components/PharmacyHero";
import PharmacyIdentity from "../components/PharmacyIdentity";
import LicenceInformation from "../components/LicenceInformation";
import PharmacistFeature from "../components/PharmacistFeature";
import InformationSection from "../components/InformationSection";
import MedicineSearch from "../components/MedicineSearch";
import MedicineAvailabilityList from "../components/MedicineAvailabilityList";
import LastUpdated from "../components/LastUpdated";
import QRCodeSection from "../components/QRCodeSection";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import Reveal from "../components/Reveal";
import { Button, DemoTag, Notice, TextLink } from "../components/primitives";
import { useMockData } from "../lib/useMockData";
import { useCatalogue } from "../lib/useCatalogue";
import { usePharmacy } from "../lib/DataProvider";

const PREVIEW = 6;

export default function HomePage() {
  const { t } = useT();
  const { data, loading, error, reload } = useMockData("pharmacy");
  const stock = useMockData("stock").data;
  const cat = useCatalogue(stock.items);

  if (error) return <div className="wrap py-24"><ErrorState onRetry={reload} /></div>;
  if (loading) return <SkeletonLoader variant="hero" />;

  const filtering = cat.query || cat.category !== "all" || cat.status !== "all";
  const shown = filtering ? cat.results.slice(0, 6) : cat.results.slice(0, PREVIEW);

  return (
    <>
      <PharmacyHero pharmacy={data} />

      <InformationSection
        id="pharmacy"
        index="01"
        title={t("home.s1.title")}
        lead={t("home.s1.lead")}
        aside={<TextLink to="/licence">{t("home.s1.link")}</TextLink>}
      >
        <PharmacyIdentity pharmacy={data} />
        <div className="mt-12"><LicenceInformation pharmacy={data} /></div>
      </InformationSection>

      <section id="pharmacist" className="scroll-mt-20 border-t border-line bg-mint/60">
        <div className="wrap section-y">
          <Reveal>
            <p className="mono text-sm text-emerald">02</p>
            <p className="label mt-2">{t("common.registeredPharmacist")}</p>
          </Reveal>
          <Reveal className="mt-8" delay={80}>
            <PharmacistFeature pharmacist={data.pharmacist} pharmacy={data} />
          </Reveal>
          <Reveal className="mt-10" delay={120}><TextLink to="/pharmacist">{t("home.s2.link")}</TextLink></Reveal>
        </div>
      </section>

      <InformationSection
        id="medicines"
        index="03"
        title={t("home.s3.title")}
        lead={t("home.s3.lead")}
        aside={<LastUpdated date={data.stockUpdate.lastUpdated} nextDue={data.stockUpdate.nextDue} cadence={data.stockUpdate.cadence} />}
      >
        <div className="space-y-6">
          {data.isDemo !== false && <Notice><DemoTag className="mr-2" />{t("home.s3.notice")}</Notice>}
          <MedicineSearch
            query={cat.query}
            onQuery={cat.setQuery}
            category={cat.category}
            onCategory={cat.setCategory}
            status={cat.status}
            onStatus={cat.setStatus}
            form={cat.form}
            onForm={cat.setForm}
            categories={stock.categories}
            items={stock.items}
          />
          <p className="text-[13px] text-muted" aria-live="polite">
            {filtering ? (cat.results.length === 1 ? t("home.s3.match1") : t("home.s3.matches", { n: cat.results.length })) : t("home.s3.showing", { n: shown.length, total: stock.items.length })}
          </p>
          {cat.results.length ? (
            <>
              <MedicineAvailabilityList items={shown} query={cat.query} />
              <TextLink to="/stock">{t("home.s3.open")}</TextLink>
            </>
          ) : (
            <EmptyState
              title={t("empty.title")}
              description={t("empty.desc")}
              action={<Button variant="outline" onClick={cat.reset}>{t("empty.clearShort")}</Button>}
            />
          )}
        </div>
      </InformationSection>

      <QRCodeSection pharmacy={data} />

      <section className="border-t border-line">
        <div className="wrap flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-muted">
            <span className="font-semibold text-ink">{t("home.hospital.q")}</span> {t("home.hospital.d")}
          </p>
          <TextLink to="/hospital-pricing">{t("home.hospital.link")}</TextLink>
        </div>
      </section>
    </>
  );
}
