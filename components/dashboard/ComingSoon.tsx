"use client";

import * as React from "react";
import { Clock } from "lucide-react";

interface ComingSoonProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export const ComingSoon: React.FC<ComingSoonProps> = ({
  title = "Tez kunda",
  description,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50/80 px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center text-zinc-400">
        {icon ?? <Clock className="h-12 w-12" />}
      </div>
      <h2 className="text-lg font-semibold text-zinc-800">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-500">
        {description ?? "Bu bo'lim hozircha ishlab chiqilmoqda. Tez orada qo'shiladi."}
      </p>
    </div>
  );
}
