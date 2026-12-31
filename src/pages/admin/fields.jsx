const base =
  "h-11 w-full border-b-2 border-forest/50 bg-white px-3 text-[15px] outline-none transition-colors focus:border-emerald";

export function TextField({ label, value, onChange, hint, mono = false, required = false, list, ...rest }) {
  return (
    <label className="block">
      <span className="label">{label}{required && " *"}</span>
      <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} list={list} className={`${base} mt-1.5 ${mono ? "mono" : ""}`} {...rest} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${base} mt-1.5 appearance-none rounded-none`}>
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

export function FormSection({ title, children }) {
  return (
    <section className="border-t border-forest pt-6">
      <h3 className="font-heading text-lg font-bold tracking-tight">{title}</h3>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}
