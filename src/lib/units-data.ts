export type UnitStatus = "active" | "available" | "coming" | "closed";
export type UnitCategory = "shop" | "office" | "clinic" | "law" | "engineering" | "training" | "company";

export type Unit = {
  id: string;
  floor: number; // 0 = ground, 1..7
  slot: number; // window index across the floor
  status: UnitStatus;
  featured?: boolean;
  name: { en: string; ar: string };
  category: UnitCategory;
  categoryLabel: { en: string; ar: string };
  description: { en: string; ar: string };
  rating?: number;
  url?: string;
  color?: string; // active tint
};

// Building layout: 8 floors, each with 7 windows.
export const FLOORS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export const UNITS_PER_FLOOR = 7;

const cat = (c: UnitCategory, en: string, ar: string) => ({ category: c, categoryLabel: { en, ar } });

export const UNITS: Unit[] = [
  // Ground floor (grand entrance in the middle 3 slots — units on the outer 4 slots)
  { id: "g-1", floor: 0, slot: 0, status: "active", featured: true, name: { en: "Aurelia Café", ar: "مقهى أوريليا" }, ...cat("shop", "Café", "مقهى"), description: { en: "Neapolitan espresso, marble tables, morning ritual.", ar: "إسبريسو نابولي، طاولات رخام، طقس صباحي." }, rating: 4.8, url: "#" },
  { id: "g-2", floor: 0, slot: 1, status: "active", name: { en: "Maison Laurent", ar: "ميزون لوران" }, ...cat("shop", "Atelier", "أتيليه"), description: { en: "Bespoke tailoring since 1962.", ar: "خياطة راقية منذ 1962." }, rating: 4.9, url: "#" },
  { id: "g-3", floor: 0, slot: 5, status: "coming", name: { en: "Orsini Jewels", ar: "أورسيني للمجوهرات" }, ...cat("shop", "Jewelry", "مجوهرات"), description: { en: "Opening this season.", ar: "افتتاح قريب." } },
  { id: "g-4", floor: 0, slot: 6, status: "available", name: { en: "", ar: "" }, ...cat("shop", "Retail", "تجزئة"), description: { en: "", ar: "" } },

  // Floor 1 — shops
  { id: "1-1", floor: 1, slot: 0, status: "active", name: { en: "Vellum Books", ar: "مكتبة فيلوم" }, ...cat("shop", "Bookstore", "مكتبة"), description: { en: "Rare editions and classical literature.", ar: "طبعات نادرة وأدب كلاسيكي." }, rating: 4.7, url: "#" },
  { id: "1-2", floor: 1, slot: 1, status: "active", featured: true, name: { en: "Salon Fiori", ar: "صالون فيوري" }, ...cat("shop", "Florist", "زهور"), description: { en: "European bouquets, daily arrangements.", ar: "باقات أوروبية يومية." }, rating: 4.9, url: "#" },
  { id: "1-3", floor: 1, slot: 2, status: "closed", name: { en: "Rossi Tobacco", ar: "روسي للتبغ" }, ...cat("shop", "Tobacconist", "بيع التبغ"), description: { en: "Reopening under new management.", ar: "قيد إعادة الافتتاح." } },
  { id: "1-4", floor: 1, slot: 3, status: "active", name: { en: "Domus Textiles", ar: "دوموس للأقمشة" }, ...cat("shop", "Fabrics", "أقمشة"), description: { en: "Italian linen and Egyptian cotton.", ar: "كتان إيطالي وقطن مصري." }, rating: 4.6, url: "#" },
  { id: "1-5", floor: 1, slot: 4, status: "available", name: { en: "", ar: "" }, ...cat("shop", "Retail", "تجزئة"), description: { en: "", ar: "" } },
  { id: "1-6", floor: 1, slot: 5, status: "active", name: { en: "Argent Perfumery", ar: "أرجنت للعطور" }, ...cat("shop", "Perfumery", "عطور"), description: { en: "Signature scents, hand-blended.", ar: "عطور موقّعة، مزج يدوي." }, rating: 4.8, url: "#" },
  { id: "1-7", floor: 1, slot: 6, status: "coming", name: { en: "Verdi Chocolatier", ar: "فيردي للشوكولاتة" }, ...cat("shop", "Chocolate", "شوكولاتة"), description: { en: "Opening in spring.", ar: "افتتاح في الربيع." } },

  // Floor 2 — shops
  { id: "2-1", floor: 2, slot: 0, status: "active", name: { en: "Piano Nobile Gallery", ar: "معرض بيانو نوبيلي" }, ...cat("shop", "Gallery", "معرض فني"), description: { en: "Contemporary art, classical setting.", ar: "فن معاصر في مكان كلاسيكي." }, rating: 4.7, url: "#" },
  { id: "2-2", floor: 2, slot: 1, status: "active", name: { en: "Corso Watches", ar: "كورسو للساعات" }, ...cat("shop", "Watches", "ساعات"), description: { en: "Swiss horology and vintage restoration.", ar: "ساعات سويسرية وترميم." }, rating: 4.9, url: "#" },
  { id: "2-3", floor: 2, slot: 2, status: "available", name: { en: "", ar: "" }, ...cat("shop", "Retail", "تجزئة"), description: { en: "", ar: "" } },
  { id: "2-4", floor: 2, slot: 3, status: "active", featured: true, name: { en: "Casa Aurora", ar: "كازا أورورا" }, ...cat("shop", "Home Décor", "ديكور"), description: { en: "Curated furnishings from Milan.", ar: "أثاث منتقى من ميلانو." }, rating: 4.8, url: "#" },
  { id: "2-5", floor: 2, slot: 4, status: "active", name: { en: "Bianchi Leather", ar: "بيانكي للجلود" }, ...cat("shop", "Leather", "جلود"), description: { en: "Florentine handbags & briefcases.", ar: "حقائب فلورنسية." }, rating: 4.7, url: "#" },
  { id: "2-6", floor: 2, slot: 5, status: "available", name: { en: "", ar: "" }, ...cat("shop", "Retail", "تجزئة"), description: { en: "", ar: "" } },
  { id: "2-7", floor: 2, slot: 6, status: "coming", name: { en: "Marino Optics", ar: "مارينو للبصريات" }, ...cat("shop", "Optics", "بصريات"), description: { en: "Opening soon.", ar: "قريباً." } },

  // Floor 3 — shops
  { id: "3-1", floor: 3, slot: 0, status: "active", name: { en: "La Rotonda Patisserie", ar: "لا روتوندا للحلويات" }, ...cat("shop", "Patisserie", "حلويات"), description: { en: "Viennese pastries and coffee.", ar: "حلويات فيينية وقهوة." }, rating: 4.9, url: "#" },
  { id: "3-2", floor: 3, slot: 1, status: "active", name: { en: "Foglia Stationers", ar: "فوليا للقرطاسية" }, ...cat("shop", "Stationery", "قرطاسية"), description: { en: "Fine papers and fountain pens.", ar: "ورق فاخر وأقلام حبر." }, rating: 4.6, url: "#" },
  { id: "3-3", floor: 3, slot: 2, status: "active", name: { en: "Sartoria Colombo", ar: "سارتوريا كولومبو" }, ...cat("shop", "Menswear", "أزياء رجالية"), description: { en: "Made-to-measure suits.", ar: "بدلات مفصّلة." }, rating: 4.8, url: "#" },
  { id: "3-4", floor: 3, slot: 3, status: "closed", name: { en: "Aria Music", ar: "آريا للموسيقى" }, ...cat("shop", "Music", "موسيقى"), description: { en: "Closed for renovation.", ar: "مغلق للتجديد." } },
  { id: "3-5", floor: 3, slot: 4, status: "active", featured: true, name: { en: "Bottega Vinaria", ar: "بوتيغا فيناريا" }, ...cat("shop", "Wine", "نبيذ"), description: { en: "European estates, curated cellar.", ar: "نبيذ أوروبي مختار." }, rating: 4.9, url: "#" },
  { id: "3-6", floor: 3, slot: 5, status: "available", name: { en: "", ar: "" }, ...cat("shop", "Retail", "تجزئة"), description: { en: "", ar: "" } },
  { id: "3-7", floor: 3, slot: 6, status: "active", name: { en: "Ceramiche Duomo", ar: "سيراميك دومو" }, ...cat("shop", "Ceramics", "سيراميك"), description: { en: "Hand-painted Deruta ware.", ar: "خزف مرسوم يدوياً." }, rating: 4.7, url: "#" },

  // Floor 4 — clinics + offices
  { id: "4-1", floor: 4, slot: 0, status: "active", name: { en: "Dr. Elena Marchetti", ar: "د. إيلينا مارشيتي" }, ...cat("clinic", "Cardiology", "أمراض قلب"), description: { en: "Consulting cardiologist.", ar: "استشاري قلب." }, rating: 4.9, url: "#" },
  { id: "4-2", floor: 4, slot: 1, status: "active", name: { en: "Dr. Yusuf Al-Amiri", ar: "د. يوسف العامري" }, ...cat("clinic", "Dermatology", "أمراض جلدية"), description: { en: "Aesthetic and medical dermatology.", ar: "جلدية طبية وتجميلية." }, rating: 4.8, url: "#" },
  { id: "4-3", floor: 4, slot: 2, status: "coming", name: { en: "Vision Ophthalmology", ar: "فيجن للعيون" }, ...cat("clinic", "Ophthalmology", "طب العيون"), description: { en: "Opening this quarter.", ar: "افتتاح هذا الربع." } },
  { id: "4-4", floor: 4, slot: 3, status: "active", featured: true, name: { en: "Marchesa Dental", ar: "ماركيزا لطب الأسنان" }, ...cat("clinic", "Dental", "أسنان"), description: { en: "Cosmetic and restorative dentistry.", ar: "تجميل وترميم الأسنان." }, rating: 4.9, url: "#" },
  { id: "4-5", floor: 4, slot: 4, status: "available", name: { en: "", ar: "" }, ...cat("clinic", "Medical Suite", "عيادة"), description: { en: "", ar: "" } },
  { id: "4-6", floor: 4, slot: 5, status: "active", name: { en: "Dr. Fatima Rahal", ar: "د. فاطمة رحّال" }, ...cat("clinic", "Pediatrics", "أطفال"), description: { en: "Children's health & wellness.", ar: "صحة الأطفال." }, rating: 4.9, url: "#" },
  { id: "4-7", floor: 4, slot: 6, status: "closed", name: { en: "Costa Physiotherapy", ar: "كوستا للعلاج الطبيعي" }, ...cat("clinic", "Physio", "علاج طبيعي"), description: { en: "Reopening next month.", ar: "افتتاح الشهر القادم." } },

  // Floor 5 — law & finance
  { id: "5-1", floor: 5, slot: 0, status: "active", featured: true, name: { en: "Serrano & Partners", ar: "سيرانو وشركاؤه" }, ...cat("law", "Law Firm", "مكتب محاماة"), description: { en: "Corporate & international arbitration.", ar: "شركات وتحكيم دولي." }, rating: 4.9, url: "#" },
  { id: "5-2", floor: 5, slot: 1, status: "active", name: { en: "Vittori Notaries", ar: "فيتوري للتوثيق" }, ...cat("law", "Notary", "توثيق"), description: { en: "Deeds, estates, contracts.", ar: "عقود وتوثيق." }, rating: 4.7, url: "#" },
  { id: "5-3", floor: 5, slot: 2, status: "active", name: { en: "Ledger & Co.", ar: "ليدجر وشركاه" }, ...cat("office", "Accounting", "محاسبة"), description: { en: "Audit and tax advisory.", ar: "تدقيق واستشارات ضريبية." }, rating: 4.6, url: "#" },
  { id: "5-4", floor: 5, slot: 3, status: "available", name: { en: "", ar: "" }, ...cat("office", "Office Suite", "مكتب"), description: { en: "", ar: "" } },
  { id: "5-5", floor: 5, slot: 4, status: "active", name: { en: "Cordova Wealth", ar: "قرطبة لإدارة الثروات" }, ...cat("office", "Wealth Mgmt", "إدارة ثروات"), description: { en: "Private client portfolios.", ar: "محافظ العملاء الخاصة." }, rating: 4.8, url: "#" },
  { id: "5-6", floor: 5, slot: 5, status: "coming", name: { en: "Bianco Legal", ar: "بيانكو للاستشارات القانونية" }, ...cat("law", "Legal Advisory", "استشارات"), description: { en: "Opening this year.", ar: "افتتاح قريب." } },
  { id: "5-7", floor: 5, slot: 6, status: "active", name: { en: "Meridian Insurance", ar: "ميريديان للتأمين" }, ...cat("office", "Insurance", "تأمين"), description: { en: "Commercial and life policies.", ar: "بوالص تجارية وحياة." }, rating: 4.5, url: "#" },

  // Floor 6 — engineering & training
  { id: "6-1", floor: 6, slot: 0, status: "active", name: { en: "Palladio Architects", ar: "بالاديو للعمارة" }, ...cat("engineering", "Architecture", "عمارة"), description: { en: "Classical & modern practice.", ar: "عمارة كلاسيكية وحديثة." }, rating: 4.9, url: "#" },
  { id: "6-2", floor: 6, slot: 1, status: "active", featured: true, name: { en: "Novara Engineering", ar: "نوفارا للهندسة" }, ...cat("engineering", "Structural Eng.", "هندسة إنشائية"), description: { en: "Structural design and consulting.", ar: "تصميم إنشائي واستشارات." }, rating: 4.8, url: "#" },
  { id: "6-3", floor: 6, slot: 2, status: "active", name: { en: "Ateneo Training", ar: "أتينيو للتدريب" }, ...cat("training", "Training Center", "مركز تدريب"), description: { en: "Professional certifications.", ar: "شهادات مهنية." }, rating: 4.7, url: "#" },
  { id: "6-4", floor: 6, slot: 3, status: "available", name: { en: "", ar: "" }, ...cat("office", "Office Suite", "مكتب"), description: { en: "", ar: "" } },
  { id: "6-5", floor: 6, slot: 4, status: "active", name: { en: "Fiorentina Interiors", ar: "فيورنتينا للتصميم الداخلي" }, ...cat("engineering", "Interior Design", "تصميم داخلي"), description: { en: "Residential & commercial interiors.", ar: "تصميم داخلي." }, rating: 4.8, url: "#" },
  { id: "6-6", floor: 6, slot: 5, status: "closed", name: { en: "Aurea Language Institute", ar: "أوريا لتعليم اللغات" }, ...cat("training", "Languages", "لغات"), description: { en: "Term break — returning September.", ar: "عطلة فصلية — عودة سبتمبر." } },
  { id: "6-7", floor: 6, slot: 6, status: "coming", name: { en: "Kepler Data Academy", ar: "أكاديمية كبلر للبيانات" }, ...cat("training", "Data Training", "تدريب بيانات"), description: { en: "Opening in autumn.", ar: "افتتاح خريفي." } },

  // Floor 7 — companies (penthouse)
  { id: "7-1", floor: 7, slot: 0, status: "active", featured: true, name: { en: "ReelCraft Studios", ar: "استوديوهات ريل كرافت" }, ...cat("company", "Media House", "شركة إعلام"), description: { en: "The studio behind Vision Center.", ar: "الاستوديو خلف فيجن سنتر." }, rating: 5.0, url: "#" },
  { id: "7-2", floor: 7, slot: 1, status: "active", name: { en: "Sator Holdings", ar: "ساتور القابضة" }, ...cat("company", "Holding Co.", "قابضة"), description: { en: "Diversified investments.", ar: "استثمارات متنوعة." }, rating: 4.8, url: "#" },
  { id: "7-3", floor: 7, slot: 2, status: "active", name: { en: "Levante Trading", ar: "ليفانتي للتجارة" }, ...cat("company", "Import/Export", "استيراد وتصدير"), description: { en: "Mediterranean trade routes.", ar: "طرق التجارة المتوسطية." }, rating: 4.6, url: "#" },
  { id: "7-4", floor: 7, slot: 3, status: "available", name: { en: "", ar: "" }, ...cat("company", "Executive Suite", "جناح تنفيذي"), description: { en: "", ar: "" } },
  { id: "7-5", floor: 7, slot: 4, status: "active", name: { en: "Astra Ventures", ar: "أسترا فينتشرز" }, ...cat("company", "Venture Capital", "رأس مال مغامر"), description: { en: "Early-stage investments.", ar: "استثمارات مبكّرة." }, rating: 4.7, url: "#" },
  { id: "7-6", floor: 7, slot: 5, status: "coming", name: { en: "Meridian Group", ar: "مجموعة ميريديان" }, ...cat("company", "Conglomerate", "مجموعة"), description: { en: "Relocating this year.", ar: "انتقال هذا العام." } },
  { id: "7-7", floor: 7, slot: 6, status: "active", name: { en: "Concordia Consulting", ar: "كونكورديا للاستشارات" }, ...cat("company", "Strategy", "استراتيجية"), description: { en: "Boardroom-level advisory.", ar: "استشارات تنفيذية." }, rating: 4.9, url: "#" },
];

export function unitsOnFloor(floor: number) {
  return UNITS.filter((u) => u.floor === floor).sort((a, b) => a.slot - b.slot);
}
