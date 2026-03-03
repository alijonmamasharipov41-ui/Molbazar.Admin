"use client";

import { useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AUTH_TOKEN_KEY } from "@/src/lib/api";

const INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Auto logout after 30 minutes of no mouse/keyboard/click activity.
 * Only runs when user has admin_token (logged in) and is on dashboard.
 */
export function useAdminSessionTimeout() {
  const router = useRouter();
  const pathname = usePathname();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTokenAndRedirect = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    router.replace("/login");
  }, [router]);

  const resetTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    timeoutRef.current = setTimeout(clearTokenAndRedirect, INACTIVITY_MS);
  }, [clearTokenAndRedirect]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    const isDashboard = pathname?.startsWith("/dashboard") ?? false;
    if (!token || !isDashboard) return;

    resetTimer();

    const events = ["mousemove", "keydown", "click"] as const;
    const handleActivity = () => resetTimer();

    for (const ev of events) {
      window.addEventListener(ev, handleActivity);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      for (const ev of events) {
        window.removeEventListener(ev, handleActivity);
      }
    };
  }, [pathname, resetTimer]);
}
