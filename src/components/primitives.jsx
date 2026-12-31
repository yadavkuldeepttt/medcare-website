import { useT } from "../i18n";
import { usePharmacy } from "../lib/DataProvider";
import { Link } from "react-router-dom";

const BTN =
  "group inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-[3px] px-6 text-sm font-semibold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40";
const VARIANT = {
  primary: "bg-forest text-white hover:bg-emerald",
  accent: "bg-emerald text-white hover:bg-forest",
  outline: "border border-forest/25 text-forest hover:border-forest hover:bg-forest hover:text-white",
  light: "bg-white text-forest hover:bg-mint",
  ghostLight: "border border-white/30 text-white hover:border-white hover:bg-white/10",
};

export function ButtonLink({ to, href, variant = "primary", children, className = "", ...rest }) {
  const cls = `${BTN} ${VARIANT[variant]} ${className}`;
  return href ? (
    <a href={href} className={cls} {...rest}>{children}</a>
  ) : (
    <Link to={to} viewTransition className={cls} {...rest}>{children}</Link>
  );
}

export function Button({ variant = "primary", className = "", children, ...rest }) {
  return (
    <button type="button" className={`${BTN} ${VARIANT[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function TextLink({ to, children, className = "" }) {
  return (
    <Link to={to} viewTransition className={`inline-flex items-center text-sm font-semibold text-forest ${className}`}>
      <span className="link-u">{children}</span>
    </Link>
  );
}

/** Marks fictional data wherever it appears. */
export function DemoTag({ children, dark = false, force = false, className = "" }) {
  const { t } = useT();
  const demo = usePharmacy().isDemo !== false;
  if (!demo && !force) return null;
  return (
    <span
      className={`inline-block rounded-[2px] px-1.5 py-[3px] text-[10px] font-bold uppercase leading-none tracking-[0.14em] ${
        dark ? "bg-white/15 text-white" : "bg-amber-dot/15 text-amber-ink"
      } ${className}`}
    >
      {children ?? t("common.demo")}
    </span>
  );
}

export function PageIntro({ eyebrow, title, lead, children }) {
  return (
    <header className="border-b border-line">
      <div className="wrap py-14 sm:py-20 lg:py-24">
        <p className="eyebrow rise" style={{ "--d": 0 }}>{eyebrow}</p>
        <h1 className="title-xl rise mt-4 max-w-3xl" style={{ "--d": 80 }}>{title}</h1>
        {lead && <p className="lead rise mt-5" style={{ "--d": 160 }}>{lead}</p>}
        {children && <div className="rise no-print mt-7 flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--d": 240 }}>{children}</div>}
      </div>
    </header>
  );
}

/** Quiet inline notice, used for DEMO and non-real-time disclaimers. */
export function Notice({ children, tone = "demo" }) {
  const t = tone === "demo" ? "border-amber-dot/40 bg-amber-dot/[0.07]" : "border-line bg-white";
  return (
    <p className={`border-l-2 py-3 pl-4 pr-3 text-sm leading-relaxed text-ink/80 ${t}`}>{children}</p>
  );
}

/** A labelled value in a ruled definition list. */
export function Field({ label, children, mono = false }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-t border-line py-4 sm:grid-cols-[11rem_1fr] sm:gap-6 sm:py-5">
      <dt className="label pt-1">{label}</dt>
      <dd className={`text-[15px] font-medium leading-relaxed ${mono ? "mono text-lg font-semibold" : ""}`}>{children}</dd>
    </div>
  );
}
