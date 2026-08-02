ALTER TABLE public.units
  ADD COLUMN IF NOT EXISTS image text;

ALTER TABLE public.units
  ADD COLUMN IF NOT EXISTS image_thumb text;
