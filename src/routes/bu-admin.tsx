import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { useSession, fetchProfile, signUpTenant, type Profile } from "@/lib/auth";
import { fetchUnits } from "@/lib/units-data";
import { UnitEditor } from "./g-admin";

export const Route = createFileRoute("/bu-admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Tenant Dashboard — The Grand City" },
      { name: "description", content: "Tenant console for The Grand City: manage your unit name, link and staff after administration approval." },
      { property: "og:title", content: "Tenant Dashboard — The Grand City" },
      { property: "og:description", content: "Manage your unit name, link and staff after administration approval." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <I18nProvider>
      <BuAdmin />
    </I18nProvider>
  ),
});

function BuAdmin() {
  const { t, dir } = useI18n();
  const { session, loading } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (session?.user) fetchProfile(session.user.id).then(setProfile);
    else setProfile(null);
  }, [session?.user?.id]);

  return (
    <div dir={dir} className="min-h-screen bg-navy-deep px-4 py-10 text-marble">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-3xl gold-text">{t("tenant.title")}</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-marble/50">{t("brand.name")}</p>

        {loading ? null : !session ? (
          <TenantAuth />
        ) : !profile?.approved ? (
          <div className="mt-6 rounded-sm border border-gold/30 bg-navy p-6">
            <p className="text-sm">{t("auth.pending")}</p>
            <button onClick={() => supabase.auth.signOut()} className="mt-4 rounded-sm border border-gold/50 px-4 py-2 text-xs uppercase tracking-widest hover:bg-gold/10">
              {t("auth.signout")}
            </button>
          </div>
        ) : (
          <TenantConsole userId={session.user.id} />
        )}
      </div>
    </div>
  );
}

function TenantAuth() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [form, setForm] = useState({ email: "", password: "", full_name: "", phone: "", company: "", requested_role: "owner" as "owner" | "staff" });
  const [msg, setMsg] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
      if (error) setMsg(error.message);
    } else {
      const { error } = await signUpTenant(form);
      setMsg(error ? error.message : t("auth.checkEmail"));
    }
  }

  return (
    <div className="mt-6 rounded-sm border border-gold/30 bg-navy p-6">
      <form onSubmit={submit} className="grid max-w-sm gap-3">
        <F label={t("auth.email")} value={form.email} onChange={set("email")} type="email" />
        <F label={t("auth.password")} value={form.password} onChange={set("password")} type="password" />
        {mode === "up" && (
          <>
            <F label={t("auth.fullname")} value={form.full_name} onChange={set("full_name")} />
            <F label={t("auth.phone")} value={form.phone} onChange={set("phone")} />
            <F label={t("auth.company")} value={form.company} onChange={set("company")} />
            <label className="grid gap-1 text-[11px] uppercase tracking-widest text-marble/60">
              {t("auth.role")}
              <select
                value={form.requested_role}
                onChange={(e) => setForm((f) => ({ ...f, requested_role: e.target.value as "owner" | "staff" }))}
                className="rounded-sm border border-gold/30 bg-navy-deep px-3 py-2 text-sm normal-case tracking-normal text-marble"
              >
                <option value="owner">{t("auth.role.owner")}</option>
                <option value="staff">{t("auth.role.staff")}</option>
              </select>
            </label>
          </>
        )}
        <button className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-4 py-2 text-xs font-semibold uppercase tracking-widest text-navy-deep">
          {mode === "in" ? t("auth.signin") : t("auth.signup")}
        </button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-start text-[11px] text-marble/60 underline">
          {mode === "in" ? t("auth.noAccount") : t("auth.haveAccount")}
        </button>
        {msg && <p className="text-xs text-gold">{msg}</p>}
      </form>
    </div>
  );
}

function F({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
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

function TenantConsole({ userId }: { userId: string }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [claim, setClaim] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const units = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });
  const members = useQuery({
    queryKey: ["tenant", "members", userId],
    queryFn: async () => (await supabase.from("unit_members").select("*").eq("user_id", userId)).data ?? [],
  });

  const mine = (members.data ?? []).filter((m: any) => m.approved);
  const pending = (members.data ?? []).filter((m: any) => !m.approved);
  const available = (units.data ?? []).filter((u) => u.status === "available");

  return (
    <div className="mt-6 grid gap-6">
      <button onClick={() => supabase.auth.signOut()} className="justify-self-start rounded-sm border border-gold/50 px-4 py-2 text-xs uppercase tracking-widest hover:bg-gold/10">
        {t("auth.signout")}
      </button>

      <div className="rounded-sm border border-gold/30 bg-navy p-6">
        <h2 className="font-display text-xl gold-text">{t("tenant.myUnits")}</h2>
        <div className="mt-3 grid gap-2">
          {mine.length === 0 && <p className="text-xs text-marble/50">{t("tenant.noUnits")}</p>}
          {mine.map((m: any) => {
            const u = (units.data ?? []).find((x) => x.id === m.unit_id);
            return u ? <UnitEditor key={m.id} unit={u} onSaved={() => qc.invalidateQueries({ queryKey: ["units"] })} /> : null;
          })}
          {pending.map((m: any) => {
            const u = (units.data ?? []).find((x) => x.id === m.unit_id);
            return (
              <p key={m.id} className="text-xs text-marble/50">
                {u?.unit_number} — {t("tenant.waiting")}
              </p>
            );
          })}
        </div>
      </div>

      <div className="rounded-sm border border-gold/30 bg-navy p-6">
        <h2 className="font-display text-xl gold-text">{t("tenant.claim")}</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!claim) return;
            const { error } = await supabase.from("unit_members").insert({ unit_id: claim, user_id: userId, approved: false });
            setMsg(error ? error.message : t("tenant.requested"));
            qc.invalidateQueries({ queryKey: ["tenant", "members", userId] });
          }}
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          <select value={claim} onChange={(e) => setClaim(e.target.value)} className="rounded-sm border border-gold/30 bg-navy-deep px-3 py-2 text-sm">
            <option value="">—</option>
            {available.map((u) => (
              <option key={u.id} value={u.id}>{u.unit_number}</option>
            ))}
          </select>
          <button className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-4 py-2 text-xs font-semibold uppercase tracking-widest text-navy-deep">
            {t("tenant.claimBtn")}
          </button>
          {msg && <span className="text-xs text-gold">{msg}</span>}
        </form>
      </div>
    </div>
  );
}
