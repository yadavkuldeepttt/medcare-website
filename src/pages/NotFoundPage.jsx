import { useT } from "../i18n";
import ErrorState from "../components/ErrorState";
import { ButtonLink } from "../components/primitives";

export default function NotFoundPage() {
  const { t } = useT();
  return (
    <div className="wrap py-20 sm:py-28">
      <ErrorState title={t("notfound.title")} description={t("notfound.desc")} />
      <div className="mt-8 flex justify-center"><ButtonLink to="/">{t("notfound.back")}</ButtonLink></div>
    </div>
  );
}
