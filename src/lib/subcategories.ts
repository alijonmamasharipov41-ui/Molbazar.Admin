/**
 * Sub-kategoriyalar (turlar) — hozircha localStorage da.
 * Kelajakda Firestore/API bilan almashtiriladi.
 */

import {
  MAIN_CATEGORIES,
  DON_TYPES,
  YEMISH_TYPES,
  PARANDALAR_TYPES,
  BALIQ_TYPES,
  CHORVA_TYPE_IDS,
  CHORVA_TYPES,
  type MainCategoryId,
} from "@/src/constants/data";

const STORAGE_KEY = "molbozor_subcategories";

export interface SubCategory {
  id: string;
  categoryId: MainCategoryId;
  name: string;
}

function loadFromStorage(): SubCategory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: SubCategory[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getSubCategories(): SubCategory[] {
  return loadFromStorage();
}

export function getSubCategoriesByCategory(categoryId: MainCategoryId): SubCategory[] {
  return loadFromStorage().filter((s) => s.categoryId === categoryId);
}

export function addSubCategory(categoryId: MainCategoryId, name: string): SubCategory {
  const list = loadFromStorage();
  const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const item: SubCategory = { id, categoryId, name: name.trim() };
  list.push(item);
  saveToStorage(list);
  return item;
}

export function updateSubCategory(id: string, name: string): void {
  const list = loadFromStorage();
  const idx = list.findIndex((s) => s.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], name: name.trim() };
    saveToStorage(list);
  }
}

export function deleteSubCategory(id: string): void {
  saveToStorage(loadFromStorage().filter((s) => s.id !== id));
}

/** Barcha turlarni constants/data.ts dan bazaga (localStorage) yuklash. Mavjudlar qayta yozilmaydi. */
export function seedSubCategoriesFromData(): { added: number; total: number } {
  const list = loadFromStorage();
  const existing = new Set(list.map((s) => `${s.categoryId}:${s.name}`));
  let added = 0;

  function push(categoryId: MainCategoryId, names: string[]) {
    names.forEach((name) => {
      const key = `${categoryId}:${name}`;
      if (existing.has(key)) return;
      existing.add(key);
      list.push({
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        categoryId,
        name,
      });
      added++;
    });
  }

  push("chorva", [...CHORVA_TYPE_IDS, ...Object.values(CHORVA_TYPES).flat()]);
  push("parandalar", PARANDALAR_TYPES);
  push("baliqlar", BALIQ_TYPES);
  push("don", DON_TYPES);
  push("yemish", YEMISH_TYPES);

  saveToStorage(list);
  return { added, total: list.length };
}

export function getMainCategoryName(categoryId: MainCategoryId): string {
  return MAIN_CATEGORIES.find((c) => c.id === categoryId)?.name ?? categoryId;
}
