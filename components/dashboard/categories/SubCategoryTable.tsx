"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubCategory } from "@/src/lib/subcategories";

export interface SubCategoryTableProps {
  items: SubCategory[];
  onEdit: (item: SubCategory) => void;
  onDelete: (item: SubCategory) => void;
}

export const SubCategoryTable: React.FC<SubCategoryTableProps> = ({
  items,
  onEdit,
  onDelete,
}) => {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-zinc-500">
        Bu kategoriyada hozircha turlar yo'q. &quot;Barcha turlarni bazaga yuklash&quot;
        tugmasini bosing yoki &quot;Tur qo'shish&quot; orqali qo'shing.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-100/80">
            <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Tur nomi
            </th>
            <th className="w-24 px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Amallar
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-zinc-50">
              <td className="px-4 py-2.5 font-medium text-zinc-800">{item.name}</td>
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-[11px]"
                    onClick={() => onEdit(item)}
                  >
                    <Pencil className="mr-1 h-3.5 w-3.5" />
                    Tahrir
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50"
                    onClick={() => onDelete(item)}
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
  );
};
