"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Banner } from "./banner-types";
import { getBannerStatus, PLACEMENT_OPTIONS, BANNER_TYPE_OPTIONS, BANNER_LINK_TYPE_OPTIONS } from "./banner-types";

export interface BannerTableProps {
  banners: Banner[];
  onEdit: (banner: Banner) => void;
  onDelete: (banner: Banner) => void;
}

type FilterType = "all" | "hero" | "sidebar";
type FilterStatus = "all" | "active" | "expired";

function placementLabel(value: string): string {
  return PLACEMENT_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function typeLabel(value: string): string {
  return BANNER_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function linkTypeLabel(value: string): string {
  return BANNER_LINK_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso + "T12:00:00").toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export const BannerTable: React.FC<BannerTableProps> = ({
  banners,
  onEdit,
  onDelete,
}) => {
  const [filterType, setFilterType] = React.useState<FilterType>("all");
  const [filterStatus, setFilterStatus] = React.useState<FilterStatus>("all");
  const [lightboxSrc, setLightboxSrc] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return banners.filter((b) => {
      const status = getBannerStatus(b);
      if (filterType !== "all" && b.type !== filterType) return false;
      if (filterStatus !== "all" && status !== filterStatus) return false;
      return true;
    });
  }, [banners, filterType, filterStatus]);

  const closeLightbox = React.useCallback(() => setLightboxSrc(null), []);

  React.useEffect(() => {
    if (!lightboxSrc) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [lightboxSrc, closeLightbox]);

  if (banners.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
        <p className="text-sm text-zinc-500">Hozircha bannerlar yo'q. Yangi banner qo'shing.</p>
      </div>
    );
  }

  const lightboxNode =
    lightboxSrc &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        role="dialog"
        aria-modal="true"
        onClick={closeLightbox}
      >
        <button
          type="button"
          className="absolute right-4 top-4 rounded-full bg-zinc-800 p-2 text-zinc-100 hover:bg-zinc-700"
          onClick={closeLightbox}
          aria-label="Yopish"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={lightboxSrc}
          alt="Banner kattalashtirilgan"
          className="max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </div>,
      document.body
    );

  return (
    <>
      <div className="space-y-4">
        {/* Filtrlar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Turi:
          </span>
          {(["all", "hero", "sidebar"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                filterType === t
                  ? "bg-zinc-900 text-zinc-50"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              }`}
            >
              {t === "all" ? "Barchasi" : typeLabel(t)}
            </button>
          ))}
          <span className="ml-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Holati:
          </span>
          {(["all", "active", "expired"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                filterStatus === s
                  ? "bg-zinc-900 text-zinc-50"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              }`}
            >
              {s === "all" ? "Barchasi" : s === "active" ? "Active" : "Expired"}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-100/80">
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Rasm
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Nomi
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Turi
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Havola turi
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Index (keyin)
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Joylashuv
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Link (URL)
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Tugash muddati
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Holati
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Ko'rilishlar
                  </th>
                  <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Amallar
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-6 py-8 text-center text-sm text-zinc-500">
                      Tanlangan filtrlarga mos bannerlar yo'q.
                    </td>
                  </tr>
                ) : (
                filtered.map((banner) => {
                  const status = getBannerStatus(banner);
                  return (
                    <tr key={banner.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setLightboxSrc(banner.imageUrl)}
                          className="h-12 w-20 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 transition-opacity hover:opacity-90 focus:ring-2 focus:ring-sky-400 focus:ring-offset-1"
                        >
                          <img
                            src={banner.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3 font-medium text-zinc-900">{banner.name}</td>
                      <td className="px-4 py-3 text-zinc-600">{typeLabel(banner.type)}</td>
                      <td className="px-4 py-3 text-zinc-600">{linkTypeLabel(banner.linkType ?? "external_link")}</td>
                      <td className="px-4 py-3 tabular-nums text-zinc-600">{banner.showAfterIndex ?? 0}</td>
                      <td className="px-4 py-3 text-zinc-600">
                        {placementLabel(banner.placement)}
                      </td>
                      <td className="max-w-[140px] truncate px-4 py-3">
                        <a
                          href={banner.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-600 hover:underline"
                          title={banner.link}
                        >
                          {banner.link || "—"}
                        </a>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-zinc-700">{banner.priority}</td>
                      <td className="px-4 py-3 text-zinc-600">{formatDate(banner.endDate)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            status === "expired"
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {status === "expired" ? "Expired" : "Active"}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-zinc-700">
                        {banner.views.toLocaleString("uz-UZ")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-zinc-600 hover:bg-zinc-100"
                            onClick={() => onEdit(banner)}
                          >
                            <Pencil className="mr-1 h-3.5 w-3.5" />
                            Tahrirlash
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50"
                            onClick={() => onDelete(banner)}
                          >
                            <Trash2 className="mr-1 h-3.5 w-3.5" />
                            O'chirish
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {lightboxNode}
    </>
  );
}
