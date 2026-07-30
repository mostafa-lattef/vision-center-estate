import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { useSession, fetchRoles } from "@/lib/auth";
import { fetchTowers, fetchUnits, type UnitRow } from "@/lib/units-data";

export const Route = createFileRoute("/g-admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "General Administration — The Grand City" },
      { name: "description", content: "Management console for The Grand City: approve accounts, assign units and edit tower directories." },
      { property: "og:title", content: "General Administration — The Grand City" },
      { property: "og:description", content: "Approve accounts, assign units and edit tower directories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <I18nProvider>
      <GAdmin />
    </I18nProvider>
  ),
});

function GAdmin() {
  const { t, dir } = useI18n();
  const { session, loading } = useSession();
  const [roles, setRoles] = useState<string[] | null>(null);

  useEffect(() => {
    if (session?.user) fetchRoles(session.user.id).then(setRoles);
    else setRoles(null);
  }, [session?.user?.id]);

  return (
    <div dir={dir} className="min-h-screen bg-navy-deep px-4 py-10 text-marble">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-3xl gold-text">{t("admin.title")}</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-marble/50">{t("brand.name")}</p>

        {loading ? null : !session ? (
          <AdminLogin />
        ) : roles === null ? null : !roles.includes("admin") ? (
          <Panel>
            <p className="text-sm">{t("auth.denied")}</p>
            <SignOutButton />
          </Panel>
        ) : (
          <AdminConsole />
        )}
      </div>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 rounded-sm border border-gold/30 bg-navy p-6">{children}</div>;
}

function SignOutButton() {
  const { t } = useI18n();
  return (
    <button
      onClick={async () => { await supabase.auth.signOut(); }}
      className="mt-4 rounded-sm border border-gold/50 px-4 py-2 text-xs uppercase tracking-widest hover:bg-gold/10"
    >
      {t("auth.signout")}
    </button>
  );
}

function AdminLogin() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/g-admin` },
      });
      setMsg(error ? error.message : t("auth.checkEmail"));
    }
  }

  return (
    <Panel>
      <form onSubmit={submit} className="grid max-w-sm gap-3">
        <Field label={t("auth.email")} value={email} onChange={setEmail} type="email" />
        <Field label={t("auth.password")} value={password} onChange={setPassword} type="password" />
        <button className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-4 py-2 text-xs font-semibold uppercase tracking-widest text-navy-deep">
          {mode === "in" ? t("auth.signin") : t("auth.signup")}
        </button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-start text-[11px] text-marble/60 underline">
          {mode === "in" ? t("auth.signup") : t("auth.haveAccount")}
        </button>
        {msg && <p className="text-xs text-gold">{msg}</p>}
      </form>
    </Panel>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="grid gap-1 text-[11px] uppercase tracking-widest text-marble/60">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-sm border border-gold/30 bg-navy-deep px-3 py-2 text-sm normal-case tracking-normal text-marble focus:border-gold focus:outline-none"
        required
      />
    </label>
  );
}

function AdminConsole() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();

  const profiles = useQuery({
    queryKey: ["admin", "profiles"],
    queryFn: async () => (await supabase.from("profiles").select("*").order("created_at")).data ?? [],
  });
  const members = useQuery({
    queryKey: ["admin", "members"],
    queryFn: async () => (await supabase.from("unit_members").select("*").order("created_at")).data ?? [],
  });
  const towers = useQuery({ queryKey: ["towers"], queryFn: fetchTowers });
  const units = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["units"] });
  };

  return (
    <div className="mt-6 grid gap-6">
      <SignOutButton />

      <Panel>
        <h2 className="font-display text-xl gold-text">{t("admin.allUsers")}</h2>
        <div className="mt-3 grid gap-2">
          {(profiles.data ?? []).length === 0 && <p className="text-xs text-marble/50">{t("admin.none")}</p>}
          {(profiles.data ?? []).map((p: any) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-sm border border-marble/15 px-3 py-2 text-sm">
              <span className="font-medium">{p.full_name || p.email}</span>
              <span className="text-xs text-marble/50">{p.email} · {p.company}</span>
              <span className="ms-auto text-[11px] uppercase tracking-widest text-marble/60">
                {p.approved ? t("admin.approved") : t("tenant.waiting")}
              </span>
              <button
                onClick={async () => { await supabase.from("profiles").update({ approved: !p.approved }).eq("id", p.id); refresh(); }}
                className="rounded-sm border border-gold/50 px-3 py-1 text-[11px] uppercase tracking-widest hover:bg-gold/10"
              >
                {p.approved ? t("admin.revoke") : t("admin.approve")}
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl gold-text">{t("admin.requests")}</h2>
        <div className="mt-3 grid gap-2">
          {(members.data ?? []).length === 0 && <p className="text-xs text-marble/50">{t("admin.none")}</p>}
          {(members.data ?? []).map((m: any) => {
            const u = (units.data ?? []).find((x) => x.id === m.unit_id);
            const p: any = (profiles.data ?? []).find((x: any) => x.id === m.user_id);
            return (
              <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-sm border border-marble/15 px-3 py-2 text-sm">
                <span>{u?.unit_number ?? "—"}</span>
                <span className="text-xs text-marble/50">{p?.email} · {m.member_role}</span>
                <span className="ms-auto text-[11px] uppercase tracking-widest text-marble/60">
                  {m.approved ? t("admin.approved") : t("tenant.waiting")}
                </span>
                <button
                  onClick={async () => { await supabase.from("unit_members").update({ approved: !m.approved }).eq("id", m.id); refresh(); }}
                  className="rounded-sm border border-gold/50 px-3 py-1 text-[11px] uppercase tracking-widest hover:bg-gold/10"
                >
                  {m.approved ? t("admin.revoke") : t("admin.approve")}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel>
        <h2 className="font-display text-xl gold-text">{t("admin.units")}</h2>
        <div className="mt-3 grid gap-2">
          {(towers.data ?? []).map((tw) => (
            <details key={tw.id} className="rounded-sm border border-marble/15 p-3">
              <summary className="cursor-pointer font-display text-base">
                <span className="inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: tw.color }} />{" "}
                {lang === "ar" ? tw.name_ar : tw.name_en} ({tw.code})
              </summary>
              <div className="mt-3 grid gap-2">
                {(units.data ?? []).filter((u) => u.tower_id === tw.id).map((u) => (
                  <UnitEditor key={u.id} unit={u} onSaved={refresh} />
                ))}
              </div>
            </details>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function UnitEditor({ unit, onSaved }: { unit: UnitRow; onSaved: () => void }) {
  const { t } = useI18n();
  const [nameEn, setNameEn] = useState(unit.name_en);
  const [nameAr, setNameAr] = useState(unit.name_ar);
  const [url, setUrl] = useState(unit.url ?? "");
  const [status, setStatus] = useState(unit.status);
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await supabase.from("units").update({ name_en: nameEn, name_ar: nameAr, url, status }).eq("id", unit.id);
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
        onSaved();
      }}
      className="flex flex-wrap items-end gap-2 rounded-sm border border-marble/10 bg-navy-deep/50 p-2 text-sm"
    >
      <span className="rounded-sm border border-gold/40 px-2 py-1 font-display text-xs gold-text">{unit.unit_number}</span>
      <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Name (EN)" className="min-w-32 flex-1 rounded-sm border border-gold/20 bg-navy px-2 py-1" />
      <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="الاسم (AR)" className="min-w-32 flex-1 rounded-sm border border-gold/20 bg-navy px-2 py-1" />
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="min-w-40 flex-1 rounded-sm border border-gold/20 bg-navy px-2 py-1" />
      <select value={status} onChange={(e) => setStatus(e.target.value as UnitRow["status"])} className="rounded-sm border border-gold/20 bg-navy px-2 py-1">
        <option value="active">active</option>
        <option value="available">available</option>
        <option value="coming">coming</option>
        <option value="closed">closed</option>
      </select>
      <button className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-navy-deep">
        {saved ? t("admin.saved") : t("admin.save")}
      </button>
    </form>
  );
}
