import * as React from "react";
import { Search, Bell, LogOut, ChevronDown, Package, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";

interface NavbarProps {
  onLogout: () => void;
}

const MOCK_NOTIFICATIONS = [
  { id: "1", text: "Ali tomonidan yangi mahsulot qo‘shildi", time: "5 min", icon: "product" },
  { id: "2", text: "#123 raqamli e‘lon uchun shikoyat qabul qilindi", time: "1 soat", icon: "report" },
  { id: "3", text: "Samsung TV tasdiqlandi", time: "2 soat", icon: "product" },
  { id: "4", text: "3 ta yangi moderator so‘rovi", time: "Kecha", icon: "report" },
];

export const Navbar: React.FC<NavbarProps> = ({ onLogout }) => {
  const [openProfile, setOpenProfile] = React.useState(false);
  const [openNotifications, setOpenNotifications] = React.useState(false);

  function toggleProfile() {
    setOpenProfile((prev) => !prev);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-md">
      <div className="flex flex-1 items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            className="h-9 w-full rounded-xl bg-zinc-100 pl-9 text-xs text-zinc-800 placeholder:text-zinc-400 focus-visible:ring-zinc-400"
            placeholder="Dashboard ichidan qidirish..."
          />
        </div>
      </div>

      <div className="ml-4 flex items-center gap-3">
        <Dropdown
          open={openNotifications}
          onOpenChange={setOpenNotifications}
          align="right"
          trigger={
            <button
              type="button"
              onClick={() => setOpenNotifications((prev) => !prev)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            >
              <Bell size={16} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-sky-500" />
            </button>
          }
        >
          <div className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Bildirishnomalar
          </div>
          {MOCK_NOTIFICATIONS.map((n) => (
            <button
              key={n.id}
              type="button"
              className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs text-zinc-800 hover:bg-zinc-50"
            >
              {n.icon === "product" ? (
                <Package size={14} className="mt-0.5 shrink-0 text-sky-500" />
              ) : (
                <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-500" />
              )}
              <span className="flex-1">{n.text}</span>
              <span className="shrink-0 text-[10px] text-zinc-400">{n.time}</span>
            </button>
          ))}
        </Dropdown>

        <div className="relative">
          <button
            type="button"
            onClick={toggleProfile}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-2 py-1.5 text-xs text-zinc-800 hover:bg-zinc-200"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 text-[11px] font-semibold text-white">
              AD
            </div>
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-[11px] font-medium leading-tight">
                Admin user
              </span>
              <span className="text-[10px] text-zinc-500">admin@molbozor.uz</span>
            </div>
            <ChevronDown size={14} className="text-zinc-500" />
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-zinc-200 bg-white p-2 text-xs shadow-xl">
              <div className="px-2 py-1.5 text-[11px] text-zinc-500">
                Profil
              </div>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-zinc-800 hover:bg-zinc-100"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Hisob maʼlumotlari
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-zinc-800 hover:bg-zinc-100"
              >
                Tizim sozlamalari
              </button>
              <div className="my-1 border-t border-dashed border-zinc-200" />
              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-start gap-2 px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={onLogout}
              >
                <LogOut size={14} />
                Tizimdan chiqish
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

