"use client";

import * as React from "react";
import { Smartphone } from "lucide-react";
import type { Category } from "./category-types";

export interface MobilePreviewProps {
  /** Ko'rsatiladigan kategoriya (uning xususiyatlari mobil kartada chiqadi) */
  category: Category | null;
  /** Ixtiyoriy: e'lon sarlavhasi */
  listingTitle?: string;
}

/** Mobil ilovada e'lon qanday ko'rinishini kichik oyna orqali ko'rsatadi. Kategoriya o'zgarganda xususiyatlar avtomatik yangilanadi. */
export const MobilePreview: React.FC<MobilePreviewProps> = ({
  category,
  listingTitle = "Namuna e'lon",
}) => {
  const sampleValues = React.useMemo(() => {
    if (!category) return [];
    return category.attributes.map((attr) => {
      if (attr.type === "dropdown" && attr.options?.length) return attr.options[0];
      if (attr.type === "number") return "—";
      return "—";
    });
  }, [category]);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Smartphone className="h-4 w-4 text-zinc-500" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Mobil ko'rinish (Preview)
        </span>
      </div>
      <div className="mx-auto w-[280px] overflow-hidden rounded-[2rem] border-[10px] border-zinc-800 bg-zinc-900 shadow-xl">
        <div className="h-[400px] overflow-y-auto bg-zinc-100">
          <div className="sticky top-0 z-10 flex h-10 items-center justify-center border-b border-zinc-200 bg-white text-xs font-medium text-zinc-700">
            Molbozor
          </div>
          <div className="p-3">
            {category ? (
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
                <div className="h-32 bg-zinc-200" />
                <div className="p-3">
                  <p className="text-sm font-semibold text-zinc-900">{listingTitle}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{category.name}</p>
                  <p className="mt-2 text-base font-semibold text-zinc-900">12 500 000 so'm</p>
                  <div className="mt-3 space-y-1.5 border-t border-zinc-100 pt-2">
                    {category.attributes.map((attr, i) => (
                      <div key={attr.id} className="flex justify-between gap-2 text-[11px]">
                        <span className="text-zinc-500">{attr.label}</span>
                        <span className="font-medium text-zinc-800">
                          {sampleValues[i] ?? "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 py-12 text-center">
                <Smartphone className="mb-2 h-8 w-8 text-zinc-400" />
                <p className="text-xs text-zinc-500">Kategoriya tanlang yoki yangi qo'shing</p>
                <p className="mt-1 text-[10px] text-zinc-400">
                  Xususiyatlar mobil kartada avtomatik chiqadi
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
