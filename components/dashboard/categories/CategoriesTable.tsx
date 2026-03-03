"use client";

import * as React from "react";
import { Pencil, Trash2, ListPlus, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Category } from "./category-types";

export interface CategoriesTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onSelectForPreview?: (category: Category | null) => void;
}

export const CategoriesTable: React.FC<CategoriesTableProps> = ({
  categories,
  onEdit,
  onDelete,
  onSelectForPreview,
}) => {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
        <p className="text-sm text-zinc-500">
          Hozircha kategoriyalar yo'q. Yangi kategoriya qo'shing (masalan: Eshak, Bug'u).
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-100/80">
              <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Nomi
              </th>
              <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Slug
              </th>
              <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Xususiyatlar
              </th>
              <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Sinonimlar
              </th>
              <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Amallar
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 bg-white">
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className="hover:bg-zinc-50"
                onClick={() => onSelectForPreview?.(cat)}
              >
                <td className="px-4 py-3 font-medium text-zinc-900">{cat.name}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-zinc-600">
                  {cat.slug}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-zinc-600">
                    <ListPlus className="h-3.5 w-3.5" />
                    {cat.attributes.length} ta
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-zinc-600">
                    <Tag className="h-3.5 w-3.5" />
                    {cat.synonyms.length} ta
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-[11px] text-zinc-600 hover:bg-zinc-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(cat);
                      }}
                    >
                      <Pencil className="mr-1 h-3.5 w-3.5" />
                      Tahrirlash
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(cat);
                      }}
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      O'chirish
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
