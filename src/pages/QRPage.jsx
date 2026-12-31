import { useT } from "../i18n";
import { useState } from "react";
import QRCode from "qrcode";
import { PageIntro, Button, Notice } from "../components/primitives";
import { QRPlate } from "../components/QRCodeSection";
import { QRPoster, PosterPreview } from "../components/QRPoster";
import { usePharmacy } from "../lib/DataProvider";

export default function QRPage() {
  const { t } = useT();
  const pharmacy = usePharmacy();
  const [url, setUrl] = useState(() => window.location.origin);
  const [size, setSize] = useState("A4");
  const valid = /^https?:\/\/\S+$/i.test(url);

  const downloadPng = async () => {
    const data = await QRCode.toDataURL(url, { width: 1200, margin: 2, errorCorrectionLevel: "H", color: { dark: "#123C32", light: "#FFFFFF" } });
    const a = document.createElement("a");
    a.href = data;
    a.download = "medcare-pharmacy-qr.png";
    a.click();
  };

  return (
    <>
      <style>{`@media print { @page { size: ${size}; margin: 0; } }`}</style>

      <div className="no-print">
        <PageIntro
          eyebrow={t("qr.eyebrow")}
          title={t("qr.title")}
          lead={t("qr.lead")}
        />
      </div>

      <div className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-14">
        <div className="no-print space-y-8 lg:col-span-5">
          <div className="mx-auto max-w-[320px] border border-line lg:mx-0">
            <QRPlate url={url} name={pharmacy.name} />
          </div>

          <div>
            <label htmlFor="site-url" className="label">{t("qr.url")}</label>
            <input
              id="site-url"
              value={url}
              onChange={(e) => setUrl(e.target.value.trim())}
              aria-invalid={!valid}
              inputMode="url"
              autoCapitalize="off"
              spellCheck={false}
              className="mono mt-2 h-12 w-full border-b-2 border-forest bg-white px-3 text-sm outline-none transition-colors focus:border-emerald aria-[invalid=true]:border-amber-dot"
            />
            <p className="mt-2 text-xs text-muted">{t("qr.urlHelp")}</p>
          </div>

          <div>
            <p className="label">{t("qr.size")}</p>
            <div className="mt-2 inline-flex border border-line bg-white p-0.5" role="group" aria-label={t("qr.size")}>
              {["A4", "A5"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={`h-11 w-20 text-sm font-semibold transition-all active:scale-95 ${size === s ? "bg-forest text-white" : "text-muted hover:text-ink"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Button onClick={() => window.print()} disabled={!valid}>{t("qr.print")}</Button>
            <Button variant="outline" onClick={downloadPng} disabled={!valid}>{t("qr.download")}</Button>
          </div>
          <p className="text-xs text-muted">{t("qr.pdfTip")}</p>
          {pharmacy.isDemo !== false && <Notice>{t("qr.demoNote")}</Notice>}
        </div>

        <div className="min-w-0 lg:col-span-7">
          <p className="no-print label mb-3">{t("qr.preview", { size })}</p>
          <PosterPreview size={size}>
            <QRPoster pharmacy={pharmacy} url={valid ? url : "https://"} size={size} />
          </PosterPreview>
        </div>
      </div>
    </>
  );
}
