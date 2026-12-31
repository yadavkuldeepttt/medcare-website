import { useT } from "../i18n";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { FORM_GROUPS } from "../lib/medicine";

const STATUS_FILTERS = [
  { value: "all", key: "search.all" },
  { value: "available", key: "filter.available" },
  { value: "unavailable", key: "filter.unavailable" },
];
const FORM_FILTERS = [{ value: "all", key: "filter.allForms" }, ...FORM_GROUPS.map((g) => ({ value: g, key: `form.${g}` })), { value: "Other", key: "filter.other" }];
const TRY = ["Paracetamol", "Metformin", "Pantoprazole", "Cetirizine", "500 mg"];

export default function MedicineSearch({ query, onQuery, category, onCategory, status, onStatus, form, onForm, categories, items = [] }) {
  const { t, tx } = useT();
  const inputRef = useRef(null);
  const listId = useId();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);

  // Suggestions: distinct brand / generic matches
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set();
    const out = [];
    for (const m of items) {
      const names = [[m.brand, "brand"], [m.generic, "generic"], ...m.composition.map((c) => [c.name, "composition"])];
      for (const [text, kind] of names) {
        const k = text.toLowerCase();
        if (k.includes(q) && !seen.has(k)) {
          seen.add(k);
          out.push({ text, kind, sub: kind === "brand" ? m.generic : m.brand });
        }
      }
    }
    out.sort((a, b) => a.text.toLowerCase().indexOf(q) - b.text.toLowerCase().indexOf(q));
    return out.slice(0, 6);
  }, [query, items]);

  const open = focused && suggestions.length > 0 && !(suggestions.length === 1 && suggestions[0].text.toLowerCase() === query.trim().toLowerCase());

  useEffect(() => setActive(-1), [query]);

  // "/" focuses search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = (text) => {
    onQuery(text);
    setFocused(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(suggestions[active].text); }
    else if (e.key === "Escape") setFocused(false);
  };

  return (
    <div>
      <div className="relative">
        <label htmlFor={`${listId}-input`} className="sr-only">{t("search.labelMed")}</label>
        <div className={`flex h-16 items-center gap-4 border-b-2 bg-white px-4 transition-colors sm:h-[4.5rem] sm:px-6 ${focused ? "border-emerald" : "border-forest"}`}>
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-forest" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" strokeLinecap="square" />
          </svg>
          <input
            ref={inputRef}
            id={`${listId}-input`}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${listId}-list`}
            aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={onKeyDown}
            placeholder={t("search.placeholderMed")}
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent font-heading text-lg font-semibold tracking-tight text-ink outline-none placeholder:font-medium placeholder:text-muted/70 sm:text-xl"
          />
          {query ? (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onQuery(""); inputRef.current?.focus(); }}
              className="grid size-9 shrink-0 place-items-center text-muted transition-colors hover:text-forest"
              aria-label={t("search.clear")}
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
            </button>
          ) : (
            <kbd className="hidden shrink-0 border border-line px-2 py-0.5 font-mono text-xs text-muted sm:block">/</kbd>
          )}
        </div>

        {open && (
          <ul id={`${listId}-list`} role="listbox" className="sheet-in absolute inset-x-0 top-full z-20 border border-t-0 border-line bg-white shadow-[0_24px_40px_-24px_rgba(18,60,50,0.4)]">
            {suggestions.map((s, i) => (
              <li
                key={s.text}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); pick(s.text); }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-baseline justify-between gap-4 border-b border-line px-4 py-3 last:border-0 sm:px-6 ${i === active ? "bg-mint" : ""}`}
              >
                <span className="truncate font-semibold">{s.text}</span>
                <span className="shrink-0 text-xs text-muted">{t(`search.${s.kind}`)} · {s.sub}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!query && (
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="label">{t("search.try")}</span>
          {TRY.map((t) => (
            <button key={t} type="button" onClick={() => onQuery(t)} className="link-u font-semibold text-forest">{t}</button>
          ))}
        </p>
      )}

      {/* Category: text tabs */}
      <div className="-mx-5 mt-8 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0" role="group" aria-label={t("search.category")}>
        <div className="flex min-w-max gap-6 border-b border-line">
          {["all", ...categories].map((c) => {
            const on = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => onCategory(c)}
                aria-pressed={on}
                className={`relative whitespace-nowrap pb-3 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-emerald after:transition-transform ${
                  on ? "text-forest after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink"
                }`}
              >
                {c === "all" ? t("search.allCategories") : tx(c)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        {[
          { label: "filter.form", value: form, on: onForm, opts: FORM_FILTERS },
          { label: "search.availability", value: status, on: onStatus, opts: STATUS_FILTERS },
        ].map((g) => (
          <div key={g.label} className="flex flex-wrap items-center gap-3" role="group" aria-label={t(g.label)}>
            <span className="label">{t(g.label)}</span>
            <div className="inline-flex flex-wrap border border-line bg-white p-0.5">
              {g.opts.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => g.on(o.value)}
                  aria-pressed={g.value === o.value}
                  className={`px-3.5 py-2 text-[13px] font-semibold transition-all active:scale-95 ${
                    g.value === o.value ? "bg-forest text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  {t(o.key)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
