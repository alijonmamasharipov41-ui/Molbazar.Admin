"use client";

import * as React from "react";
import { ImageIcon, MousePointerClick, Calendar } from "lucide-react";
import type { Banner } from "./banner-types";
import { getBannerStatus, getBannerCtr } from "./banner-types";

export interface BannerAnalyticsWidgetsProps {
  banners: Banner[];
}

export const BannerAnalyticsWidgets: React.FC<BannerAnalyticsWidgetsProps> = ({
  banners,
}) => {
  const { totalViews, avgCtr, activeCount } = React.useMemo(() => {
    const totalViews = banners.reduce((s, b) => s + b.views, 0);
    const active = banners.filter((b) => getBannerStatus(b) === "active");
    const activeCount = active.length;
    const totalCtr =
      banners.length > 0
        ? banners.reduce((s, b) => s + getBannerCtr(b), 0) / banners.length
        : 0;
    const avgCtr = Math.round(totalCtr * 100) / 100;
    return { totalViews, avgCtr, activeCount };
  }, [banners]);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <WidgetCard
        label="Jami ko'rilishlar"
        value={totalViews.toLocaleString("uz-UZ")}
        icon={<ImageIcon className="h-4 w-4 text-sky-400" />}
      />
      <WidgetCard
        label="O'rtacha bosish ko'rsatkichi (CTR)"
        value={`${avgCtr}%`}
        icon={<MousePointerClick className="h-4 w-4 text-indigo-400" />}
      />
      <WidgetCard
        label="Faol reklamalar"
        value={String(activeCount)}
        icon={<Calendar className="h-4 w-4 text-emerald-400" />}
      />
    </div>
  );
};

function WidgetCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-4 py-3">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_60%)]" />
      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-zinc-500">{label}</p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-900">
            {value}
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-zinc-50 shadow-lg shadow-zinc-900/40">
          {icon}
        </div>
      </div>
    </div>
  );
}
