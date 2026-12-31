import { useT } from "../i18n";
/** Neutral, tonal portrait placeholder. No real photograph is used for the demo pharmacist. */
export default function PortraitPlaceholder({ className = "" }) {
  const { t } = useT();
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={t("pharmacist.portraitAlt")}
    >
      <rect width="400" height="500" fill="#D7E7DD" />
      <g fill="none" stroke="#123C32" strokeOpacity=".09">
        <circle cx="200" cy="250" r="90" />
        <circle cx="200" cy="250" r="150" />
        <circle cx="200" cy="250" r="210" />
      </g>
      {/* coat */}
      <path d="M30 500c0-92 70-150 170-150s170 58 170 150z" fill="#FFFFFF" />
      <path d="M200 352l-62 148h-40l34-142zM200 352l62 148h40l-34-142z" fill="#EEF3EF" />
      {/* shirt */}
      <path d="M164 354h72l-36 112z" fill="#123C32" />
      {/* neck + head */}
      <path d="M176 296h48v62c-16 12-32 12-48 0z" fill="#6E9887" />
      <ellipse cx="200" cy="238" rx="54" ry="64" fill="#82AC9A" />
      <path d="M146 232c-4-70 104-70 108 0-18-26-88-26-108 0z" fill="#123C32" fillOpacity=".88" />
      {/* coat pocket + pen */}
      <path d="M268 440h50v-36h-50z" fill="none" stroke="#123C32" strokeOpacity=".15" />
      <path d="M300 404v-20" stroke="#15966B" strokeWidth="3" />
    </svg>
  );
}
