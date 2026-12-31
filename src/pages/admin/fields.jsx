export const inputCls =
  "h-11 w-full rounded-[3px] border border-forest/20 bg-white px-3.5 text-[15px] text-ink shadow-[inset_0_1px_0_rgba(18,60,50,0.03)] outline-none transition placeholder:text-muted/60 hover:border-forest/40 focus:border-emerald focus:ring-4 focus:ring-emerald/15";
const base = inputCls;

export function TextField({ label, value, onChange, hint, mono = false, required = false, list, className = "", ...rest }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}{required && <span className="text-emerald"> *</span>}</span>
      <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} list={list} className={`${base} mt-2 ${mono ? "mono" : ""}`} {...rest} />
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${base} mt-2 appearance-none bg-[length:12px] pr-9`}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

/** One field in English with its Hindi counterpart beside it. */
export function BilingualField({ label, en, hi, onEn, onHi, enHint, mono, required }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField label={label} value={en} onChange={onEn} mono={mono} required={required} hint={enHint} />
      <TextField label={`${label} (हिन्दी)`} value={hi} onChange={onHi} lang="hi" />
    </div>
  );
}

export function FormSection({ title, hint, children, index }) {
  return (
    <section className="border border-line bg-white">
      <header className="flex items-baseline gap-3 border-b border-line bg-mint/40 px-5 py-4 sm:px-7">
        {index && <span className="mono text-sm text-emerald">{index}</span>}
        <div>
          <h3 className="font-heading text-[17px] font-bold tracking-tight">{title}</h3>
          {hint && <p className="mt-0.5 text-[13px] text-muted">{hint}</p>}
        </div>
      </header>
      <div className="space-y-5 px-5 py-6 sm:px-7">{children}</div>
    </section>
  );
}
