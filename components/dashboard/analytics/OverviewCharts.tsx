"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const salesData = [
  { month: "Yan", value: 120 },
  { month: "Fev", value: 180 },
  { month: "Mar", value: 150 },
  { month: "Apr", value: 220 },
  { month: "May", value: 260 },
  { month: "Iyun", value: 210 },
];

const categoryData = [
  { name: "Elektronika", value: 40 },
  { name: "Kiyim-kechak", value: 25 },
  { name: "Uy-ro'zg'or", value: 20 },
  { name: "Boshqa", value: 15 },
];

const CATEGORY_COLORS = ["#38bdf8", "#6366f1", "#22c55e", "#eab308"];

export const OverviewCharts: React.FC = () => {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 md:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
              Savdo dinamikasi
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Oxirgi 6 oy bo'yicha tushum (mln UZS)
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
            Demo ma'lumot
          </span>
        </div>
        <div className="mt-3 h-56 overflow-hidden rounded-2xl bg-zinc-900/95 px-3 py-3 shadow-inner shadow-zinc-900/60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
              <XAxis dataKey="month" stroke="#a1a1aa" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis stroke="#a1a1aa" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: "rgba(63,63,70,0.4)" }}
                contentStyle={{ backgroundColor: "#09090b", borderRadius: 12, border: "1px solid #27272a", fontSize: 11 }}
                labelStyle={{ color: "#e4e4e7" }}
              />
              <Bar dataKey="value" radius={[8, 8, 4, 4]} barSize={26} fill="url(#barGradient)" />
              <defs>
                <linearGradient id="barGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 md:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
              Kategoriyalar bo'yicha ulush
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">Savdo hajmida kategoriyalar nisbati</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-48 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="#020617"
                  strokeWidth={2}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${entry.name}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#020617", borderRadius: 12, border: "1px solid #27272a", fontSize: 11 }}
                  labelStyle={{ color: "#e4e4e7" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-2 text-[11px] text-zinc-500">
            {categoryData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[index] }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-medium text-zinc-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
