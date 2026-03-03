"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { AlertTriangle } from "lucide-react";

export default function ReportsPage() {
  return (
    <ComingSoon
      title="Shikoyatlar"
      description="Foydalanuvchi shikoyatlari va moderatsiya tez orada qo'shiladi."
      icon={<AlertTriangle className="h-7 w-7" />}
    />
  );
}
