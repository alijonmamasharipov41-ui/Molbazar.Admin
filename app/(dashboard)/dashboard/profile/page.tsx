"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { me, updateMe } from "@/src/lib/api";
import { toast } from "sonner";

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { data: meData, isLoading, error } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });
  const user = meData?.user;

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState("");

  React.useEffect(() => {
    if (user) {
      setFullName(user.full_name ?? "");
      setPhone(user.phone ?? "");
      setAvatarUrl(user.avatar_url ?? "");
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (body: { full_name?: string; phone?: string; avatar_url?: string }) => updateMe(body),
    onSuccess: (updated) => {
      queryClient.setQueryData(["me"], { ok: true, user: updated });
      toast.success("Profil yangilandi");
    },
    onError: (err: unknown) => {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: string }).message) : "Xatolik";
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      full_name: fullName.trim() || undefined,
      phone: phone.trim() || undefined,
      avatar_url: avatarUrl.trim() || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-zinc-500">Yuklanmoqda...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
        <p className="text-sm text-red-600">
          {error instanceof Error ? error.message : "Profil yuklanmadi"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 flex items-center gap-2">
          <User className="h-5 w-5" />
          Profil
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Shaxsiy ma&apos;lumotlarni tahrirlash
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="space-y-2">
          <Label htmlFor="full_name">Ism</Label>
          <Input
            id="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="To'liq ism"
            className="bg-white"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefon</Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998..."
            className="bg-white"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="avatar_url">Avatar URL</Label>
          <Input
            id="avatar_url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="bg-white"
          />
        </div>
        <div className="pt-2">
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </div>
      </form>
    </div>
  );
}
