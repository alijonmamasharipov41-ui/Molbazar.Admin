"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { SecurityLogTable } from "@/components/dashboard/SecurityLogTable";
import { listListings } from "@/src/lib/api";
import type { Product } from "@/src/lib/api";
import {
  Package2,
  CreditCard,
  Users,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Package,
  Eye,
  Radio,
  Plus,
  Shield,
  Download,
} from "lucide-react";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function useVisitorMock(date: string) {
  return useMemo(() => {
    const d = date || todayISO();
    const seed = d.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const todayVisitors = 800 + (seed % 600);
    const onlineNow = 5 + (seed % 25);
    return { todayVisitors, onlineNow };
  }, [date]);
}

export const DashboardOverview: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const { data } = useQuery({
    queryKey: ["listings", "overview"],
    queryFn: () => listListings({ page: 1, limit: 200 }),
  });

  const { todayVisitors, onlineNow } = useVisitorMock(selectedDate);

  const { totalProducts, activeOrders, monthlySales, newCustomers, pendingList, regionStats, districtStats } = useMemo(() => {
    const items = data?.items ?? [];
    const total = data?.total ?? items.length;
    const sum = items.reduce(
      (acc, item) =>
        typeof item.price === "number" ? acc + item.price : acc,
      0
    );
    const pendingItems = items.filter((l) => (l as { status?: string }).status === "pending");
    const pending = pendingItems.slice(0, 3).map((l) => ({
      id: String(l.id),
      name: l.title,
      price: l.price,
      category: l.category_name ?? undefined,
      region: l.region ?? undefined,
      status: "pending" as Product["status"],
      userPhone: l.phone ?? undefined,
      createdAt: l.created_at ?? undefined,
    })) as Product[];
    const byRegion: Record<string, number> = {};
    const byDistrict: Record<string, number> = {};
    for (const l of items) {
      const rKey = (l.region && String(l.region).trim()) || "Ko'rsatilmagan";
      byRegion[rKey] = (byRegion[rKey] ?? 0) + 1;
      const dKey = (l.district && String(l.district).trim()) || "";
      if (dKey) {
        byDistrict[dKey] = (byDistrict[dKey] ?? 0) + 1;
      }
    }
    const totalForPercent = items.length || 1;
    const regionStats = Object.entries(byRegion)
      .map(([name, count]) => ({ name, count, percent: Math.round((count / totalForPercent) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    const districtStats = Object.entries(byDistrict)
      .map(([name, count]) => ({ name, count, percent: Math.round((count / totalForPercent) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    return {
      totalProducts: total,
      activeOrders: total,
      monthlySales: sum,
      newCustomers: Math.round(total * 0.25),
      pendingList: pending,
      regionStats,
      districtStats,
    };
  }, [data]);

  const formattedMonthlySales =
    monthlySales > 0
      ? new Intl.NumberFormat("uz-UZ", {
          style: "currency",
          currency: "UZS",
          maximumFractionDigits: 0,
        }).format(monthlySales)
      : "—";

  function handleExportReport() {
    const items = data?.items ?? [];
    const headers = ["Nomi", "Narxi (UZS)", "Kategoriya", "Viloyat", "Tuman", "Status"];
    const rows = items.map((p) => [
      p.title ?? "",
      typeof p.price === "number" ? String(p.price) : "",
      p.category_name ?? "",
      p.region ?? "",
      p.district ?? "",
      (p as { status?: string }).status ?? "",
    ]);
    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `molbozor-hisobot-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Asosiy ko'rsatkichlar
          </h1>
          <p className="text-xs text-zinc-500">
            Molbozor platformasi bo'yicha tezkor metrikalar
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 font-medium text-emerald-600">
            LIVE
          </span>
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-1">
            Backend: <span className="ml-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <label className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1">
            <span className="text-zinc-500">Sana:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded border-0 bg-transparent text-zinc-800 outline-none focus:ring-0"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
        <SummaryCard
          label="Jami mahsulotlar"
          primary={typeof totalProducts === "number" && totalProducts > 0 ? String(totalProducts) : "—"}
          delta="+12%"
          deltaSuffix="oylik"
          positive
          icon={<Package2 className="h-4 w-4 text-sky-400" />}
        />
        <SummaryCard
          label="Oylik savdo"
          primary={formattedMonthlySales}
          delta="+8.4%"
          deltaSuffix="oylik"
          positive
          icon={<CreditCard className="h-4 w-4 text-emerald-400" />}
        />
        <SummaryCard
          label="Yangi mijozlar"
          primary={typeof newCustomers === "number" && newCustomers > 0 ? String(newCustomers) : "—"}
          delta="+3.1%"
          deltaSuffix="oylik"
          positive
          icon={<Users className="h-4 w-4 text-indigo-400" />}
        />
        <SummaryCard
          label="Aktiv buyurtmalar"
          primary={typeof activeOrders === "number" && activeOrders > 0 ? String(activeOrders) : "—"}
          delta="-4.2%"
          deltaSuffix="oylik"
          positive={false}
          icon={<ShoppingBag className="h-4 w-4 text-amber-400" />}
        />
        <SummaryCard
          label="Bugungi tashriflar"
          primary={String(todayVisitors)}
          delta="bugun"
          positive
          icon={<Eye className="h-4 w-4 text-sky-400" />}
        />
        <SummaryCard
          label="Hozir onlayn"
          primary={String(onlineNow)}
          delta="jonli"
          positive
          icon={<Radio className="h-4 w-4 text-emerald-400" />}
        />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold tracking-tight text-zinc-900">
          Viloyatlar bo&apos;yicha e&apos;lonlar
        </h2>
        <p className="mb-3 text-[11px] text-zinc-500">
          E&apos;lon qo&apos;yishda tanlangan viloyat (API dan)
        </p>
        {regionStats.length === 0 && districtStats.length === 0 ? (
          <p className="text-xs text-zinc-400">Hozircha ma&apos;lumot yo&apos;q (e&apos;lonlarda viloyat/tuman tanlangan bo&apos;ladi)</p>
        ) : (
          <>
            <div className="space-y-3">
              {regionStats.map((r) => (
                <div key={r.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-800">{r.name}</span>
                    <span className="text-zinc-500">{r.count} ta</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
                      style={{ width: `${Math.max(r.percent, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {districtStats.length > 0 && (
              <>
                <h3 className="mt-4 mb-2 text-xs font-semibold text-zinc-600">Tumanlar (top 5)</h3>
                <div className="space-y-1.5">
                  {districtStats.map((d) => (
                    <div key={d.name} className="flex justify-between text-[11px]">
                      <span className="text-zinc-700">{d.name}</span>
                      <span className="text-zinc-500">{d.count} ta</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/analytics"
          className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-white p-4 transition-colors hover:border-sky-200 hover:bg-sky-50/30"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-sky-400">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-zinc-900">Analitika</p>
            <p className="truncate text-xs text-zinc-500">Tashriflar, grafiklar va hududiy statistikalar</p>
          </div>
        </Link>
        <Link
          href="/dashboard/products"
          className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-white p-4 transition-colors hover:border-sky-200 hover:bg-sky-50/30"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-sky-400">
            <Package className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-zinc-900">Mahsulotlar</p>
            <p className="truncate text-xs text-zinc-500">E'lonlarni boshqarish va qidirish</p>
          </div>
        </Link>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold tracking-tight text-zinc-900">
          Tezkor amallar
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            href="/dashboard/products"
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-sky-300 hover:bg-sky-50/50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Plus className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-zinc-800">Yangi e'lon</span>
          </Link>
          <Link
            href="/dashboard/products?status=pending"
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-sky-300 hover:bg-sky-50/50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-zinc-800">Moderatsiya</span>
          </Link>
          <button
            type="button"
            onClick={handleExportReport}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Download className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-zinc-800">Hisobot yuklash</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
                Kutilayotgan e'lonlar
              </h2>
              {pendingList.length > 0 && (
                <Link
                  href="/dashboard/products"
                  className="text-[11px] font-medium text-sky-600 hover:underline"
                >
                  Barchasi
                </Link>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Tasdiqlanmagan (oxirgi 3 ta)
            </p>
            <ul className="mt-3 space-y-2">
              {pendingList.length === 0 ? (
                <li className="rounded-xl border border-zinc-200 bg-white px-3 py-4 text-center text-[11px] text-zinc-400">
                  Kutilayotgan e'lonlar yo'q
                </li>
              ) : (
                pendingList.map((p) => (
                  <li key={String(p.id)}>
                    <Link
                      href="/dashboard/products"
                      className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-2 transition-colors hover:bg-zinc-50"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                        {p.imageUrl && !p.imageUrl.startsWith("data:") && !p.imageUrl.startsWith("blob:") ? (
                          <Image
                            src={p.imageUrl}
                            alt={p.name ?? ""}
                            fill
                            className="object-cover"
                          />
                        ) : p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name ?? ""}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-400">
                            No img
                          </div>
                        )}
                      </div>
                      <span className="min-w-0 truncate text-xs font-medium text-zinc-800">
                        {p.name ?? "—"}
                      </span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
        <div className="lg:col-span-2">
          <SecurityLogTable />
        </div>
      </div>
    </div>
  );
};

interface SummaryCardProps {
  label: string;
  primary: string;
  delta: string;
  deltaSuffix?: string;
  positive: boolean;
  icon: React.ReactNode;
}

function SummaryCard({
  label,
  primary,
  delta,
  deltaSuffix,
  positive,
  icon,
}: SummaryCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-4 py-3">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),_transparent_60%),_radial-gradient(circle_at_bottom,_rgba(129,140,248,0.10),_transparent_55%)]" />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-zinc-500">{label}</p>
          <p className="mt-1 truncate text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
            {primary}
          </p>
          <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-50">
            {positive ? (
              <ArrowUpRight className="h-3 w-3 shrink-0 text-emerald-400" />
            ) : (
              <ArrowDownRight className="h-3 w-3 shrink-0 text-red-400" />
            )}
            <span>{delta}</span>
            {deltaSuffix && <span className="text-zinc-400">{deltaSuffix}</span>}
          </div>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-zinc-50 shadow-lg shadow-zinc-900/40">
          {icon}
        </div>
      </div>
    </div>
  );
}
