import { useT } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { useQrDataUrl } from "../lib/useQrDataUrl";
import { Skeleton } from "./SkeletonLoader";

const PX_PER_MM = 96 / 25.4;
const DIMENSIONS = { A4: [210, 297], A5: [148, 210] };
const H = { fontFamily: "Manrope, Inter, sans-serif" };

/** Counter poster. Everything is sized in em so A4 and A5 print identically scaled. */
export function QRPoster({ pharmacy, url, size = "A4" }) {
  const { t, tx } = useT();
  const qr = useQrDataUrl(url, 1200);
  const tick = { position: "absolute", width: "1.6em", height: "1.6em", borderColor: "#15966B", borderStyle: "solid", borderWidth: 0 };
  return (
    <div className={`poster poster-${size.toLowerCase()}`}>
      {/* masthead */}
      <div style={{ background: "#123C32", color: "#fff", padding: "2.6em 3em 2.4em" }}>
        <p style={{ margin: 0, fontSize: "0.7em", letterSpacing: "0.18em", textTransform: "uppercase", color: "#15966B", fontWeight: 700 }}>
          {t("poster.eyebrow")}
        </p>
        <p style={{ ...H, margin: "0.5em 0 0", fontSize: "2.1em", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
          {tx(pharmacy.name)}
        </p>
        <p style={{ margin: "0.4em 0 0", fontSize: "0.85em", color: "rgba(255,255,255,.7)" }}>
          {tx(pharmacy.city)}, {tx(pharmacy.state)}
        </p>
      </div>

      <div style={{ flex: 1, padding: "2.8em 3em 0", display: "flex", flexDirection: "column" }}>
        <h2 style={{ ...H, margin: 0, fontSize: "2.7em", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.04, color: "#123C32" }}>
          {t("poster.headline")}
        </h2>

        <div style={{ position: "relative", alignSelf: "center", background: "#fff", border: "1px solid #E6EAE5", padding: "2.2em", marginTop: "2.2em" }}>
          <span style={{ ...tick, left: "0.7em", top: "0.7em", borderLeftWidth: 3, borderTopWidth: 3 }} />
          <span style={{ ...tick, right: "0.7em", top: "0.7em", borderRightWidth: 3, borderTopWidth: 3 }} />
          <span style={{ ...tick, left: "0.7em", bottom: "0.7em", borderLeftWidth: 3, borderBottomWidth: 3 }} />
          <span style={{ ...tick, right: "0.7em", bottom: "0.7em", borderRightWidth: 3, borderBottomWidth: 3 }} />
          <div style={{ width: "19em", height: "19em" }}>
            {qr ? <img src={qr} alt="" style={{ width: "100%", height: "100%", display: "block" }} /> : <Skeleton className="size-full" />}
          </div>
        </div>

        <p style={{ margin: "1.2em 0 0", textAlign: "center", fontFamily: "ui-monospace, Menlo, monospace", fontSize: "1.05em", fontWeight: 600, wordBreak: "break-all", color: "#123C32" }}>
          {url}
        </p>

        <ol style={{ listStyle: "none", margin: "auto 0 0", padding: "1.4em 0", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.2em", borderTop: "1px solid #E6EAE5" }}>
          {["qr.step1", "qr.step2", "qr.step3"].map((k, i) => (
            <li key={k} style={{ fontSize: "0.82em", lineHeight: 1.4 }}>
              <span style={{ display: "block", fontFamily: "ui-monospace, Menlo, monospace", fontSize: "0.9em", color: "#15966B", marginBottom: "0.3em" }}>0{i + 1}</span>
              {t(k)}
            </li>
          ))}
        </ol>
      </div>

      <div style={{ padding: "1em 3em 1.6em", fontSize: "0.68em", color: "#69766F", lineHeight: 1.5 }}>
        {pharmacy.isDemo && (
          <p style={{ margin: "0 0 0.3em", fontWeight: 700, letterSpacing: "0.12em", color: "#8a5a12" }}>{t("poster.demo")}</p>
        )}
        {t("poster.footer")}
      </div>
    </div>
  );
}

/** Scales the fixed-size poster to fit its container for on-screen preview. */
export function PosterPreview({ children, size }) {
  const wrap = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [w, h] = DIMENSIONS[size].map((mm) => mm * PX_PER_MM);

  useEffect(() => {
    const el = wrap.current;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div ref={wrap} className="w-full">
      <div className="poster-scaler overflow-hidden border border-line shadow-[0_30px_60px_-30px_rgba(18,60,50,0.35)]" style={{ width: w * scale, height: h * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: w, height: h }} className="poster-scale-inner">
          {children}
        </div>
      </div>
    </div>
  );
}

export default QRPoster;
