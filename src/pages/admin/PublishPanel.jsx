import { useState } from "react";
import { useT } from "../../i18n";
import { useData } from "../../lib/DataProvider";
import { adminApi } from "../../lib/adminApi";
import { Button } from "../../components/primitives";

export default function PublishPanel({ onFlash }) {
  const { t, fmtDate } = useT();
  const data = useData();
  const u = data.pharmacy.stockUpdate;
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      await adminApi.publish();
      await data.refresh({ fresh: true });
      onFlash(t("admin.publish.done"));
    } catch (e) {
      onFlash(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h3 className="font-heading text-xl font-bold tracking-tight">{t("admin.publish.title")}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">{t("admin.publish.lead")}</p>

      <dl className="mt-8 border-t border-forest">
        <p className="label pt-4">{t("admin.publish.current")}</p>
        <div className="mt-2 grid grid-cols-2 gap-4 border-b border-line pb-5">
          <div><dt className="text-xs text-muted">{t("admin.publish.last")}</dt><dd className="font-heading text-lg font-bold">{fmtDate(u.lastUpdated)}</dd></div>
          <div><dt className="text-xs text-muted">{t("admin.publish.next")}</dt><dd className="font-heading text-lg font-bold">{fmtDate(u.nextDue)}</dd></div>
        </div>
      </dl>

      <div className="mt-6"><Button onClick={go} disabled={busy}>{busy ? t("admin.saving") : t("admin.publish.button")}</Button></div>
    </div>
  );
}
