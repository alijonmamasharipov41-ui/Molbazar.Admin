import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Molbozor · Sozlamalar",
  description: "Molbozor admin paneli uchun tizim va profil sozlamalari.",
};

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Sozlamalar
        </h1>
        <p className="text-xs text-zinc-500">
          Bu bo‘limda profil maʼlumotlari va tizim sozlamalarini boshqarish
          mumkin. Hozircha demo kontent.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-500">
        Sozlamalar moduli hali backend bilan bog‘lanmagan. Keyingi bosqichda
        to‘liq integratsiya qilinadi.
      </div>
    </div>
  );
}

