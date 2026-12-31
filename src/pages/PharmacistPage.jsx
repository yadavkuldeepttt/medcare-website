import PharmacistFeature from "../components/PharmacistFeature";
import SkeletonLoader from "../components/SkeletonLoader";
import ErrorState from "../components/ErrorState";
import { useMockData } from "../lib/useMockData";

export default function PharmacistPage() {
  const { data, loading, error, reload } = useMockData("pharmacy");
  return (
    <div className="wrap py-10 sm:py-16 lg:py-20">
      {error ? (
        <ErrorState onRetry={reload} />
      ) : loading ? (
        <SkeletonLoader variant="portrait" />
      ) : (
        <PharmacistFeature pharmacist={data.pharmacist} pharmacy={data} page />
      )}
    </div>
  );
}
