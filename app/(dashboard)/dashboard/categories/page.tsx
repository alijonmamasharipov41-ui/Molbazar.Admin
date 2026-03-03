"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Database, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listCategories, createCategory, type CategoryItem } from "@/src/lib/api";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [parentId, setParentId] = React.useState<string>("");

  const { data: categories = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: listCategories,
  });

  const createMutation = useMutation({
    mutationFn: (body: { name: string; parent_id?: number | null }) =>
      createCategory(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Kategoriya qo'shildi");
      setModalOpen(false);
      setNewName("");
      setParentId("");
    },
    onError: (err: unknown) => {
      const e = err as { status?: number; message?: string };
      if (e?.status === 403) {
        toast.error("Faqat admin");
      } else {
        toast.error(e?.message || "Xatolik yuz berdi");
      }
    },
  });

  const getParentName = (id: number | null | undefined) => {
    if (id == null) return "—";
    const parent = categories.find((c) => c.id === id);
    return parent?.name ?? String(id);
  };

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) {
      toast.error("Nomi bo'sh bo'lmasin");
      return;
    }
    createMutation.mutate({
      name,
      parent_id: parentId ? parseInt(parentId, 10) : null,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Kategoriyalar
          </h1>
          <p className="text-xs text-zinc-500">
            Backend dan kategoriyalar ro'yxati. Yangi kategoriya qo'shish faqat admin uchun.
          </p>
        </div>
        <Button
          size="sm"
          className="h-9 rounded-xl px-4 text-xs"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Kategoriya qo&apos;shish
        </Button>
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <p>Ma&apos;lumotlarni yuklashda xatolik.</p>
          <Button size="sm" variant="outline" className="mt-2" onClick={() => refetch()}>
            Qayta urinish
          </Button>
        </div>
      )}

      {!isError && (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4">
          <h2 className="mb-3 text-sm font-semibold text-zinc-800">
            Barcha kategoriyalar ({categories.length})
          </h2>
          {isLoading ? (
            <p className="text-xs text-zinc-500">Yuklanmoqda...</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
              <table className="min-w-full border-collapse text-left text-xs">
                <thead className="bg-zinc-100 text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="border-b border-zinc-200 px-3 py-2 font-medium">ID</th>
                    <th className="border-b border-zinc-200 px-3 py-2 font-medium">Nomi</th>
                    <th className="border-b border-zinc-200 px-3 py-2 font-medium">Ust kategoriya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {categories.map((c) => (
                    <tr key={c.id} className="hover:bg-zinc-50">
                      <td className="px-3 py-2 text-zinc-600">{c.id}</td>
                      <td className="px-3 py-2 font-medium text-zinc-800">{c.name}</td>
                      <td className="px-3 py-2 text-zinc-600">{getParentName(c.parent_id ?? null)}</td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-6 text-center text-zinc-400">
                        Kategoriyalar yo&apos;q
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogHeader>
          <DialogTitle>Yangi kategoriya</DialogTitle>
          <DialogDescription>Kategoriya nomi va ixtiyoriy ust kategoriyani tanlang.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-700">Nomi</label>
              <Input
                className="h-9 rounded-lg border-zinc-300"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Kategoriya nomi"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-700">Ust kategoriya (ixtiyoriy)</label>
              <select
                className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-800"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">— Yo&apos;q</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setModalOpen(false)} type="button">
            Bekor qilish
          </Button>
          <Button size="sm" onClick={handleCreate} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
