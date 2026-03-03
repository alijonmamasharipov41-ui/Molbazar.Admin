"use client";

import * as React from "react";

export interface RegionStat {
  name: string;
  count: number;
  percent: number;
}

export interface RegionListPanelProps {
  /** API dan kelgan viloyat/tuman bo'yicha statistikalar */
  regions?: RegionStat[];
  loading?: boolean;
}

export const RegionListPanel: React.FC<RegionListPanelProps> = ({ regions = [], loading }) => {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-zinc-800">
        Hududlar bo&apos;yicha e&apos;lonlar
      </h3>
      <p className="mb-3 text-[11px] text-zinc-500">
        E&apos;lon qo&apos;yishda tanlangan viloyat (listinglar API dan)
      </p>
      {loading ? (
        <p className="text-xs text-zinc-400">Yuklanmoqda...</p>
      ) : regions.length === 0 ? (
        <p className="text-xs text-zinc-400">Hozircha ma&apos;lumot yo&apos;q</p>
      ) : (
        <div className="space-y-4">
          {regions.map((region) => (
            <div key={region.name}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-zinc-800">{region.name}</span>
                <span className="text-zinc-500">{region.count} ta</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
                  style={{ width: `${Math.max(region.percent, 2)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
