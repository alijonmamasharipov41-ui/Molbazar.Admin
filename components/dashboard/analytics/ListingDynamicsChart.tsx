"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Calendar, Layers } from "lucide-react";

// ——— Mock: real API ulanganda shu tip va endpoint ishlatiladi ———
export type ListingPeriod = "daily" | "monthly";

export interface ListingDataPoint {
  label: string;
  listings: number;
  views: number;
}

export interface ListingDynamicsFilters {
  period: ListingPeriod;
  categoryId: string;
  productId: string | null;
}

// Mock kategoriyalar (API: GET /categories)
const MOCK_CATEGORIES = [
  { value: "", label: "Barchasi" },
  { value: "mollar", label: "Mollar" },
  { value: "elektronika", label: "Elektronika" },
  { value: "kiyim", label: "Kiyim-kechak" },
  { value: "uy", label: "Uy-ro'zg'or" },
];

// Mock mahsulotlar qidiruv uchun (API: GET /products?search=...)
const MOCK_PRODUCTS = [
  { id: "p1", name: "iPhone 15 Pro" },
  { id: "p2", name: "Samsung TV 55\"" },
  { id: "p3", name: "Kiyim to'plami" },
  { id: "p4", name: "Divan" },
  { id: "p5", name: "Noutbuk HP" },
  { id: "p6", name: "Parda to'plami" },
  { id: "p7", name: "Televizor LG" },
];

// Mock: 1 oy kunbay (30 kun)
function getMockDailyData(categoryId: string, productId: string | null): ListingDataPoint[] {
  const seed = (categoryId || "all").length + (productId || "").length;
  return Array.from({ length: 30 }, (_, i) => ({
    label: `${i + 1}`,
    listings: Math.max(0, 15 + (seed % 20) + (i % 7) * 3 - (i % 5)),
    views: Math.max(0, 80 + (seed % 60) + i * 2 + (i % 4) * 10),
  }));
}

// Mock: 12 oy oybay
const MONTH_LABELS = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];

function getMockMonthlyData(categoryId: string, productId: string | null): ListingDataPoint[] {
  const seed = (categoryId || "all").length + (productId || "").length;
  return MONTH_LABELS.map((month, i) => ({
    label: month,
    listings: Math.max(0, 40 + (seed % 30) + i * 5 + (i % 3) * 8),
    views: Math.max(0, 200 + (seed % 150) + i * 25 + (i % 2) * 50),
  }));
}

export interface ListingDynamicsChartProps {
  /** Kelajakda: API dan olingan kategoriyalar */
  categories?: { value: string; label: string }[];
  /** Kelajakda: qidiruv bo'yicha mahsulotlar */
  productSuggestions?: { id: string; name: string }[];
}

export const ListingDynamicsChart: React.FC<ListingDynamicsChartProps> = ({
  categories = MOCK_CATEGORIES,
  productSuggestions = MOCK_PRODUCTS,
}) => {
  const [period, setPeriod] = React.useState<ListingPeriod>("monthly");
  const [categoryId, setCategoryId] = React.useState("");
  const [productSearch, setProductSearch] = React.useState("");
  const [selectedProductId, setSelectedProductId] = React.useState<string | null>(null);

  const chartData = React.useMemo(() => {
    if (period === "daily") return getMockDailyData(categoryId, selectedProductId);
    return getMockMonthlyData(categoryId, selectedProductId);
  }, [period, categoryId, selectedProductId]);

  const filteredProducts = React.useMemo(() => {
    if (!productSearch.trim()) return [];
    const q = productSearch.toLowerCase();
    return productSuggestions.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5);
  }, [productSearch, productSuggestions]);

  const selectProduct = (id: string, name: string) => {
    setSelectedProductId(id);
    setProductSearch(name);
  };

  const clearProduct = () => {
    setSelectedProductId(null);
    setProductSearch("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-900">E'lonlar dinamikasi</h2>
          <p className="text-xs text-zinc-500">E'lonlar soni va ko'rilishlar (kunbay / oybay)</p>
        </div>
      </div>

      {/* Filtrlar qatori */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/80 px-4 py-3">
        {/* Period switch */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-zinc-400" />
          <span className="text-xs font-medium text-zinc-600">Davr:</span>
          <div className="flex rounded-xl border border-zinc-200 bg-white p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setPeriod("daily")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                period === "daily"
                  ? "bg-zinc-900 text-zinc-50"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              1 oy (kunbay)
            </button>
            <button
              type="button"
              onClick={() => setPeriod("monthly")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                period === "monthly"
                  ? "bg-zinc-900 text-zinc-50"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              12 oy (oybay)
            </button>
          </div>
        </div>

        {/* Kategoriya tanlash */}
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-zinc-400" />
          <span className="text-xs font-medium text-zinc-600">Kategoriya:</span>
          <Select
            options={categories}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-44 rounded-xl border-zinc-200 bg-white text-xs"
          />
        </div>

        {/* Mahsulot qidiruv */}
        <div className="relative flex flex-1 items-center gap-2 sm:min-w-[200px]">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <div className="relative w-full max-w-xs">
            <Input
              type="text"
              placeholder="Mahsulot bo'yicha qidirish..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              onFocus={() => setSelectedProductId(null)}
              className="h-9 rounded-xl border-zinc-200 bg-white text-xs"
            />
            {selectedProductId && (
              <button
                type="button"
                onClick={clearProduct}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                aria-label="Tozalash"
              >
                ×
              </button>
            )}
            {filteredProducts.length > 0 && !selectedProductId && (
              <ul className="absolute left-0 right-0 top-full z-10 mt-1 max-h-40 overflow-auto rounded-xl border border-zinc-200 bg-white py-1 shadow-lg">
                {filteredProducts.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="w-full px-3 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100"
                      onClick={() => selectProduct(p.id, p.name)}
                    >
                      {p.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Dual line chart */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
          {period === "daily" ? "So'nggi 30 kun" : "So'nggi 12 oy"} — E'lonlar soni va Ko'rilishlar
        </p>
        <div className="mt-3 h-64 overflow-hidden rounded-2xl bg-zinc-900/95 px-3 py-3 shadow-inner shadow-zinc-900/60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#a1a1aa"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10 }}
              />
              <YAxis
                yAxisId="left"
                stroke="#a1a1aa"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10 }}
                width={32}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#a1a1aa"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10 }}
                width={32}
              />
              <Tooltip
                cursor={{ stroke: "#52525b" }}
                contentStyle={{
                  backgroundColor: "#09090b",
                  borderRadius: 12,
                  border: "1px solid #27272a",
                  fontSize: 11,
                }}
                labelStyle={{ color: "#e4e4e7" }}
                formatter={(value, name) => [
                  typeof value === "number" ? value : 0,
                  name === "listings" ? "E'lonlar soni" : "Ko'rilishlar soni",
                ]}
                labelFormatter={(label) =>
                  period === "monthly" ? label : `Kun ${label}`
                }
              />
              <Legend
                wrapperStyle={{ fontSize: 10 }}
                formatter={(value) =>
                  value === "listings" ? "E'lonlar soni" : "Ko'rilishlar soni"
                }
                iconType="line"
                iconSize={8}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="listings"
                name="listings"
                stroke="#38bdf8"
                strokeWidth={2}
                dot={{ fill: "#38bdf8", r: 3 }}
                activeDot={{ r: 5, fill: "#38bdf8", stroke: "#0c4a6e" }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="views"
                name="views"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ fill: "#6366f1", r: 3 }}
                activeDot={{ r: 5, fill: "#6366f1", stroke: "#312e81" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex items-center justify-end gap-4 text-[10px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-sky-400" />
            E'lonlar soni
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-indigo-500" />
            Ko'rilishlar soni
          </span>
        </div>
      </div>
    </div>
  );
};
