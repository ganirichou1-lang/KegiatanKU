import type { CategoryId, Priority } from "./types";

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: "kerja", label: "Kerja", color: "#6A4DF4" },
  { id: "belajar", label: "Belajar", color: "#FF6A5C" },
  { id: "olahraga", label: "Olahraga", color: "#3FBF6E" },
  { id: "pribadi", label: "Pribadi", color: "#FFB82E" },
  { id: "belanja", label: "Belanja", color: "#3D8BFF" },
  { id: "lainnya", label: "Lainnya", color: "#FF5FA2" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>;

export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: "rendah", label: "Rendah" },
  { id: "sedang", label: "Sedang" },
  { id: "tinggi", label: "Tinggi" },
];

export const PRIORITY_RANK: Record<Priority, number> = { tinggi: 0, sedang: 1, rendah: 2 };
