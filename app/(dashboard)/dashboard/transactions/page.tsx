"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { Receipt } from "lucide-react";

export default function TransactionsPage() {
  return (
    <ComingSoon
      title="Tranzaksiyalar"
      description="To'lovlar va tranzaksiyalar ro'yxati tez orada qo'shiladi."
      icon={<Receipt className="h-7 w-7" />}
    />
  );
}
