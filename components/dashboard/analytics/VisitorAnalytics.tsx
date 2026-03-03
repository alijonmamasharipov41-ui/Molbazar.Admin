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
} from "recharts";
import { Eye, Users, Clock, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";

function useVisitorStats(date: string) {
  return React.useMemo(() => {
    const d = date || new Date().toISOString().slice(0, 10);
    const seed = d.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const todayVisitors = 800 + (seed % 600);
    const activeNow = 5 + (seed % 25);
    const avgMinutes = 3 + (seed % 6);
    const avgSeconds = seed % 60;
    const avgDuration = `${avgMinutes}:${avgSeconds.toString().padStart(2, "0")}`;
    const hours = Array.from({ length: 24 }, (_, i) => {
      const h = i.toString().padStart(2, "0");
      const count = Math.max(0, (todayVisitors / 24) + (seed % 40) - 20 + (i % 5) * 3);
      return { hour: `${h}:00`, count: Math.round(count) };
    });
    return { todayVisitors, activeNow, avgDuration, hourlyData: hours };
  }, [date]);
}

export interface VisitorAnalyticsProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export const VisitorAnalytics: React.FC<VisitorAnalyticsProps> = ({
  selectedDate,
  onDateChange,
}) => {
  const { todayVisitors, activeNow, avgDuration, hourlyData } = useVisitorStats(selectedDate);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-900">Tashriflar statistikasi</h2>
          <p className="text-xs text-zinc-500">Sayt tashriflari va sessiya ko'rsatkichlari</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-zinc-400" />
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="h-9 w-40 rounded-xl border-zinc-200 bg-zinc-50 text-xs text-zinc-800"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <VisitorCard label="Bugungi tashriflar" value={String(todayVisitors)} icon={<Eye className="h-4 w-4 text-sky-400" />} />
        <VisitorCard label="Hozir saytda" value={String(activeNow)} icon={<Users className="h-4 w-4 text-indigo-400" />} />
        <VisitorCard label="O'rtacha vaqt" value={avgDuration} sub="daqiqa" icon={<Clock className="h-4 w-4 text-emerald-400" />} />
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
          So'nggi 24 soat (soatlik tashriflar)
        </p>
        <div className="mt-3 h-56 overflow-hidden rounded-2xl bg-zinc-900/95 px-3 py-3 shadow-inner shadow-zinc-900/60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
              <XAxis dataKey="hour" stroke="#a1a1aa" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={3} />
              <YAxis stroke="#a1a1aa" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={28} />
              <Tooltip
                cursor={{ fill: "rgba(63,63,70,0.4)" }}
                contentStyle={{ backgroundColor: "#09090b", borderRadius: 12, border: "1px solid #27272a", fontSize: 11 }}
                labelStyle={{ color: "#e4e4e7" }}
                formatter={(value) => [typeof value === "number" ? value : 0, "Tashriflar"]}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={8} fill="url(#visitorBarGradient)" />
              <defs>
                <linearGradient id="visitorBarGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

function VisitorCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-4 py-3">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_60%)]" />
      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-zinc-500">{label}</p>
          <p className="mt-1 flex items-baseline gap-1.5 text-xl font-semibold tracking-tight text-zinc-900">
            {value}
            {sub && <span className="text-xs font-normal text-zinc-500">{sub}</span>}
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-zinc-50 shadow-lg shadow-zinc-900/40">
          {icon}
        </div>
      </div>
    </div>
  );
}
