import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function useQrDataUrl(text, width = 960) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let alive = true;
    if (!text) {
      setUrl(null);
      return;
    }
    QRCode.toDataURL(text, {
      width,
      margin: 1,
      errorCorrectionLevel: "H",
      color: { dark: "#123C32", light: "#FFFFFF" },
    })
      .then((d) => alive && setUrl(d))
      .catch(() => alive && setUrl(null));
    return () => {
      alive = false;
    };
  }, [text, width]);

  return url;
}
