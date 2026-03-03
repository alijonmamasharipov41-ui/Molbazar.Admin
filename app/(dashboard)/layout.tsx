"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { AUTH_TOKEN_KEY, logoutServer } from "@/src/lib/api";
import { useAdminSessionTimeout } from "@/src/hooks/useAdminSessionTimeout";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const router = useRouter();

  useAdminSessionTimeout();

  async function handleLogout() {
    await logoutServer().catch(() => {});
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
    router.replace("/login");
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-900">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((prev) => !prev)}
        />

        <div
          className={`flex flex-1 flex-col bg-zinc-100 transition-[margin-left] duration-300 ${
            collapsed ? "md:ml-[76px]" : "md:ml-64"
          }`}
        >
          <Navbar onLogout={handleLogout} />
          <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
            <div className="mx-auto max-w-6xl rounded-2xl bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.20)]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

