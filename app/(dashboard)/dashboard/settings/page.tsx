"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { Settings } from "lucide-react";

export default function DashboardSettingsPage() {
  return (
    <ComingSoon
      title="Tizim sozlamalari"
      description="Profil ma'lumotlari va tizim sozlamalarini boshqarish tez orada qo'shiladi."
      icon={<Settings className="h-7 w-7" />}
    />
  );
}
