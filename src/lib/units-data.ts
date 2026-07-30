import { supabase } from "@/integrations/supabase/client";

export type UnitStatus = "active" | "available" | "coming" | "closed";

export type Tower = {
  id: string;
  code: string;
  name_en: string;
  name_ar: string;
  tagline_en: string | null;
  tagline_ar: string | null;
  color: string;
  accent: string;
  floors: number;
  sort_order: number;
};

export type UnitRow = {
  id: string;
  tower_id: string;
  floor: number;
  position: number;
  unit_number: string;
  status: UnitStatus;
  name_en: string;
  name_ar: string;
  category: string;
  category_en: string;
  category_ar: string;
  description_en: string;
  description_ar: string;
  url: string | null;
  featured: boolean;
  rating: number | null;
};

export const FLOORS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export async function fetchTowers(): Promise<Tower[]> {
  const { data, error } = await supabase
    .from("towers")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;

  const towers = (data ?? []) as Tower[];

  return towers.map((tower) => {
    if (tower.code === "A") {
      return {
        ...tower,
        name_en: "AliBaba Tower",
        name_ar: "برج علي بابا",
      };
    }
    return tower;
  });
}

export async function fetchTowers(): Promise<Tower[]> {
  const { data, error } = await supabase
    .from("towers")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;

  const towers = (data ?? []) as Tower[];

  return towers.map((tower) => {
    switch (tower.code) {
      case "A":
        return {
          ...tower,
          name_en: "AliBaba Tower",
          name_ar: "برج علي بابا",
        };
      case "B":
        return {
          ...tower,
          name_en: "Noon Tower",
          name_ar: "برج نون",
        };
      case "C":
        return {
          ...tower,
          name_en: "Shein Tower",
          name_ar: "برج شي إن",
        };
      case "D":
        return {
          ...tower,
          name_en: "Amazon Tower",
          name_ar: "برج أمازون",
        };
      case "E":
        return {
          ...tower,
          name_en: "AliExpress Tower",
          name_ar: "برج علي إكسبريس",
        };
      default:
        return tower;
    }
  });
}
