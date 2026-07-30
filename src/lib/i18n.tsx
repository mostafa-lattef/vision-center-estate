import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, { en: string; ar: string }>;

const dict: Dict = {
  "brand.name": { en: "The Fashion City", ar: "مدينة الموضة" },
  "brand.tagline": { en: "A Prestigious Business Complex", ar: "مجمّع أعمال راقٍ" },
  "brand.powered": { en: "Powered by ReelCraft", ar: "مقدَّم من ريل كرافت" },
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.towers": { en: "Towers", ar: "الأبراج" },
  "nav.shops": { en: "Shops", ar: "المتاجر" },
  "nav.offices": { en: "Offices", ar: "المكاتب" },
  "nav.clinics": { en: "Clinics", ar: "العيادات" },
  "nav.companies": { en: "Companies", ar: "الشركات" },
  "nav.about": { en: "About", ar: "عن المجمّع" },
  "nav.contact": { en: "Contact", ar: "تواصل" },
  "search.placeholder": { en: "Search shops, offices, doctors, services…", ar: "ابحث في المتاجر، المكاتب، الأطباء، الخدمات…" },
  "search.button": { en: "Search", ar: "بحث" },
  "search.results": { en: "{n} results", ar: "{n} نتيجة" },
  "search.none": { en: "No matching units", ar: "لا توجد وحدات مطابقة" },
  "lobby.title": { en: "Welcome to The Grand City", ar: "أهلاً بكم في المدينة الكبرى" },
  "lobby.subtitle": { en: "A digital city of five towers where every business owns its own address. Step inside — the lobby leads you upward, floor by floor.", ar: "مدينة رقمية من خمسة أبراج يمتلك فيها كل عمل عنوانه الخاص. تفضّل بالدخول — يقودك البهو صعوداً، طابقاً تلو الآخر." },
  "lobby.enter": { en: "Enter the Building", ar: "ادخل المبنى" },
  "lobby.directory": { en: "View Directory", ar: "استعرض الدليل" },
  "towers.title": { en: "Choose a Tower", ar: "اختر برجاً" },
  "floor.ground": { en: "Ground Floor", ar: "الطابق الأرضي" },
  "floor.n": { en: "Floor {n}", ar: "الطابق {n}" },
  "floor.commercial": { en: "Commercial Shops", ar: "متاجر تجارية" },
  "floor.admin": { en: "Administrative & Professional", ar: "مكاتب إدارية ومهنية" },
  "unit.number": { en: "Unit No.", ar: "رقم الوحدة" },
  "unit.visit": { en: "Click to Visit", ar: "انقر للزيارة" },
  "unit.reserve": { en: "Reserve this Unit", ar: "احجز هذه الوحدة" },
  "unit.available": { en: "Available", ar: "متاحة" },
  "unit.active": { en: "Open", ar: "مفتوحة" },
  "unit.coming": { en: "Coming Soon", ar: "قريباً" },
  "unit.closed": { en: "Temporarily Closed", ar: "مغلق مؤقتاً" },
  "unit.featured": { en: "Featured", ar: "مميّز" },
  "unit.rating": { en: "Rating", ar: "التقييم" },
  "unit.floor": { en: "Floor", ar: "الطابق" },
  "unit.category": { en: "Category", ar: "التصنيف" },
  "unit.link": { en: "Website link", ar: "رابط الموقع" },
  "footer.expansion": { en: "The Grand City A · B · C · D · E — expanding the district.", ar: "المدينة الكبرى A · B · C · D · E — توسّع الحيّ التجاري." },

  "auth.signin": { en: "Sign in", ar: "تسجيل الدخول" },
  "auth.signup": { en: "Create account", ar: "إنشاء حساب" },
  "auth.signout": { en: "Sign out", ar: "تسجيل الخروج" },
  "auth.email": { en: "Email", ar: "البريد الإلكتروني" },
  "auth.password": { en: "Password", ar: "كلمة المرور" },
  "auth.fullname": { en: "Full name", ar: "الاسم الكامل" },
  "auth.phone": { en: "Phone", ar: "الهاتف" },
  "auth.company": { en: "Company / Business", ar: "الشركة / النشاط" },
  "auth.role": { en: "Requested permission", ar: "الصلاحية المطلوبة" },
  "auth.role.owner": { en: "Owner", ar: "مالك" },
  "auth.role.staff": { en: "Staff", ar: "موظف" },
  "auth.haveAccount": { en: "Already registered? Sign in", ar: "لديك حساب؟ سجّل الدخول" },
  "auth.noAccount": { en: "New tenant? Create an account", ar: "مستأجر جديد؟ أنشئ حساباً" },
  "auth.checkEmail": { en: "Check your inbox — we sent you an activation link. After you activate, the general administration must approve your account.", ar: "تفقّد بريدك — أرسلنا رابط تنشيط. بعد التنشيط، يجب أن توافق الإدارة العامة على حسابك." },
  "auth.pending": { en: "Your account is awaiting approval from the general administration.", ar: "حسابك بانتظار موافقة الإدارة العامة." },
  "auth.denied": { en: "This dashboard is reserved for the general administration.", ar: "لوحة التحكم هذه مخصّصة للإدارة العامة." },

  "admin.title": { en: "General Administration", ar: "الإدارة العامة" },
  "admin.users": { en: "Accounts awaiting approval", ar: "حسابات بانتظار الموافقة" },
  "admin.allUsers": { en: "All accounts", ar: "جميع الحسابات" },
  "admin.requests": { en: "Unit management requests", ar: "طلبات إدارة الوحدات" },
  "admin.units": { en: "Units", ar: "الوحدات" },
  "admin.approve": { en: "Approve", ar: "موافقة" },
  "admin.revoke": { en: "Revoke", ar: "إلغاء" },
  "admin.approved": { en: "Approved", ar: "معتمد" },
  "admin.none": { en: "Nothing here yet.", ar: "لا يوجد شيء بعد." },
  "admin.tower": { en: "Tower", ar: "البرج" },
  "admin.status": { en: "Status", ar: "الحالة" },
  "admin.name": { en: "Business name", ar: "اسم النشاط" },
  "admin.save": { en: "Save", ar: "حفظ" },
  "admin.saved": { en: "Saved", ar: "تم الحفظ" },

  "tenant.title": { en: "Tenant Dashboard", ar: "لوحة تحكم المستأجرين" },
  "tenant.myUnits": { en: "My units", ar: "وحداتي" },
  "tenant.claim": { en: "Request a unit", ar: "طلب وحدة" },
  "tenant.claimBtn": { en: "Send request", ar: "إرسال الطلب" },
  "tenant.requested": { en: "Request sent — awaiting approval.", ar: "تم إرسال الطلب — بانتظار الموافقة." },
  "tenant.noUnits": { en: "No units assigned to you yet.", ar: "لا توجد وحدات مسندة إليك بعد." },
  "tenant.waiting": { en: "Awaiting approval", ar: "بانتظار الموافقة" },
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
