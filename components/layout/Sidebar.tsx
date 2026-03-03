import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  FolderTree,
  Image as ImageIcon,
  Users,
  AlertTriangle,
  FileText,
  Receipt,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavGroup {
  title: string;
  items: { label: string; href: string; icon: React.ReactNode }[];
}

const navGroups: NavGroup[] = [
  {
    title: "Asosiy Boshqaruv",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
      { label: "Analitika", href: "/dashboard/analytics", icon: <BarChart3 size={18} /> },
    ],
  },
  {
    title: "Kontent",
    items: [
      { label: "Mahsulotlar", href: "/dashboard/products", icon: <Package size={18} /> },
      { label: "Kategoriyalar", href: "/dashboard/categories", icon: <FolderTree size={18} /> },
      { label: "Bannerlar", href: "/dashboard/banners", icon: <ImageIcon size={18} /> },
    ],
  },
  {
    title: "Xavfsizlik",
    items: [
      { label: "Foydalanuvchilar", href: "/dashboard/users", icon: <Users size={18} /> },
      { label: "Shikoyatlar", href: "/dashboard/reports", icon: <AlertTriangle size={18} /> },
      { label: "Loglar", href: "/dashboard/logs", icon: <FileText size={18} /> },
    ],
  },
  {
    title: "Moliya",
    items: [
      { label: "Tranzaksiyalar", href: "/dashboard/transactions", icon: <Receipt size={18} /> },
    ],
  },
  {
    title: "Sozlamalar",
    items: [
      { label: "Profil", href: "/dashboard/profile", icon: <User size={18} /> },
      { label: "Tizim sozlamalari", href: "/dashboard/settings", icon: <Settings size={18} /> },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const pathname = usePathname();

  return (
    <>
      <aside
        className={`fixed left-0 top-0 z-10 hidden h-screen flex-col border-r border-zinc-800/80 bg-zinc-950/95 text-zinc-100 backdrop-blur-xl transition-all duration-300 md:flex ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <SidebarInner collapsed={collapsed} onToggle={onToggle} pathname={pathname} />
      </aside>

      <div className="md:hidden">
        {!collapsed && (
          <div
            className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
            onClick={onToggle}
          />
        )}
        <aside
          className={`fixed left-0 top-0 z-40 h-full w-64 transform border-r border-zinc-800/80 bg-zinc-950/95 text-zinc-100 backdrop-blur-xl transition-transform duration-300 ${
            collapsed ? "-translate-x-full" : "translate-x-0"
          }`}
        >
          <SidebarInner collapsed={false} onToggle={onToggle} pathname={pathname} />
        </aside>
      </div>
    </>
  );
};

interface SidebarInnerProps {
  collapsed: boolean;
  onToggle: () => void;
  pathname: string;
}

function isActive(href: string, pathname: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname.startsWith(href);
}

const SidebarInner: React.FC<SidebarInnerProps> = ({
  collapsed,
  onToggle,
  pathname,
}) => {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-xs font-semibold shadow-lg shadow-sky-500/40">
            MB
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight">Molbozor</span>
              <span className="text-[11px] text-zinc-400">Admin Dashboard</span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800/80"
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav className="mt-2 flex-1 space-y-4 overflow-y-auto px-2 pb-4">
        {navGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-zinc-800/80 text-zinc-50 shadow-inner shadow-zinc-900/60"
                        : "text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-100"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        active
                          ? "border-zinc-500/60 bg-zinc-900/90"
                          : "border-zinc-800/80 bg-zinc-950/90"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="truncate text-[13px] font-medium">
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-zinc-800/80 px-3 py-3">
        <div className="flex items-center gap-3 rounded-xl bg-zinc-900/70 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-sky-500 text-[11px] font-semibold">
            AD
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-col">
              <span className="block truncate text-xs font-medium leading-tight">
                Admin user
              </span>
              <span className="block truncate text-[10px] text-zinc-400">
                Super Admin
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
