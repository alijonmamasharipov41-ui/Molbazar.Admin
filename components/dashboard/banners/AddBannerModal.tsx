"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Banner, BannerType, BannerPlacement, BannerLinkType } from "./banner-types";
import { PLACEMENT_OPTIONS, BANNER_TYPE_OPTIONS, BANNER_LINK_TYPE_OPTIONS } from "./banner-types";

const PRIORITY_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

const SHOW_AFTER_INDEX_OPTIONS = [0, 3, 6, 9, 12, 15, 20].map((n) => ({
  value: String(n),
  label: `${n} ta e'londan keyin`,
}));

export interface AddBannerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (banner: Omit<Banner, "id">) => void;
  onUpdate?: (banner: Banner) => void;
  initialBanner?: Banner | null;
}

const defaultForm = {
  name: "",
  imageUrl: "",
  link: "",
  endDate: "",
  placement: "home" as BannerPlacement,
  type: "hero" as BannerType,
  linkType: "external_link" as BannerLinkType,
  showAfterIndex: 0,
  priority: 1,
};

export const AddBannerModal: React.FC<AddBannerModalProps> = ({
  open,
  onOpenChange,
  onAdd,
  onUpdate,
  initialBanner,
}) => {
  const isEdit = Boolean(initialBanner?.id);
  const [form, setForm] = React.useState(defaultForm);

  React.useEffect(() => {
    if (open && initialBanner) {
      setForm({
        name: initialBanner.name,
        imageUrl: initialBanner.imageUrl,
        link: initialBanner.link,
        endDate: initialBanner.endDate,
        placement: initialBanner.placement,
        type: initialBanner.type,
        linkType: initialBanner.linkType ?? "external_link",
        showAfterIndex: initialBanner.showAfterIndex ?? 0,
        priority: initialBanner.priority,
      });
    } else if (open && !initialBanner) {
      setForm(defaultForm);
    }
  }, [open, initialBanner]);

  const resetForm = React.useCallback(() => {
    setForm(defaultForm);
  }, []);

  const handleClose = React.useCallback(() => {
    resetForm();
    onOpenChange(false);
  }, [onOpenChange, resetForm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl.trim() || !form.endDate.trim()) return;
    const priority = Math.min(10, Math.max(1, Number(form.priority) || 1));
    const showAfterIndex = Math.max(0, Number(form.showAfterIndex) || 0);
    if (isEdit && initialBanner && onUpdate) {
      onUpdate({
        ...initialBanner,
        name: form.name.trim() || "Banner",
        imageUrl: form.imageUrl,
        link: form.link.trim() || "#",
        endDate: form.endDate,
        placement: form.placement,
        type: form.type,
        linkType: form.linkType,
        showAfterIndex,
        priority,
      });
    } else {
      onAdd({
        name: form.name.trim() || "Banner",
        imageUrl: form.imageUrl,
        link: form.link.trim() || "#",
        endDate: form.endDate,
        placement: form.placement,
        type: form.type,
        linkType: form.linkType,
        showAfterIndex,
        priority,
        views: 0,
        clicks: 0,
      });
    }
    handleClose();
  };

  const placementSelectOptions = PLACEMENT_OPTIONS.map((o) => ({
    value: o.value,
    label: o.label,
  }));
  const typeSelectOptions = BANNER_TYPE_OPTIONS.map((o) => ({
    value: o.value,
    label: o.label,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Bannerni tahrirlash" : "Yangi banner qo'shish"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "O'zgarishlarni kiriting va saqlang."
            : "Rasm, link, muddat va joylashuvni kiriting. Muddati o'tgach holat avtomatik \"Expired\" bo'ladi."}
        </DialogDescription>
      </DialogHeader>
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <DialogBody>
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Nomi
              </label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Masalan: Yangi chegirmalar"
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Rasm (Drag & Drop yoki bosing)
              </label>
              <ImageDropzone
                value={form.imageUrl}
                onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
                onClear={() => setForm((p) => ({ ...p, imageUrl: "" }))}
                className="rounded-xl"
              />
              <p className="mt-1.5 text-[10px] text-zinc-500">
                Tavsiya: Rasmni kesib (crop) 16:9 yoki 3:1 nisbatda yuklang.
              </p>
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Banner bosilganda qaysi URL'ga o'tishi
              </label>
              <Input
                value={form.link}
                onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))}
                placeholder="https://..."
                type="url"
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Banner turi (bosilganda qayerga)
              </label>
              <Select
                options={BANNER_LINK_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={form.linkType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, linkType: e.target.value as BannerLinkType }))
                }
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Qaysi index'dan keyin chiqishi (lentada)
              </label>
              <Select
                options={SHOW_AFTER_INDEX_OPTIONS}
                value={String(form.showAfterIndex)}
                onChange={(e) =>
                  setForm((p) => ({ ...p, showAfterIndex: Number(e.target.value) || 0 }))
                }
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Priority (tartib raqami 1–10)
              </label>
              <Select
                options={PRIORITY_OPTIONS}
                value={String(form.priority)}
                onChange={(e) =>
                  setForm((p) => ({ ...p, priority: Number(e.target.value) || 1 }))
                }
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Muddat (reklama tugash sanasi)
              </label>
              <Input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Joylashuv
              </label>
              <Select
                options={placementSelectOptions}
                value={form.placement}
                onChange={(e) =>
                  setForm((p) => ({ ...p, placement: e.target.value as BannerPlacement }))
                }
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Turi
              </label>
              <Select
                options={typeSelectOptions}
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value as BannerType }))
                }
                className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
              />
            </div>
          </div>
        </DialogBody>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full border-zinc-600 text-zinc-300 hover:bg-zinc-800"
            onClick={handleClose}
          >
            Bekor qilish
          </Button>
          <Button
            type="submit"
            size="sm"
            className="h-8 rounded-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
            disabled={!form.imageUrl || !form.endDate}
          >
            {isEdit ? "Saqlash" : "Qo'shish"}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
