import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, { en: string; ar: string }>;

const dict: Dict = {
  "brand.name": { en: "Vision Center", ar: "فيجن سنتر" },
  "brand.tagline": { en: "A Prestigious Business Building", ar: "مبنى أعمال راقٍ" },
  "brand.powered": { en: "Powered by ReelCraft", ar: "مقدَّم من ريل كرافت" },
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.shops": { en: "Shops", ar: "المتاجر" },
  "nav.offices": { en: "Offices", ar: "المكاتب" },
  "nav.clinics": { en: "Clinics", ar: "العيادات" },
  "nav.companies": { en: "Companies", ar: "الشركات" },
  "nav.about": { en: "About", ar: "عن المبنى" },
  "nav.contact": { en: "Contact", ar: "تواصل" },
  "search.placeholder": { en: "Search shops, offices, doctors, services…", ar: "ابحث في المتاجر، المكاتب، الأطباء، الخدمات…" },
  "search.button": { en: "Search", ar: "بحث" },
  "lobby.title": { en: "Welcome to Vision Center", ar: "أهلاً بكم في فيجن سنتر" },
  "lobby.subtitle": { en: "A digital building where every business owns its own address. Step inside — the lobby leads you upward, floor by floor.", ar: "مبنى رقمي يمتلك فيه كل عمل عنوانه الخاص. تفضّل بالدخول — يقودك البهو صعوداً، طابقاً تلو الآخر." },
  "lobby.enter": { en: "Enter the Building", ar: "ادخل المبنى" },
  "lobby.directory": { en: "View Directory", ar: "استعرض الدليل" },
  "floor.ground": { en: "Ground Floor", ar: "الطابق الأرضي" },
  "floor.n": { en: "Floor {n}", ar: "الطابق {n}" },
  "floor.commercial": { en: "Commercial Shops", ar: "متاجر تجارية" },
  "floor.admin": { en: "Administrative & Professional", ar: "مكاتب إدارية ومهنية" },
  "unit.visit": { en: "Click to Visit", ar: "انقر للزيارة" },
  "unit.reserve": { en: "Reserve this Unit", ar: "احجز هذه الوحدة" },
  "unit.available": { en: "This Unit is Available", ar: "هذه الوحدة متاحة" },
  "unit.coming": { en: "Coming Soon", ar: "قريباً" },
  "unit.closed": { en: "Temporarily Closed", ar: "مغلق مؤقتاً" },
  "unit.featured": { en: "Featured", ar: "مميّز" },
  "unit.rating": { en: "Rating", ar: "التقييم" },
  "unit.floor": { en: "Floor", ar: "الطابق" },
  "unit.category": { en: "Category", ar: "التصنيف" },
  "footer.expansion": { en: "Vision Center A · B · C — expanding the district.", ar: "فيجن سنتر A · B · C — توسّع الحيّ التجاري." },
};

type Ctx = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: (key: keyof typeof dict, vars?: Record<string, string | number>) => string;
  setLang: (l: Lang) => void;
  toggle: () => void;
};

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
    }
  }, [lang, dir]);

  const value = useMemo<Ctx>(() => ({
    lang, dir,
    t: (key, vars) => {
      const entry = dict[key];
      let str = entry ? entry[lang] : String(key);
      if (vars) for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, String(v));
      return str;
    },
    setLang,
    toggle: () => setLang((l) => (l === "en" ? "ar" : "en")),
  }), [lang, dir]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
