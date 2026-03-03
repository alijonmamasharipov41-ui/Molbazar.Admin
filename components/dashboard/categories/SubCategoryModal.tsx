"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";

export interface SubCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName: string;
  onSave: (name: string) => void;
  onClose: () => void;
  title: string;
}

export const SubCategoryModal: React.FC<SubCategoryModalProps> = ({
  open,
  onOpenChange,
  initialName,
  onSave,
  onClose,
  title,
}) => {
  const [name, setName] = React.useState(initialName);

  React.useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const handleClose = () => {
    onOpenChange(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <DialogBody>
          <label className="mb-1.5 block text-[11px] font-medium text-zinc-500">
            Tur nomi
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Bug'doy, Beda, Tovuq..."
            className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100"
            autoFocus
          />
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Bekor qilish
          </Button>
          <Button type="submit" size="sm" disabled={!name.trim()}>
            Saqlash
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
