import { useState } from "react";
import { useT } from "../../i18n";
import { useData } from "../../lib/DataProvider";
import { adminApi } from "../../lib/adminApi";
import { Button, Notice } from "../../components/primitives";
import { BilingualField, FormSection, TextField } from "./fields";

const at = (arr, i) => arr?.[i] ?? "";
const put = (arr, i, v) => {
  const next = [...(arr ?? [])];
  while (next.length <= i) next.push("");
  next[i] = v;
  return next;
};

export default function ProfileEditor({ onFlash }) {
  const { t } = useT();
  const data = useData();
  const [p, setP] = useState(() => {
    const { stockUpdate, ...rest } = data.pharmacy;
    return structuredClone({ hi: {}, ...rest });
  });
  const [busy, setBusy] = useState(false);

  const set = (path, v) =>
    setP((s) => {
      const n = structuredClone(s);
      let o = n;
      path.slice(0, -1).forEach((k) => (o = o[k] ??= {}));
      o[path.at(-1)] = v;
      return n;
    });
  const hi = (k, i) => (i === undefined ? p.hi?.[k] ?? "" : at(p.hi?.[k], i));
  const setHi = (k, v, i) => set(["hi", k], i === undefined ? v : put(p.hi?.[k], i, v));

  const addLicence = () => setP((s) => ({ ...s, licences: [...s.licences, { form: "", number: "", scope: "" }] }));
  const removeLicence = (i) =>
    setP((s) => ({
      ...s,
      licences: s.licences.filter((_, j) => j !== i),
      hi: { ...s.hi, forms: (s.hi?.forms ?? []).filter((_, j) => j !== i), scopes: (s.hi?.scopes ?? []).filter((_, j) => j !== i) },
    }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi.saveProfile({ ...p, address: { ...p.address, city: p.city, state: p.state } });
      await data.refresh({ fresh: true });
      onFlash(t("admin.saved"));
    } catch (err) {
      onFlash(err.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
      <Notice tone="plain">{t("admin.p.hiNote")}</Notice>

      <FormSection title={t("admin.p.section.pharmacy")}>
        <BilingualField label={t("admin.p.name")} en={p.name} hi={hi("name")} onEn={(v) => set(["name"], v)} onHi={(v) => setHi("name", v)} required />
        <BilingualField label={t("admin.p.holder")} en={p.licenceHolder} hi={hi("licenceHolder")} onEn={(v) => set(["licenceHolder"], v)} onHi={(v) => setHi("licenceHolder", v)} required />
        {[0, 1].map((i) => (
          <BilingualField
            key={i}
            label={t(i ? "admin.p.addr2" : "admin.p.addr1")}
            en={at(p.address?.lines, i)}
            hi={hi("addressLines", i)}
            onEn={(v) => set(["address", "lines"], put(p.address?.lines, i, v))}
            onHi={(v) => setHi("addressLines", v, i)}
            required={i === 0}
          />
        ))}
        <BilingualField label={t("admin.p.city")} en={p.city} hi={hi("city")} onEn={(v) => set(["city"], v)} onHi={(v) => setHi("city", v)} required />
        <BilingualField label={t("admin.p.state")} en={p.state} hi={hi("state")} onEn={(v) => set(["state"], v)} onHi={(v) => setHi("state", v)} required />
        <TextField label={t("admin.p.maps")} value={p.mapsUrl} onChange={(v) => set(["mapsUrl"], v)} hint={t("admin.p.mapsHelp")} inputMode="url" placeholder="https://maps.app.goo.gl/..." />
        <div className="max-w-[12rem]">
          <TextField label={t("admin.p.pin")} value={p.address?.pin} onChange={(v) => set(["address", "pin"], v)} inputMode="numeric" maxLength={10} />
        </div>
      </FormSection>

      <FormSection title={t("admin.p.section.licences")}>
        {p.licences.map((l, i) => (
          <div key={i} className="space-y-5 border border-line bg-ivory p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="label">{t("admin.p.licenceN", { n: i + 1 })}</p>
              {p.licences.length > 1 && (
                <button type="button" onClick={() => removeLicence(i)} className="link-u text-sm font-semibold text-amber-ink">{t("admin.p.removeLicence")}</button>
              )}
            </div>
            <BilingualField label={t("admin.p.form")} en={l.form} hi={hi("forms", i)} onEn={(v) => set(["licences", i, "form"], v)} onHi={(v) => setHi("forms", v, i)} />
            <TextField label={t("admin.p.number")} value={l.number} onChange={(v) => set(["licences", i, "number"], v)} mono required />
            <BilingualField label={t("admin.p.scope")} en={l.scope} hi={hi("scopes", i)} onEn={(v) => set(["licences", i, "scope"], v)} onHi={(v) => setHi("scopes", v, i)} />
          </div>
        ))}
        {p.licences.length < 6 && (
          <Button variant="outline" onClick={addLicence}>{t("admin.p.addLicence")}</Button>
        )}
      </FormSection>

      <FormSection title={t("admin.p.section.pharmacist")}>
        <BilingualField label={t("admin.p.pName")} en={p.pharmacist.name} hi={hi("pharmacistName")} onEn={(v) => set(["pharmacist", "name"], v)} onHi={(v) => setHi("pharmacistName", v)} required />
        <TextField label={t("admin.p.pReg")} value={p.pharmacist.registrationNumber} onChange={(v) => set(["pharmacist", "registrationNumber"], v)} mono required />
        <BilingualField label={t("admin.p.pCouncil")} en={p.pharmacist.council} hi={hi("council")} onEn={(v) => set(["pharmacist", "council"], v)} onHi={(v) => setHi("council", v)} />
        <p className="text-xs text-muted">{t("admin.p.photoNote")}</p>
      </FormSection>

      <FormSection title={t("admin.p.section.contact")}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label={t("admin.p.phone")} value={p.optionalBusiness.phone} onChange={(v) => set(["optionalBusiness", "phone"], v)} inputMode="tel" />
          <TextField label={t("admin.p.email")} value={p.optionalBusiness.email} onChange={(v) => set(["optionalBusiness", "email"], v)} inputMode="email" />
        </div>
        <BilingualField label={t("admin.p.hours")} en={p.optionalBusiness.hours} hi={hi("hours")} onEn={(v) => set(["optionalBusiness", "hours"], v)} onHi={(v) => setHi("hours", v)} />
      </FormSection>

      <FormSection title={t("admin.p.section.site")}>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={p.isDemo !== false} onChange={(e) => set(["isDemo"], e.target.checked)} className="mt-1 size-5 accent-[#123C32]" />
          <span>
            <span className="font-semibold">{t("admin.p.demo")}</span>
            <span className="mt-1 block text-sm text-muted">{t("admin.p.demoHelp")}</span>
          </span>
        </label>
      </FormSection>

      <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-ivory/95 px-5 py-4 backdrop-blur sm:mx-0 sm:px-0">
        <Button type="submit" disabled={busy}>{busy ? t("admin.saving") : t("admin.save")}</Button>
      </div>
    </form>
  );
}
