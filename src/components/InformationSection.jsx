import Reveal from "./Reveal";

/** Editorial section: numbered, sticky title column on the left, content on the right. */
export default function InformationSection({ id, index, title, lead, tone = "plain", aside, children }) {
  return (
    <section id={id} className={`scroll-mt-20 border-t border-line ${tone === "mint" ? "bg-mint/60" : ""}`}>
      <div className="wrap section-y grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="mono text-sm text-emerald">{index}</p>
            <h2 className="h-section mt-3">{title}</h2>
            {lead && <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">{lead}</p>}
            {aside && <div className="mt-6">{aside}</div>}
          </div>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-8" delay={100}>{children}</Reveal>
      </div>
    </section>
  );
}
