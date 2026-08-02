// src/lib/supabase-storage.ts
import { supabase } from "@/integrations/supabase/client";

export async function uploadFileToBucket(bucket: string, path: string, file: File | Blob) {
  // upsert: true يتيح استبدال الملف إذا كان موجودًا بنفس الاسم
  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (uploadError) throw uploadError;

  const { data: publicData, error: publicError } = supabase.storage.from(bucket).getPublicUrl(path);
  if (publicError) throw publicError;
  return publicData.publicUrl;
}
