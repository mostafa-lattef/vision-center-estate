CREATE TYPE public.app_role AS ENUM ('admin','owner','staff');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$fn$;

CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  phone text,
  company text,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "profiles admin update" ON public.profiles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.towers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  tagline_en text,
  tagline_ar text,
  color text NOT NULL DEFAULT '#c9a227',
  accent text NOT NULL DEFAULT '#1b2a4a',
  floors int NOT NULL DEFAULT 8,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.towers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.towers TO authenticated;
GRANT ALL ON public.towers TO service_role;
ALTER TABLE public.towers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "towers public read" ON public.towers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "towers admin write" ON public.towers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tower_id uuid NOT NULL REFERENCES public.towers(id) ON DELETE CASCADE,
  floor int NOT NULL,
  position int NOT NULL,
  unit_number text NOT NULL,
  status text NOT NULL DEFAULT 'available',
  name_en text NOT NULL DEFAULT '',
  name_ar text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'shop',
  category_en text NOT NULL DEFAULT 'Retail',
  category_ar text NOT NULL DEFAULT 'تجزئة',
  description_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  url text,
  featured boolean NOT NULL DEFAULT false,
  rating numeric(2,1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tower_id, floor, position)
);
GRANT SELECT ON public.units TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.units TO authenticated;
GRANT ALL ON public.units TO service_role;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.unit_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_role public.app_role NOT NULL DEFAULT 'owner',
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (unit_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.unit_members TO authenticated;
GRANT ALL ON public.unit_members TO service_role;
ALTER TABLE public.unit_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.manages_unit(_user_id uuid, _unit_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT EXISTS (
    SELECT 1 FROM public.unit_members m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.user_id = _user_id AND m.unit_id = _unit_id AND m.approved AND p.approved
  );
$fn$;

CREATE POLICY "unit_members read" ON public.unit_members FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "unit_members request" ON public.unit_members FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND approved = false);
CREATE POLICY "unit_members admin write" ON public.unit_members FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE POLICY "units public read" ON public.units FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "units admin write" ON public.units FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "units member update" ON public.units FOR UPDATE TO authenticated
  USING (public.manages_unit(auth.uid(), id)) WITH CHECK (public.manages_unit(auth.uid(), id));

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $fn$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $fn$;
CREATE TRIGGER units_touch BEFORE UPDATE ON public.units FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, company, approved)
  VALUES (
    NEW.id, NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name',''),
    COALESCE(NEW.raw_user_meta_data->>'phone',''),
    COALESCE(NEW.raw_user_meta_data->>'company',''),
    NEW.email = 'almohandeseen@gmail.com'
  )
  ON CONFLICT (id) DO NOTHING;

  IF NEW.email = 'almohandeseen@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id,'admin') ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'requested_role',''),'owner')::public.app_role)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END; $fn$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.towers (code, name_en, name_ar, tagline_en, tagline_ar, color, accent, floors, sort_order) VALUES
 ('A','Grand Vision Tower','برج فيجن الكبير','Commerce & retail','التجارة والتجزئة','#c9a227','#1b2a4a',8,1),
 ('B','Marble Court','بلاط الرخام','Clinics & wellness','العيادات والصحة','#7fb3a8','#12333a',8,2),
 ('C','Sapphire House','دار الياقوت','Law & finance','القانون والمال','#6f8fd6','#141d3d',8,3),
 ('D','Amber Hall','قاعة العنبر','Companies & trade','الشركات والتجارة','#d98b45','#3a2210',8,4),
 ('E','Emerald Wing','جناح الزمرد','Training & media','التدريب والإعلام','#63a663','#12301c',8,5);

DO $seed$
DECLARE
  t record; f int; n int; i int; pattern int[]; st text; num text;
BEGIN
  FOR t IN SELECT * FROM public.towers ORDER BY sort_order LOOP
    pattern := CASE t.code
      WHEN 'A' THEN ARRAY[3,4,3,2,4,3,2,1]
      WHEN 'B' THEN ARRAY[2,3,4,3,2,4,3,1]
      WHEN 'C' THEN ARRAY[4,2,3,4,3,2,2,1]
      WHEN 'D' THEN ARRAY[3,3,2,4,4,3,2,2]
      ELSE ARRAY[2,4,3,3,2,3,4,1] END;
    FOR f IN 0..7 LOOP
      n := pattern[f+1];
      FOR i IN 1..n LOOP
        st := CASE ((f*7 + i*3 + t.sort_order) % 5)
                WHEN 0 THEN 'available'
                WHEN 4 THEN 'coming'
                ELSE 'active' END;
        num := (CASE WHEN f = 0 THEN 'G' ELSE f::text END) || lpad(i::text,2,'0');
        INSERT INTO public.units (tower_id, floor, position, unit_number, status, name_en, name_ar, category, category_en, category_ar, description_en, description_ar, featured, rating, url)
        VALUES (
          t.id, f, i, num, st,
          CASE WHEN st='active' THEN 'Unit ' || t.code || '-' || num ELSE '' END,
          CASE WHEN st='active' THEN 'وحدة ' || t.code || '-' || num ELSE '' END,
          CASE WHEN f <= 3 THEN 'shop' ELSE 'office' END,
          CASE WHEN f <= 3 THEN 'Commercial' ELSE 'Professional' END,
          CASE WHEN f <= 3 THEN 'تجاري' ELSE 'مهني' END,
          CASE WHEN st='active' THEN 'A distinguished address inside ' || t.name_en || '.' ELSE '' END,
          CASE WHEN st='active' THEN 'عنوان مميّز داخل ' || t.name_ar || '.' ELSE '' END,
          (i = 1 AND f % 3 = 0),
          CASE WHEN st='active' THEN 4.5 + ((i % 5) * 0.1) ELSE NULL END,
          CASE WHEN st='active' THEN '#' ELSE NULL END
        );
      END LOOP;
    END LOOP;
  END LOOP;
END $seed$;