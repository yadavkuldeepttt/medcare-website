import { useMemo, useState } from "react";
import { useT } from "../../i18n";
import { useData } from "../../lib/DataProvider";
import { adminApi } from "../../lib/adminApi";
import { Button } from "../../components/primitives";
import Pagination from "../../components/Pagination";
import AvailabilityIndicator from "../../components/AvailabilityIndicator";
import { TextField, SelectField, FormSection, inputCls } from "./fields";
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
    <form onSubmit={submit} className="space-y-5 border-2 border-forest bg-ivory p-4 shadow-[0_24px_48px_-32px_rgba(18,60,50,0.5)] sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-heading text-xl font-bold tracking-tight">
          {kind === "stock" ? (isNew ? t("admin.newMedicine") : t("admin.editMedicine")) : isNew ? t("admin.newProduct") : t("admin.editProduct")}
        </h3>
        <button type="button" onClick={onCancel} aria-label={t("admin.cancel")} className="grid size-10 place-items-center text-muted transition-colors hover:text-forest">
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
      </div>

      {kind === "stock" ? (
        <>
          <FormSection index="01" title="Name">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <TextField label={t("admin.f.brand")} value={f.brand} onChange={set("brand")} required />
              <TextField label={t("admin.f.generic")} value={f.generic} onChange={set("generic")} hint={t("admin.f.genericHint")} />
            </div>
          </FormSection>

          <FormSection index="02" title={t("admin.f.composition")} hint="One row per active ingredient, each with its own strength.">
            <div className="space-y-3">
              {f.composition.map((c, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto] items-end gap-3 border border-line bg-ivory p-3 sm:grid-cols-[1fr_11rem_auto]">
                  <TextField label={t("admin.f.ingredient")} value={c.name} onChange={setIng(i, "name")} placeholder="Paracetamol" className="col-span-2 sm:col-span-1" />
                  <TextField label={t("admin.f.ingStrength")} value={c.strength} onChange={setIng(i, "strength")} placeholder="500 mg" />
                  <button type="button" onClick={() => setF((s) => ({ ...s, composition: s.composition.filter((_, j) => j !== i) }))} aria-label={t("admin.f.removeIngredient")} className="grid size-11 place-items-center border border-line bg-white text-muted transition-colors hover:border-amber-dot hover:text-amber-ink">
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 3l10 10M13 3L3 13" /></svg>
                  </button>
                </div>
              ))}
            </div>
            {f.composition.length < 8 && (
              <button type="button" onClick={() => setF((s) => ({ ...s, composition: [...s.composition, { name: "", strength: "" }] }))} className="inline-flex h-10 items-center gap-2 border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest transition-colors hover:border-emerald hover:bg-mint">
                <span aria-hidden className="text-lg leading-none">+</span> {t("admin.f.addIngredient")}
              </button>
            )}
            <TextField label={t("admin.f.combined")} value={f.strength} onChange={set("strength")} placeholder="50/500 mg" />
          </FormSection>

          <FormSection index="03" title="Form, pack and maker">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <TextField label={t("admin.f.form")} value={f.form} onChange={set("form")} list="forms" />
              <TextField label={t("admin.f.pack")} value={f.pack} onChange={set("pack")} placeholder="Strip of 10 tablets" />
              <TextField label={t("admin.f.manufacturer")} value={f.manufacturer} onChange={set("manufacturer")} className="sm:col-span-2" />
            </div>
            <datalist id="forms">
              {["Tablet", "Capsule", "Syrup", "Gel", "Cream", "Lotion", "Inhaler", "Sachet", "Solution", "Injection", "Drops"].map((x) => <option key={x} value={x} />)}
            </datalist>
          </FormSection>
        </>
      ) : (
        <FormSection index="01" title="Details">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField label={t("admin.f.name")} value={f.name} onChange={set("name")} required />
            <TextField label={t("admin.f.description")} value={f.description} onChange={set("description")} />
            <TextField label={t("admin.f.nameHi")} value={f.name_hi} onChange={set("name_hi")} lang="hi" />
            <TextField label={t("admin.f.descHi")} value={f.description_hi} onChange={set("description_hi")} lang="hi" />
          </div>
        </FormSection>
      )}

      <FormSection index={kind === "stock" ? "04" : "02"} title="Listing">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SelectField label={t("admin.f.category")} value={f.category} onChange={set("category")} options={categories.map((c) => ({ value: c, label: tx(c) }))} />
          <SelectField label={t("admin.f.status")} value={f.status} onChange={set("status")} options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
        </div>
        {kind === "stock" && (
          <label className="flex cursor-pointer items-start gap-3 border border-line bg-ivory p-4 transition-colors hover:border-emerald">
            <input type="checkbox" checked={f.verified === true} onChange={(e) => set("verified")(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#123C32]" />
            <span className="text-sm font-semibold leading-snug">{t("admin.f.verified")}<span className="mt-1 block text-xs font-normal text-muted">{t("admin.f.verifiedHint")}</span></span>
          </label>
        )}
      </FormSection>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? t("admin.saving") : t("admin.save")}</Button>
        <Button variant="outline" onClick={onCancel}>{t("admin.cancel")}</Button>
        <p className="text-xs text-muted sm:ml-2">{t("admin.autoDate")}</p>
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
            className={`mt-2 ${inputCls}`}
          />
        </div>
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-[13px] text-muted">{t("admin.count", { n: rows.length })}</span>
          <Button onClick={() => setEditing("new")}>{t("admin.add")}</Button>
        </div>
      </div>

      <ul className="space-y-3">
        {shown.map((m) => (
          <li key={m.id} className="grid grid-cols-1 gap-4 border border-line bg-white p-4 transition-colors hover:border-forest/40 sm:p-5 md:grid-cols-[1fr_auto] md:items-center">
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
