"use client";

import { ProductsTable } from "@/components/dashboard/products";

export default function ProductsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900">Mahsulotlar</h1>
        <p className="text-xs text-zinc-500">
          Barcha mahsulotlarni boshqarish va qidirish
        </p>
      </div>
      <ProductsTable />
    </div>
  );
}
