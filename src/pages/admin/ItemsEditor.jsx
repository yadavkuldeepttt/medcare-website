import { useMemo, useState } from "react";
import { useT } from "../../i18n";
import { useData } from "../../lib/DataProvider";
import { adminApi } from "../../lib/adminApi";
import { Button } from "../../components/primitives";
import Pagination from "../../components/Pagination";
import AvailabilityIndicator from "../../components/AvailabilityIndicator";
import { TextField, SelectField } from "./fields";
import { compositionText } from "../../lib/medicine";

const STATUSES = ["in_stock", "low", "out_of_stock"];
const EMPTY = {
  stock: { brand: "", generic: "", composition: [{ name: "", strength: "" }], strength: "", form: "Tablet", pack: "", manufacturer: "", verified: false, status: "in_stock" },
  products: { name: "", description: "", name_hi: "", description_hi: "", status: "in_stock" },
};
const PAGE = 10;

function ItemForm({ kind, initial, categories, onSave, onCancel, busy }) {
  const { t, tx } = useT();
  const [f, setF] = useState({ category: categories[0], ...initial });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const setIng = (i, k) => (v) => setF((s) => ({ ...s, composition: s.composition.map((c, j) => (j === i ? { ...c, [k]: v } : c)) }));
  const isNew = !initial.id;

  const submit = (e) => {
    e.preventDefault();
    onSave(f);
  };

  return (
    <form onSubmit={submit} className="space-y-5 border border-forest bg-white p-5 sm:p-7">
      <h3 className="font-heading text-lg font-bold">
        {kind === "stock" ? (isNew ? t("admin.newMedicine") : t("admin.editMedicine")) : isNew ? t("admin.newProduct") : t("admin.editProduct")}
      </h3>

      {kind === "stock" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label={t("admin.f.brand")} value={f.brand} onChange={set("brand")} required />
          <TextField label={t("admin.f.generic")} value={f.generic} onChange={set("generic")} hint={t("admin.f.genericHint")} />
          <fieldset className="space-y-3 sm:col-span-2">
            <legend className="label">{t("admin.f.composition")}</legend>
            {f.composition.map((c, i) => (
              <div key={i} className="grid grid-cols-[1fr_9rem_auto] items-end gap-3">
                <TextField label={t("admin.f.ingredient")} value={c.name} onChange={setIng(i, "name")} placeholder="Paracetamol" />
                <TextField label={t("admin.f.ingStrength")} value={c.strength} onChange={setIng(i, "strength")} placeholder="500 mg" />
                <button type="button" onClick={() => setF((s) => ({ ...s, composition: s.composition.filter((_, j) => j !== i) }))} aria-label={t("admin.f.removeIngredient")} className="grid size-11 place-items-center text-muted hover:text-amber-ink">
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
                </button>
              </div>
            ))}
            {f.composition.length < 8 && (
              <button type="button" onClick={() => setF((s) => ({ ...s, composition: [...s.composition, { name: "", strength: "" }] }))} className="link-u text-sm font-semibold text-forest">
                + {t("admin.f.addIngredient")}
              </button>
            )}
          </fieldset>
          <TextField label={t("admin.f.combined")} value={f.strength} onChange={set("strength")} placeholder="50/500 mg" />
          <TextField label={t("admin.f.form")} value={f.form} onChange={set("form")} list="forms" />
          <TextField label={t("admin.f.pack")} value={f.pack} onChange={set("pack")} placeholder="Strip of 10 tablets" />
          <TextField label={t("admin.f.manufacturer")} value={f.manufacturer} onChange={set("manufacturer")} />
          <label className="flex items-start gap-3 sm:col-span-2">
            <input type="checkbox" checked={f.verified === true} onChange={(e) => set("verified")(e.target.checked)} className="mt-1 size-5 accent-[#123C32]" />
            <span className="text-sm leading-relaxed">{t("admin.f.verified")}<span className="block text-xs text-muted">{t("admin.f.verifiedHint")}</span></span>
          </label>
          <datalist id="forms">
            {["Tablet", "Capsule", "Syrup", "Gel", "Cream", "Lotion", "Inhaler", "Sachet", "Solution", "Injection", "Drops"].map((x) => <option key={x} value={x} />)}
          </datalist>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label={t("admin.f.name")} value={f.name} onChange={set("name")} required />
          <TextField label={t("admin.f.description")} value={f.description} onChange={set("description")} />
          <TextField label={t("admin.f.nameHi")} value={f.name_hi} onChange={set("name_hi")} lang="hi" />
          <TextField label={t("admin.f.descHi")} value={f.description_hi} onChange={set("description_hi")} lang="hi" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <SelectField label={t("admin.f.category")} value={f.category} onChange={set("category")} options={categories.map((c) => ({ value: c, label: tx(c) }))} />
        <SelectField label={t("admin.f.status")} value={f.status} onChange={set("status")} options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
      </div>

      <p className="text-xs text-muted">{t("admin.autoDate")}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? t("admin.saving") : t("admin.save")}</Button>
        <Button variant="outline" onClick={onCancel}>{t("admin.cancel")}</Button>
      </div>
    </form>
  );
}

export default function ItemsEditor({ kind, onFlash }) {
  const { t, tx, fmtDate } = useT();
  const data = useData();
  const list = data[kind];
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // item | "new" | null
  const [busy, setBusy] = useState(false);

  const labelOf = (m) => (kind === "stock" ? m.brand : m.name);
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.items
      .filter((m) => !s || [m.brand, m.generic, m.name, m.description, m.composition && compositionText(m)].some((v) => v?.toLowerCase().includes(s)))
      .sort((a, b) => labelOf(a).localeCompare(labelOf(b)));
  }, [list.items, q, kind]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pageCount);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      await fn();
      await data.refresh({ fresh: true });
      onFlash(okMsg ?? t("admin.saved"));
      setEditing(null);
    } catch (e) {
      onFlash(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  const save = (f) => {
    const { id, updated, ...item } = f;
    return run(() => (id ? adminApi.update(kind, id, item) : adminApi.create(kind, item)));
  };
  const quickStatus = (m, status) => {
    const { id, updated, ...item } = m;
    return run(() => adminApi.update(kind, id, { ...item, status }));
  };
  const del = (m) => {
    if (window.confirm(t("admin.confirmDelete", { name: labelOf(m) }))) run(() => adminApi.remove(kind, m.id));
  };

  return (
    <div className="space-y-6">
      {editing && (
        <ItemForm
          key={editing === "new" ? "new" : editing.id}
          kind={kind}
          initial={editing === "new" ? EMPTY[kind] : editing}
          categories={list.categories}
          onSave={save}
          onCancel={() => setEditing(null)}
          busy={busy}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 sm:max-w-sm">
          <label htmlFor={`q-${kind}`} className="label">{t("admin.search")}</label>
          <input
            id={`q-${kind}`}
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            className="mt-1.5 h-11 w-full border-b-2 border-forest/50 bg-white px-3 outline-none transition-colors focus:border-emerald"
          />
        </div>
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-[13px] text-muted">{t("admin.count", { n: rows.length })}</span>
          <Button onClick={() => setEditing("new")}>{t("admin.add")}</Button>
        </div>
      </div>

      <ul className="border-t border-forest">
        {shown.map((m) => (
          <li key={m.id} className="grid grid-cols-1 gap-3 border-b border-line py-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-heading text-[17px] font-bold leading-snug">{labelOf(m)}</p>
              <p className="mt-0.5 text-[13px] text-muted">
                {kind === "stock" ? `${compositionText(m)} · ${tx(m.form)}${m.verified ? "" : ` · ${t("med.unverified")}`}` : m.description} · {tx(m.category)} · {fmtDate(m.updated)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="inline-flex border border-line bg-white p-px" role="group" aria-label={t("admin.quickStatus")}>
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={busy}
                    onClick={() => m.status !== s && quickStatus(m, s)}
                    aria-pressed={m.status === s}
                    className={`px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${m.status === s ? "bg-forest text-white" : "text-muted hover:text-ink"}`}
                  >
                    {t(`status.${s}`)}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setEditing(m)} className="link-u text-sm font-semibold text-forest">{t("admin.edit")}</button>
              <button type="button" onClick={() => del(m)} disabled={busy} className="link-u text-sm font-semibold text-amber-ink">{t("admin.delete")}</button>
            </div>
          </li>
        ))}
      </ul>
      <Pagination page={current} pageCount={pageCount} onPage={setPage} total={rows.length} pageSize={PAGE} label={kind === "stock" ? "medicines" : "products"} />
    </div>
  );
}
