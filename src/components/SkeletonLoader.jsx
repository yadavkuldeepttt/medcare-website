import { useT } from "../i18n";
export function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

/** variant: list | document | portrait | hero */
export default function SkeletonLoader({ variant = "list", count = 6 }) {
  const { t } = useT();
  const sr = <span className="sr-only">{t("common.loading")}</span>;

  if (variant === "list")
    return (
      <div role="status" className="border-t border-line">
        {sr}
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-5 md:grid-cols-[2.2fr_1.6fr_150px_110px]">
            <div className="space-y-2.5">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="hidden h-3.5 w-40 md:block" />
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="hidden h-3.5 w-20 md:block" />
          </div>
        ))}
      </div>
    );

  if (variant === "document")
    return (
      <div role="status" className="border border-line bg-white p-8 sm:p-12">
        {sr}
        <Skeleton className="h-3 w-40" />
        <Skeleton className="mt-5 h-9 w-2/3" />
        <div className="mt-10 space-y-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="grid grid-cols-1 gap-3 border-t border-line pt-5 sm:grid-cols-[11rem_1fr]">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );

  if (variant === "portrait")
    return (
      <div role="status" className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {sr}
        <Skeleton className="aspect-[4/5] w-full lg:col-span-5" />
        <div className="space-y-5 lg:col-span-7 lg:pt-10">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-14 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="mt-8 h-24 w-full" />
        </div>
      </div>
    );

  return (
    <div role="status" className="wrap grid gap-12 py-16 lg:grid-cols-12">
      {sr}
      <div className="space-y-5 lg:col-span-7">
        <Skeleton className="h-3 w-56" />
        <Skeleton className="h-16 w-full max-w-xl" />
        <Skeleton className="h-16 w-4/5 max-w-lg" />
        <Skeleton className="mt-6 h-4 w-full max-w-md" />
      </div>
      <Skeleton className="aspect-[4/5] w-full max-w-sm lg:col-span-5" />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="wrap py-20">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-5 h-12 w-2/3 max-w-xl" />
      <div className="mt-12"><SkeletonLoader count={5} /></div>
    </div>
  );
}

export function SkeletonHero() {
  return <SkeletonLoader variant="hero" />;
}
