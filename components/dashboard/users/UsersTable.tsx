"use client";

import * as React from "react";
import { Users as UsersIcon } from "lucide-react";

export const UsersTable: React.FC = () => {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
      <div className="flex items-center gap-2 text-zinc-700">
        <UsersIcon className="h-5 w-5 text-sky-500" />
        <h2 className="text-base font-semibold">Foydalanuvchilar</h2>
      </div>
      <p className="mt-2 text-sm text-zinc-500">
        Foydalanuvchilar ro'yxati va bloklash logikasi tez orada qo'shiladi.
      </p>
      <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 text-center text-xs text-zinc-400">
        Jadval placeholder
      </div>
    </div>
  );
};
