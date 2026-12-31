import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../i18n";
import { adminApi } from "../lib/adminApi";
import { Button, PageIntro } from "../components/primitives";
import LanguageSwitch from "../components/LanguageSwitch";
import ItemsEditor from "./admin/ItemsEditor";
import ProfileEditor from "./admin/ProfileEditor";
import PublishPanel from "./admin/PublishPanel";

function LoginForm({ onDone }) {
  const { t } = useT();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await adminApi.login(pw);
      onDone();
    } catch (x) {
      setErr(x.status === 429 ? t("admin.errLocked") : x.status === 401 ? t("admin.errSignin") : t("admin.errGeneric"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-6">
      <h2 className="h-section">{t("admin.signinTitle")}</h2>
      <label className="block">
        <span className="label">{t("admin.password")}</span>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoComplete="current-password"
          autoFocus
          className="mt-1.5 h-12 w-full border-b-2 border-forest bg-white px-3 text-base outline-none transition-colors focus:border-emerald"
        />
      </label>
      {err && <p role="alert" className="border-l-2 border-amber-dot bg-amber-dot/[0.07] py-2.5 pl-3 text-sm">{err}</p>}
      <Button type="submit" disabled={busy || !pw} className="w-full">{busy ? t("admin.signingIn") : t("admin.signin")}</Button>
    </form>
  );
}

const TABS = ["pharmacy", "medicines", "products", "publish"];

function Dashboard({ onSignOut }) {
  const { t } = useT();
  const [tab, setTab] = useState("medicines");
  const [flash, setFlash] = useState(null);
  const timer = useRef();

  const notify = useCallback((msg, bad = false) => {
    setFlash({ msg, bad });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(null), 4000);
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <Link to="/" className="link-u text-sm font-semibold text-forest">{t("admin.viewSite")}</Link>
        <div className="flex items-center gap-4">
          <LanguageSwitch />
          <button type="button" onClick={onSignOut} className="link-u text-sm font-semibold text-forest">{t("admin.signout")}</button>
        </div>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist">
        <div className="flex min-w-max gap-7 border-b border-line">
          {TABS.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`relative whitespace-nowrap py-4 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-emerald after:transition-transform ${
                tab === k ? "text-forest after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink"
              }`}
            >
              {t(`admin.tab.${k}`)}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="min-h-10 pt-4">
        {flash && (
          <p className={`inline-block border-l-2 py-2 pl-3 pr-4 text-sm font-semibold ${flash.bad ? "border-amber-dot bg-amber-dot/10 text-amber-ink" : "border-emerald bg-mint text-forest"}`}>
            {flash.msg}
          </p>
        )}
      </div>

      <div className="pt-4">
        {tab === "pharmacy" && <ProfileEditor onFlash={notify} />}
        {tab === "medicines" && <ItemsEditor key="stock" kind="stock" onFlash={notify} />}
        {tab === "products" && <ItemsEditor key="products" kind="products" onFlash={notify} />}
        {tab === "publish" && <PublishPanel onFlash={notify} />}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { t } = useT();
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    adminApi.session().then((r) => setAuthed(r.authed)).catch(() => setAuthed(false));
  }, []);

  const signOut = async () => {
    await adminApi.logout().catch(() => {});
    setAuthed(false);
  };

  return (
    <>
      <PageIntro eyebrow={t("admin.title")} title={t("admin.title")} lead={t("admin.lead")} />
      <div className="wrap py-10 sm:py-14">
        {authed === null ? null : authed ? <Dashboard onSignOut={signOut} /> : <LoginForm onDone={() => setAuthed(true)} />}
      </div>
    </>
  );
}
