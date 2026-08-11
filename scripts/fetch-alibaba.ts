import { createClient } from "@supabase/supabase-js";
import axios from "axios";
import * as cheerio from "cheerio";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://qpwmifetaezxhxxwcjxn.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface ExtractedCategory {
  name_ar: string;
  name_en: string;
  image_url: string;
}

// قائمة التصنيفات الاحتياطية المجهزة بالترجمة والصور
const FALLBACK_CATEGORIES: ExtractedCategory[] = [
  { name_ar: "الملابس والإكسسوارات", name_en: "Apparel & Accessories", image_url: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500" },
  { name_ar: "الإلكترونيات الاستهلاكية", name_en: "Consumer Electronics", image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" },
  { name_ar: "المنزل والحديقة", name_en: "Home & Garden", image_url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500" },
  { name_ar: "الجمال والعناية الشخصية", name_en: "Beauty & Personal Care", image_url: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500" },
  { name_ar: "الآلات والمعدات الصناعية", name_en: "Industrial Machinery", image_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500" },
  { name_ar: "الرياضة والترفيه", name_en: "Sports & Entertainment", image_url: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=500" },
  { name_ar: "قطع غيار السيارات", name_en: "Vehicle Parts", image_url: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=500" },
  { name_ar: "الهواتف والإكسسوارات", name_en: "Phones & Accessories", image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500" },
  { name_ar: "المجوهرات والساعات", name_en: "Jewelry & Watches", image_url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500" }
];

// دالة تنظيف الأسماء العربية والترجمة
function cleanAndFormatCategory(rawName: string): { name_ar: string; name_en: string } {
  let cleanAr = rawName
    .replace(/يتكرر البحث عنها/g, "")
    .replace(/شائع البحث/g, "")
    .replace(/البحث عن/g, "")
    .replace(/[Gg]5/g, "")
    .trim();

  if (!cleanAr) cleanAr = "منتجات عامة";

  let cleanEn = cleanAr;
  if (cleanAr.includes("أطقم نسائية") || cleanAr.includes("نساء")) cleanEn = "Women's Fashion Sets";
  else if (cleanAr.includes("الشيشة")) cleanEn = "Hookah & Accessories";
  else if (cleanAr.includes("الهواتف") || cleanAr.includes("هاتف")) cleanEn = "Smartphones & Mobile";
  else if (cleanAr.includes("طائرة") || cleanAr.includes("طيار")) cleanEn = "Drones & RC Tech";
  else if (cleanAr.includes("حمامات") || cleanAr.includes("سباحة")) cleanEn = "Swimming Pools & Gear";
  else if (cleanAr.includes("غرفة المعيشة") || cleanAr.includes("أثاث")) cleanEn = "Living Room Furniture";
  else if (cleanAr.includes("سيارات") || cleanAr.includes("سيارة")) cleanEn = "Auto Accessories";
  else if (cleanAr.includes("مجوهرات")) cleanEn = "Jewelry & Rings";

  return { name_ar: cleanAr, name_en: cleanEn };
}

async function fetchAlibabaCategories(): Promise<ExtractedCategory[]> {
  console.log("🌐 جاري الاتصال بموقع علي بابا وسحب القوائم...");

  try {
    const { data: html } = await axios.get("https://arabic.alibaba.com", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      timeout: 10000
    });

    const $ = cheerio.load(html);
    const scrapedCategories: ExtractedCategory[] = [];

    $("a[href*='category'], .cl-item, a[href*='trade/search']").each((i, el) => {
      const rawText = $(el).text().trim();
      const imgUrl = $(el).find("img").attr("src") || $(el).find("img").attr("data-src") || "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500";

      if (rawText && rawText.length > 2 && rawText.length < 50) {
        const { name_ar, name_en } = cleanAndFormatCategory(rawText);

        if (!scrapedCategories.some((c) => c.name_ar === name_ar)) {
          scrapedCategories.push({
            name_ar,
            name_en,
            image: imgUrl.startsWith("//") ? `https:${imgUrl}` : imgUrl
          });
        }
      }
    });

    if (scrapedCategories.length > 0) {
      console.log(`✅ تم سحب وتجهيز ${scrapedCategories.length} تصنيف حي ومترجم مع الصور.`);
      return scrapedCategories;
    }
  } catch (err) {
    console.warn("⚠️ تعذر الاتصال المباشر، سيتم استخدام القائمة الاحتياطية المجهزة.");
  }

  return FALLBACK_CATEGORIES;
}

async function seedAlibabaUnits() {
  const categories = await fetchAlibabaCategories();

  // 1️⃣ العثور على برج علي بابا
  const { data: towers, error: towerErr } = await supabase
    .from("towers")
    .select("id, name_ar")
    .or("code.ilike.%alibaba%,name_en.ilike.%alibaba%,name_ar.ilike.%علي بابا%");

  if (towerErr || !towers || towers.length === 0) {
    console.error("❌ لم يتم العثور على برج علي بابا!");
    return;
  }

  const alibabaTower = towers[0];

  // 2️⃣ البحث عن شركة علي بابا الرئيسية للربط بها (إن وجدت)
  const { data: mainCompany } = await supabase
    .from("companies")
    .select("id")
    .or("name_ar.ilike.%علي بابا%,slug.ilike.%alibaba%")
    .limit(1)
    .single();

  const companyId = mainCompany?.id || null;

  // 3️⃣ جلب الوحدات مرتبة تنازلياً (من الأعلى إلى الأسفل) 🔝
  const { data: units, error: unitsErr } = await supabase
    .from("units")
    .select("id, unit_number")
    .eq("tower_id", alibabaTower.id)
    .order("unit_number", { ascending: false });

  if (unitsErr || !units || units.length === 0) {
    console.error("❌ لا توجد وحدات مسجلة تحت هذا البرج!");
    return;
  }

  console.log(`📊 عدد الوحدات المتاحة للتحديث: ${units.length}`);

  // 4️⃣ تحديث بيانات الوحدات مباشرة بدلاً من جدول الشركات
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    const unit = units[i];

    if (!unit) break;

    const { error: updateErr } = await supabase
      .from("units")
      .update({
        name_ar: cat.name_ar,
        name_en: cat.name_en,
        image_url: cat.image_url,
        company_id: companyId, // ربط الشركة الرئيسية
        status: "active"
      })
      .eq("id", unit.id);

    if (updateErr) {
      console.error(`❌ خطأ في تحديث الوحدة (${unit.unit_number}):`, updateErr.message);
    } else {
      console.log(`✨ [الوحدة ${unit.unit_number}] 🔝 تم التحديث: ${cat.name_ar} | ${cat.name_en}`);
    }
  }

  console.log("🎉 اكتمل تحديث الوحدات بنجاح 100%!");
}

seedAlibabaUnits();
