// inside g-admin.tsx (replace the UnitEditor function)
import { uploadFileToBucket } from "@/lib/supabase-storage";
import { createThumbnailBlob } from "@/lib/image-thumb";
import { supabase } from "@/integrations/supabase/client"; // موجود عندك بالفعل

export function UnitEditor({ unit, onSaved }: { unit: UnitRow; onSaved: () => void }) {
  const { t } = useI18n();
  const [nameEn, setNameEn] = useState(unit.name_en);
  const [nameAr, setNameAr] = useState(unit.name_ar);
  const [url, setUrl] = useState(unit.url ?? "");
  const [status, setStatus] = useState(unit.status);
  const [saved, setSaved] = useState(false);

  // image state
  const [imageUrl, setImageUrl] = useState<string | null>(unit.image ?? null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(unit.image_thumb ?? null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFile(file: File) {
    try {
      setUploadError(null);
      setUploading(true);
      const bucket = "unit-images";
      const fileBase = `units/${unit.id}/${Date.now()}_${file.name}`;

      // upload original
      const imagePublicUrl = await uploadFileToBucket(bucket, `${fileBase}`, file);
      setImageUrl(imagePublicUrl);

      // create/upload thumbnail
      const thumbBlob = await createThumbnailBlob(file, 400, 400);
      const thumbPublicUrl = await uploadFileToBucket(bucket, `units/${unit.id}/thumb_${Date.now()}_${file.name}`, thumbBlob);
      setThumbUrl(thumbPublicUrl);
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || String(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();

        // Update fields (including image urls if available)
        const updatePayload: any = {
          name_en: nameEn,
          name_ar: nameAr,
          url,
          status,
        };
        if (imageUrl) updatePayload.image = imageUrl;
        if (thumbUrl) updatePayload.image_thumb = thumbUrl;

        const { error } = await supabase.from("units").update(updatePayload).eq("id", unit.id);
        if (error) {
          // عرض خطأ مختصر للمستخدم
          console.error("Update error:", error);
          setUploadError(error.message);
          return;
        }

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

      {/* Image upload UI */}
      <label className="flex items-center gap-2">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          className="hidden"
          id={`file-${unit.id}`}
        />
        <button type="button" onClick={() => document.getElementById(`file-${unit.id}`)?.click()} className="rounded-sm border border-gold/40 px-3 py-1 text-[11px] uppercase tracking-widest hover:bg-gold/10">
          {uploading ? t("admin.uploading") : t("admin.uploadImage") || "Upload"}
        </button>
      </label>

      {/* preview */}
      {imageUrl && (
        <a href={imageUrl} target="_blank" rel="noreferrer" className="ms-2 text-xs text-marble/60 underline">
          {t("admin.viewImage") || "View image"}
        </a>
      )}
      {thumbUrl && <img src={thumbUrl} alt="thumb" className="ms-2 h-10 w-10 object-cover rounded-sm border" />}

      <button className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-navy-deep">
        {saved ? t("admin.saved") : t("admin.save")}
      </button>

      {uploadError && <div className="w-full text-xs text-gold">{uploadError}</div>}
    </form>
  );
}
