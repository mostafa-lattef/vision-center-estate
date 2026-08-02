-- supabase/migrations/20260802_add_units_image.sql
ALTER TABLE public.units
  ADD COLUMN IF NOT EXISTS image text;
