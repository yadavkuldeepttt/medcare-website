import { useT } from "../i18n";
import { useQrDataUrl } from "../lib/useQrDataUrl";
import { Skeleton } from "./SkeletonLoader";
import { ButtonLink } from "./primitives";

const STEPS = ["qr.step1", "qr.step2", "qr.step3"];

/** The code on a white plate with registration ticks, like an ID badge. */
export function QRPlate({ url, name, className = "" }) {
  const { t, tx } = useT();
  const qr = useQrDataUrl(url);
  const tick = "absolute size-5 border-emerald";
  return (
    <div className={`relative bg-white p-6 sm:p-8 ${className}`}>
      <span className={`${tick} left-3 top-3 border-l-2 border-t-2`} aria-hidden />
      <span className={`${tick} right-3 top-3 border-r-2 border-t-2`} aria-hidden />
      <span className={`${tick} bottom-3 left-3 border-b-2 border-l-2`} aria-hidden />
      <span className={`${tick} bottom-3 right-3 border-b-2 border-r-2`} aria-hidden />
      <div className="aspect-square w-full">
        {qr ? <img src={qr} alt={t("qr.alt", { url })} className="size-full" /> : <Skeleton className="size-full" />}
      </div>
      <p className="mt-4 text-center font-heading text-sm font-bold">{tx(name)}</p>
      <p className="mono mt-0.5 break-all text-center text-[11px] text-muted">{url}</p>
    </div>
  );
}

/** Dark "digital identity" band used on the homepage. */
export default function QRCodeSection({ pharmacy }) {
  const { t } = useT();
  const url = window.location.origin;
  return (
    <section id="qr" className="scroll-mt-20 bg-forest text-white">
      <div className="wrap section-y grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <p className="mono text-sm text-emerald">04</p>
          <h2 className="h-section mt-3 max-w-xl">{t("qr.band.title")}</h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            {t("qr.band.lead")}
          </p>
          <ol className="mt-8 max-w-md border-t border-white/15">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-baseline gap-4 border-b border-white/15 py-3.5 text-[15px]">
                <span className="mono text-xs text-emerald">0{i + 1}</span>
                {t(s)}
              </li>
            ))}
          </ol>
          <div className="mt-8"><ButtonLink to="/qr" variant="light">{t("qr.band.cta")}</ButtonLink></div>
        </div>
        <div className="mx-auto w-full max-w-[230px] sm:max-w-[300px] lg:col-span-4 lg:col-start-9 lg:max-w-none">
          <QRPlate url={url} name={pharmacy.name} />
        </div>
      </div>
    </section>
  );
}
