"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Moliya
        </h1>
        <p className="text-xs text-zinc-500">
          To&apos;lovlar, kreditlar va monetizatsiya boshqaruvi
        </p>
      </div>
      <ComingSoon title="Moliya tez kunda" />
    </div>
  );
}
