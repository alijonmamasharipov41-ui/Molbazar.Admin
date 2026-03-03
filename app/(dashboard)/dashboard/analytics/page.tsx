"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsOverview, listListings } from "@/src/lib/api";
import { RegionListPanel } from "@/components/dashboard/analytics";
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

function useRegionStats() {
  const { data, isLoading } = useQuery({
    queryKey: ["listings", "analytics-regions"],
    queryFn: () => listListings({ page: 1, limit: 500 }),
  });
  return React.useMemo(() => {
    const items = data?.items ?? [];
    const byRegion: Record<string, number> = {};
    for (const l of items) {
      const key = (l.region && String(l.region).trim()) || "Ko'rsatilmagan";
      byRegion[key] = (byRegion[key] ?? 0) + 1;
    }
    const total = items.length || 1;
    const regions = Object.entries(byRegion)
      .map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
    return { regions, isLoading };
  }, [data, isLoading]);
}

function formatDay(d: string) {
  const date = new Date(d);
  return date.toLocaleDateString("uz-UZ", { day: "2-digit", month: "short" });
}

export default function AnalyticsPage() {
  const [from, setFrom] = React.useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = React.useState(() => new Date().toISOString().slice(0, 10));

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["analytics-overview", from, to],
    queryFn: () => getAnalyticsOverview({ from, to }),
  });

  const { regions, isLoading: regionsLoading } = useRegionStats();

  const chartData = React.useMemo(() => {
    const daily = overview?.daily ?? [];
    return daily.map((row) => ({
      day: formatDay(row.day),
      fullDay: row.day,
      listing_views: row.listing_views,
      messages_sent: row.messages_sent,
    }));
  }, [overview?.daily]);

  const totals = overview?.totals ?? {
    listing_views: 0,
    messages_sent: 0,
    conversations_created: 0,
    listings_created: 0,
    app_opens: 0,
    logins: 0,
  };

  const loginRate =
    totals.app_opens > 0 ? Math.round((totals.logins / totals.app_opens) * 100) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Analitika
        </h1>
        <p className="text-xs text-zinc-500">
          Tashriflar, xabarlar va e&apos;lonlar statistikasi
        </p>
      </div>

      {/* Date range */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
        <span className="text-sm font-medium text-zinc-700">Oraliq:</span>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
        />
        <span className="text-zinc-400">—</span>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>

      {/* Totals cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            App ochishlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.app_opens.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Loginlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.logins.toLocaleString()}
          </p>
        </div>
        {loginRate != null && (
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Login foizi
            </p>
            <p className="mt-1 text-2xl font-bold text-zinc-900">{loginRate}%</p>
          </div>
        )}
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Ko&apos;rilishlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.listing_views.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Xabarlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.messages_sent.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Suhbatlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.conversations_created.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            E&apos;lonlar
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {overviewLoading ? "—" : totals.listings_created.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Line chart */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm font-medium text-zinc-700">
          Ko&apos;rilishlar va xabarlar (kunlik)
        </p>
        <div className="h-72">
          {overviewLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">
              Yuklanmoqda…
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">
              Ma&apos;lumot yo&apos;q
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#71717a" />
                <YAxis tick={{ fontSize: 11 }} stroke="#71717a" />
                <Tooltip
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDay ?? ""}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e4e4e7", fontSize: 12 }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="listing_views"
                  name="Ko'rilishlar"
                  stroke="#007AFF"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="messages_sent"
                  name="Xabarlar"
                  stroke="#34C759"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <RegionListPanel regions={regions} loading={regionsLoading} />
    </div>
  );
}
