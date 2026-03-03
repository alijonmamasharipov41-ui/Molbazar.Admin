"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog } from "@/components/ui/alert-dialog";
import {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner as deleteBannerApi,
  type BannerItem,
  type CreateBannerBody,
} from "@/src/lib/api";
import { BannerTable } from "@/components/dashboard/banners/BannerTable";
import { AddBannerModal } from "@/components/dashboard/banners/AddBannerModal";
import type { Banner } from "@/components/dashboard/banners/banner-types";

function toBanner(item: BannerItem): Banner {
  return {
    id: item.id,
    name: item.name,
    imageUrl: item.imageUrl,
    link: item.link,
    endDate: item.endDate ?? "",
    placement: item.placement,
    type: item.type,
    linkType: item.linkType,
    showAfterIndex: item.showAfterIndex ?? 0,
    priority: item.priority,
    views: item.views ?? 0,
    clicks: item.clicks ?? 0,
  };
}

export default function BannersPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState<Banner | null>(null);
  const [bannerToDelete, setBannerToDelete] = React.useState<Banner | null>(null);

  const { data: items = [], isLoading, error } = useQuery({
    queryKey: ["banners", { all: true }],
    queryFn: () => listBanners({ all: true }),
  });

  const createMutation = useMutation<BannerItem, Error, CreateBannerBody>({
    mutationFn: createBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      setModalOpen(false);
    },
  });

  const updateMutation = useMutation<
    BannerItem,
    Error,
    { id: string; body: Parameters<typeof updateBanner>[1] }
  >({
    mutationFn: ({ id, body }) => updateBanner(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      setModalOpen(false);
      setEditingBanner(null);
    },
  });

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteBannerApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      setBannerToDelete(null);
    },
  });

  const banners: Banner[] = React.useMemo(
    () => items.map(toBanner),
    [items]
  );

  const handleAdd = React.useCallback(
    (banner: Omit<Banner, "id">) => {
      createMutation.mutate({
        name: banner.name,
        imageUrl: banner.imageUrl,
        link: banner.link,
        endDate: banner.endDate || undefined,
        placement: banner.placement,
        type: banner.type,
        linkType: banner.linkType,
        showAfterIndex: banner.showAfterIndex,
        priority: banner.priority,
      });
    },
    [createMutation]
  );

  const handleUpdate = React.useCallback(
    (banner: Banner) => {
      updateMutation.mutate({
        id: banner.id,
        body: {
          name: banner.name,
          imageUrl: banner.imageUrl,
          link: banner.link,
          endDate: banner.endDate || null,
          placement: banner.placement,
          type: banner.type,
          linkType: banner.linkType,
          showAfterIndex: banner.showAfterIndex,
          priority: banner.priority,
        },
      });
    },
    [updateMutation]
  );

  const openEdit = React.useCallback((banner: Banner) => {
    setEditingBanner(banner);
    setModalOpen(true);
  }, []);

  const openAdd = React.useCallback(() => {
    setEditingBanner(null);
    setModalOpen(true);
  }, []);

  const confirmDelete = React.useCallback(() => {
    if (bannerToDelete) {
      deleteMutation.mutate(bannerToDelete.id);
    }
  }, [bannerToDelete, deleteMutation]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Bannerlar
          </h1>
          <p className="text-xs text-zinc-500">
            Banner boshqaruvi va statistikasi
          </p>
        </div>
        <Button onClick={openAdd} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Banner qo&apos;shish
        </Button>
      </div>

      {error && (
        <p className="text-sm text-red-600">
          {error instanceof Error ? error.message : "Xatolik yuz berdi"}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-zinc-500">Yuklanmoqda...</p>
      ) : (
        <BannerTable
          banners={banners}
          onEdit={openEdit}
          onDelete={setBannerToDelete}
        />
      )}

      <AddBannerModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditingBanner(null);
        }}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        initialBanner={editingBanner}
      />

      <AlertDialog
        open={Boolean(bannerToDelete)}
        onOpenChange={(open) => !open && setBannerToDelete(null)}
        title="Bannerni o‘chirish"
        description={
          bannerToDelete
            ? `"${bannerToDelete.name}" bannerni o‘chirishni xohlaysizmi?`
            : ""
        }
        confirmLabel={deleteMutation.isPending ? "O‘chirilmoqda..." : "Ha, o‘chirilsin"}
        cancelLabel="Bekor qilish"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
