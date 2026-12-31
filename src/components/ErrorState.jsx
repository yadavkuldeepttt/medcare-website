import { useT } from "../i18n";
import { Button } from "./primitives";

export default function ErrorState({ title, description, onRetry }) {
  const { t } = useT();
  return (
    <div role="alert" className="border-y border-line py-16 text-center sm:py-20">
      <p className="eyebrow !text-amber-ink">{t("common.unableToLoad")}</p>
      <h3 className="mt-3 text-2xl font-bold tracking-tight">{title ?? t("common.wentWrong")}</h3>
      <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">
        {description ?? t("common.wentWrongDesc")}
      </p>
      {onRetry && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={onRetry}>{t("common.tryAgain")}</Button>
        </div>
      )}
    </div>
  );
}
