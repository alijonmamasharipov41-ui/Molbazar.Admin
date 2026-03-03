"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";

const MOCK_ACTIONS = [
  { id: "1", action: "Admin mahsulot #45 ni tasdiqladi", time: "2 min oldin" },
  { id: "2", action: "Admin mahsulot #42 ni rad etdi", time: "15 min oldin" },
  { id: "3", action: "Admin mahsulot #38 ni tahrirladi", time: "1 soat oldin" },
  { id: "4", action: "Admin tizimga kirdi", time: "2 soat oldin" },
  { id: "5", action: "Admin mahsulot #30 ni o‘chirdi", time: "Kecha 18:45" },
];

export const SecurityLogTable: React.FC = () => {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-sky-500" />
        <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
          Xavfsizlik jurnali
        </h2>
      </div>
      <p className="mt-0.5 text-[11px] text-zinc-500">
        So‘nggi admin amallari (oxirgi 5 ta)
      </p>
      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="min-w-full border-collapse text-left text-xs">
          <thead className="bg-zinc-100 text-[11px] uppercase tracking-[0.12em] text-zinc-500">
            <tr>
              <th className="px-3 py-2 font-medium">Amal</th>
              <th className="px-3 py-2 font-medium text-right">Vaqt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {MOCK_ACTIONS.map((row) => (
              <tr key={row.id} className="hover:bg-zinc-50">
                <td className="px-3 py-2.5 text-zinc-800">{row.action}</td>
                <td className="px-3 py-2.5 text-right text-[11px] text-zinc-500">
                  {row.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
