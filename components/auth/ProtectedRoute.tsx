"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AUTH_TOKEN_KEY, me } from "@/src/lib/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = window.localStorage.getItem(AUTH_TOKEN_KEY);
    setToken(t);
    setInitialized(true);
  }, []);

  const { data: meData, isLoading: meLoading, isFetched: meFetched } = useQuery({
    queryKey: ["me", token],
    queryFn: me,
    enabled: !!token && pathname.startsWith("/dashboard"),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (!initialized) return;

    if (!token) {
      if (pathname !== "/login") {
        router.replace("/login");
      }
      return;
    }

    if (pathname === "/login") {
      router.replace("/dashboard");
      return;
    }

    if (!pathname.startsWith("/dashboard")) return;
    if (!meFetched || meLoading) return;

    if (!meData?.ok || meData?.user?.role !== "admin") {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
      }
      router.replace("/login");
    }
  }, [initialized, token, pathname, meFetched, meLoading, meData, router]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
          <p className="text-xs text-slate-400">Sessiya tekshirilmoqda...</p>
        </div>
      </div>
    );
  }

  if (!token && pathname !== "/login") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
          <p className="text-xs text-slate-400">Qayta yo‘naltirilmoqda...</p>
        </div>
      </div>
    );
  }

  if (token && pathname.startsWith("/dashboard") && (meLoading || (meFetched && (!meData?.ok || meData?.user?.role !== "admin")))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
          <p className="text-xs text-slate-400">Sessiya tekshirilmoqda, iltimos kuting...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
