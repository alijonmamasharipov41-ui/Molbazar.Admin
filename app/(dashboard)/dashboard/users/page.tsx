"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { listUsers } from "@/src/lib/api";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function UsersPage() {
  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: listUsers,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Foydalanuvchilar
        </h1>
        <p className="text-xs text-zinc-500">
          Foydalanuvchilar ro&apos;yxati
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600">
          {error instanceof Error ? error.message : "Xatolik yuz berdi"}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-zinc-500">Yuklanmoqda...</p>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
          <p className="text-sm text-zinc-500">Foydalanuvchilar yo&apos;q.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80">
                  <th className="px-3 py-3 font-medium text-zinc-600">ID</th>
                  <th className="px-3 py-3 font-medium text-zinc-600">Ism</th>
                  <th className="px-3 py-3 font-medium text-zinc-600">Telefon</th>
                  <th className="px-3 py-3 font-medium text-zinc-600">Rol</th>
                  <th className="px-3 py-3 font-medium text-zinc-600">Ro&apos;yxatdan o&apos;tgan</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-zinc-100 last:border-0">
                    <td className="px-3 py-3 text-zinc-500">{u.id}</td>
                    <td className="px-3 py-3 font-medium text-zinc-900">{u.full_name ?? "—"}</td>
                    <td className="px-3 py-3 text-zinc-700">{u.phone ?? "—"}</td>
                    <td className="px-3 py-3">
                      <span className={u.role === "admin" ? "font-medium text-amber-700" : "text-zinc-600"}>
                        {u.role ?? "user"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-zinc-500">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
