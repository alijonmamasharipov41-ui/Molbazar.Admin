"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";

export default function LogsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Loglar
        </h1>
        <p className="text-xs text-zinc-500">
          So&apos;nggi admin amallari va xavfsizlik jurnali
        </p>
      </div>
      <ComingSoon title="Loglar tez kunda" />
    </div>
  );
}
