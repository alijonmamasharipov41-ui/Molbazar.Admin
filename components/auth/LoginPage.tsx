"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  requestOtp,
  verifyOtp,
  AUTH_TOKEN_KEY,
  type ApiError,
} from "@/src/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Toast, type ToastState } from "@/components/ui/toast";
import { toast as sonnerToast } from "sonner";

type Step = "email" | "otp";

interface ApiResult {
  ok: boolean;
  status?: number;
  data?: unknown;
  error?: string;
}

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [sendLoading, setSendLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [toast, setToast] = useState<ToastState>({ open: false });
  const router = useRouter();

  function showToast(next: Omit<ToastState, "open">) {
    setToast({ ...next, open: true });
    setTimeout(() => {
      setToast((current) => ({ ...current, open: false }));
    }, 4000);
  }

  async function handleSendOtp() {
    const trimmed = email.trim();
    if (!trimmed) {
      showToast({
        variant: "error",
        title: "Email kiriting",
        description: "Email manzilini kiriting.",
      });
      return;
    }

    setSendLoading(true);
    setResult(null);

    try {
      const res = await requestOtp(trimmed);
      if (!res.ok) {
        sonnerToast.error(res.error || "Kod yuborilmadi");
        setResult({ ok: false, error: res.error });
        setSendLoading(false);
        return;
      }
      sonnerToast.success("Kod emailingizga yuborildi.");
      setStep("otp");
      setResult({ ok: true, data: { sent: true } });
    } catch (error) {
      const msg = (error as ApiError)?.message || "Serverga ulanib bo'lmadi";
      sonnerToast.error(msg);
      setResult({ ok: false, error: msg });
      showToast({
        variant: "error",
        title: "Xatolik",
        description: msg,
      });
    } finally {
      setSendLoading(false);
    }
  }

  async function handleVerifyOtp() {
    const trimmedEmail = email.trim();
    const code = otpCode.trim().replace(/\D/g, "").slice(0, 6);
    if (!trimmedEmail || code.length !== 6) {
      showToast({
        variant: "error",
        title: "Kodni kiriting",
        description: "6 xonali kodni kiriting.",
      });
      return;
    }

    setVerifyLoading(true);
    setResult(null);

    try {
      const res = await verifyOtp(trimmedEmail, code);
      if (!res.ok || !res.token) {
        const errMsg = res.error || "Tasdiqlash muvaffaqiyatsiz";
        sonnerToast.error(errMsg);
        setResult({ ok: false, error: errMsg });
        setVerifyLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      }

      setResult({ ok: true, status: 200, data: res.user });
      sonnerToast.success("Admin sifatida tizimga kirdingiz.");
      router.push("/dashboard");
    } catch (error) {
      const apiError = error as ApiError;
      const msg =
        apiError?.message || "Serverga ulanib bo'lmadi";
      sonnerToast.error(msg);
      setResult({
        ok: false,
        status: apiError?.status,
        error: msg,
      });
      showToast({
        variant: "error",
        title: "Tasdiqlash xatosi",
        description: msg,
      });
    } finally {
      setVerifyLoading(false);
    }
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50 flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#38bdf81a,_transparent_60%),_radial-gradient(circle_at_bottom,_#6366f11f,_transparent_55%)]" />
        <div className="relative z-10 flex w-full max-w-4xl items-center gap-10">
          <section className="hidden md:flex flex-1 flex-col gap-4">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-400/80">
              Molbozor
            </p>
            <h1 className="text-3xl md:text-4xl font-semibold leading-tight">
              Premium Admin Panel
              <span className="block text-slate-400 text-base mt-3">
                Tizimni boshqarish, statistika va monitoring uchun zamonaviy
                boshqaruv paneli.
              </span>
            </h1>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-400">
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <p className="font-medium text-slate-100">
                  Real-time integratsiya
                </p>
                <p className="mt-1 text-[11px] text-slate-400/90">
                  Backend bilan xavfsiz va barqaror ulanish.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <p className="font-medium text-slate-100">
                  Dark mode dizayn
                </p>
                <p className="mt-1 text-[11px] text-slate-400/90">
                  Premium, fokusni yo&apos;qotmaydigan UI.
                </p>
              </div>
            </div>
          </section>

          <section className="flex-1">
            <Card className="border-slate-800/80 bg-slate-950/70">
              <CardHeader>
                <CardTitle>Admin Login</CardTitle>
                <CardDescription>
                  Molbozor boshqaruv paneliga kirish uchun admin email orqali
                  tasdiqlash kodini oling.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@example.com"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={sendLoading || step === "otp"}
                    />
                  </div>

                  {step === "email" && (
                    <Button
                      className="mt-2 w-full"
                      size="lg"
                      disabled={sendLoading}
                      onClick={handleSendOtp}
                    >
                      {sendLoading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Yuborilmoqda...
                        </span>
                      ) : (
                        "Kod yuborish"
                      )}
                    </Button>
                  )}

                  {step === "otp" && (
                    <div
                      className="space-y-3"
                      style={{ animation: "loginOtpFade 0.3s ease-out" }}
                    >
                      <div className="space-y-1.5 pt-1">
                        <Label htmlFor="otp">Tasdiqlash kodi (6 ta raqam)</Label>
                        <Input
                          id="otp"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="000000"
                          autoComplete="one-time-code"
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(e.target.value.replace(/\D/g, ""))
                          }
                          disabled={verifyLoading}
                          className="font-mono text-lg tracking-[0.4em] text-center"
                        />
                      </div>
                      <Button
                        className="mt-2 w-full"
                        size="lg"
                        disabled={verifyLoading || otpCode.replace(/\D/g, "").length !== 6}
                        onClick={handleVerifyOtp}
                      >
                        {verifyLoading ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Tasdiqlanmoqda...
                          </span>
                        ) : (
                          "Tasdiqlash"
                        )}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          setStep("email");
                          setOtpCode("");
                          setResult(null);
                        }}
                        className="w-full text-center text-sm text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        Boshqa email kiritish
                      </button>
                    </div>
                  )}
                </div>

                <ApiResultPanel result={result} />
              </CardContent>
            </Card>
            <p className="mt-4 text-[11px] text-slate-500 text-center">
              Backend:{" "}
              <span className="font-mono text-slate-300">
                {process.env.NEXT_PUBLIC_API_BASE_URL || "NEXT_PUBLIC_API_BASE_URL"}
              </span>
            </p>
          </section>
        </div>
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: "@keyframes loginOtpFade { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }",
        }}
      />
      <Toast state={toast} onClose={() => setToast({ ...toast, open: false })} />
    </>
  );
};

interface ApiResultPanelProps {
  result: ApiResult | null;
}

const ApiResultPanel: React.FC<ApiResultPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-slate-800/80 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-500">
        API javoblari shu yerda ko&apos;rinadi.
      </div>
    );
  }

  const isDenied = result.error?.toLowerCase().includes("access denied") || result.error?.toLowerCase().includes("admin only");
  const statusColor =
    result.ok && result.status && result.status < 300
      ? "text-emerald-400"
      : isDenied
        ? "text-amber-400"
        : "text-red-400";

  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span className="uppercase tracking-[0.2em]">API RESPONSE</span>
        <span className={statusColor}>
          {result.ok ? "SUCCESS" : "ERROR"}{" "}
          {result.status ? `· ${result.status}` : ""}
        </span>
      </div>
      {isDenied && (
        <p className="text-sm text-amber-400 font-medium">
          Access denied. Admin only.
        </p>
      )}
      <div className="max-h-48 overflow-auto rounded-xl border border-slate-800/80 bg-slate-950/80 p-3 text-[11px] font-mono text-slate-200">
        <pre className="whitespace-pre-wrap break-all">
          {JSON.stringify(result, null, 2)}
        </pre>
      </div>
    </div>
  );
};
