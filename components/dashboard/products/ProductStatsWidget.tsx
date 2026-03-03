"use client";

import * as React from "react";
import { BarChart3 } from "lucide-react";
import type { Product } from "@/src/lib/api";
import { MAIN_CATEGORIES } from "@/src/constants/data";

export interface ProductStatsWidgetProps {
  products: Product[];
}

/** Guruhlash: avval kategoriya, keyin tur (subCategory yoki category) bo'yicha */
function useProductTypeCounts(products: Product[]): { label: string; count: number; categoryId: string }[] {
  return React.useMemo(() => {
    const map = new Map<string, number>();
    const categoryNames = new Map(MAIN_CATEGORIES.map((c) => [c.id, c.name]));

    products.forEach((p) => {
      const cat = p.category ?? "boshqa";
      const sub = p.subCategory?.trim() || p.name?.trim() || "Nomsiz";
      const key = `${cat}:${sub}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    });

    const entries = Array.from(map.entries())
      .map(([key, count]) => {
        const [categoryId, typeLabel] = key.split(":");
        const catName = categoryNames.get(categoryId as import("@/src/constants/data").MainCategoryId) ?? categoryId;
        return {
          label: typeLabel === "Nomsiz" ? catName : `${catName} · ${typeLabel}`,
          count,
          categoryId,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    return entries;
  }, [products]);
}

export const ProductStatsWidget: React.FC<ProductStatsWidgetProps> = ({ products }) => {
  const stats = useProductTypeCounts(products);

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3">
        <p className="text-xs text-zinc-500">
          <BarChart3 className="mr-1.5 inline h-4 w-4" />
          Statistikaga mahsulotlar bo'lganda hisoblanadi.
        </p>
      </div>
    );
  }

  const maxCount = Math.max(...stats.map((s) => s.count), 1);

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3">
      <div className="mb-2 flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-zinc-500" />
        <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Eng ko'p joylangan turlar
        </span>
      </div>
      <div className="space-y-1.5">
        {stats.map(({ label, count }) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <span className="w-32 shrink-0 truncate text-zinc-700" title={label}>
              {label}
            </span>
            <div className="h-2 min-w-[40px] flex-1 overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <span className="w-8 shrink-0 text-right font-medium tabular-nums text-zinc-600">
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
