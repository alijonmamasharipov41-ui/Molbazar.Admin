"use client";

import * as React from "react";
import { Plus, Trash2, ListPlus, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Category, CategoryAttribute, AttributeType } from "./category-types";
import { ATTRIBUTE_TYPE_OPTIONS, slugFromName } from "./category-types";

export interface CategoryFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (category: Omit<Category, "id">) => void;
  onUpdate?: (category: Category) => void;
  initialCategory?: Category | null;
}

function newAttributeId(): string {
  return `attr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  open,
  onOpenChange,
  onSave,
  onUpdate,
  initialCategory,
}) => {
  const isEdit = Boolean(initialCategory?.id);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [attributes, setAttributes] = React.useState<CategoryAttribute[]>([]);
  const [synonyms, setSynonyms] = React.useState<string[]>([]);
  const [synonymInput, setSynonymInput] = React.useState("");

  React.useEffect(() => {
    if (open && initialCategory) {
      setName(initialCategory.name);
      setSlug(initialCategory.slug);
      setAttributes(initialCategory.attributes.map((a) => ({ ...a })));
      setSynonyms([...initialCategory.synonyms]);
      setSynonymInput("");
    } else if (open && !initialCategory) {
      setName("");
      setSlug("");
      setAttributes([]);
      setSynonyms([]);
      setSynonymInput("");
    }
  }, [open, initialCategory]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!isEdit || slug === slugFromName(name)) setSlug(slugFromName(value));
  };

  const addAttribute = () => {
    setAttributes((prev) => [
      ...prev,
      { id: newAttributeId(), key: "", label: "", type: "text" },
    ]);
  };

  const updateAttribute = (id: string, patch: Partial<CategoryAttribute>) => {
    setAttributes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const removeAttribute = (id: string) => {
    setAttributes((prev) => prev.filter((a) => a.id !== id));
  };

  const addSynonym = () => {
    const v = synonymInput.trim().toLowerCase();
    if (v && !synonyms.includes(v)) {
      setSynonyms((prev) => [...prev, v]);
      setSynonymInput("");
    }
  };

  const removeSynonym = (word: string) => {
    setSynonyms((prev) => prev.filter((s) => s !== word));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const trimmedSlug = slug.trim() || slugFromName(trimmedName);
    const validAttrs = attributes.filter(
      (a) => a.key.trim() && a.label.trim()
    ).map((a) => ({
      ...a,
      key: a.key.trim().replace(/\s+/g, "_"),
      label: a.label.trim(),
      options: a.type === "dropdown" && a.options?.length ? a.options : undefined,
    }));
    if (isEdit && initialCategory && onUpdate) {
      onUpdate({
        ...initialCategory,
        name: trimmedName,
        slug: trimmedSlug,
        attributes: validAttrs,
        synonyms: [...synonyms],
      });
    } else {
      onSave({
        name: trimmedName,
        slug: trimmedSlug,
        attributes: validAttrs,
        synonyms: [...synonyms],
      });
    }
    onOpenChange(false);
  };

  const typeOptions = ATTRIBUTE_TYPE_OPTIONS.map((o) => ({
    value: o.value,
    label: o.label,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Kategoriyani tahrirlash" : "Yangi kategoriya qo'shish"}
        </DialogTitle>
        <DialogDescription>
          Kategoriya nomi, xususiyatlar (Dropdown/Raqam/Matn) va qidiruv sinonimlarini kiriting.
          Mobil ilovada xususiyatlar avtomatik chiqadi.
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
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Masalan: Eshaklar"
                  className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                  Slug (URL / API)
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="eshaklar"
                  className="rounded-xl border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                    <ListPlus className="h-3.5 w-3.5" />
                    Xususiyatlar
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 rounded-lg px-2 text-[11px] text-zinc-400 hover:bg-zinc-800"
                    onClick={addAttribute}
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Qo'shish
                  </Button>
                </div>
                <div className="space-y-2">
                  {attributes.map((attr) => (
                    <div
                      key={attr.id}
                      className="flex flex-wrap items-end gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/30 p-2"
                    >
                      <Input
                        placeholder="Kalit (key)"
                        value={attr.key}
                        onChange={(e) =>
                          updateAttribute(attr.id, {
                            key: e.target.value.replace(/\s/g, "_"),
                          })
                        }
                        className="h-8 flex-1 min-w-[80px] rounded-lg border-zinc-700 bg-zinc-900/50 text-[11px] text-zinc-100"
                      />
                      <Input
                        placeholder="Nom (label)"
                        value={attr.label}
                        onChange={(e) =>
                          updateAttribute(attr.id, { label: e.target.value })
                        }
                        className="h-8 flex-1 min-w-[80px] rounded-lg border-zinc-700 bg-zinc-900/50 text-[11px] text-zinc-100"
                      />
                      <Select
                        options={typeOptions}
                        value={attr.type}
                        onChange={(e) =>
                          updateAttribute(attr.id, {
                            type: e.target.value as AttributeType,
                            options:
                              e.target.value === "dropdown"
                                ? (attr.options ?? [])
                                : undefined,
                          })
                        }
                        className="h-8 w-28 rounded-lg border-zinc-700 bg-zinc-900/50 text-[11px] text-zinc-100"
                      />
                      {attr.type === "dropdown" && (
                        <Input
                          placeholder="Variantlar (vergul bilan)"
                          value={(attr.options ?? []).join(", ")}
                          onChange={(e) =>
                            updateAttribute(attr.id, {
                              options: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="h-8 flex-1 min-w-[120px] rounded-lg border-zinc-700 bg-zinc-900/50 text-[11px] text-zinc-100"
                        />
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-red-400 hover:bg-red-950/50"
                        onClick={() => removeAttribute(attr.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                  <Tag className="h-3.5 w-3.5" />
                  Sinonimlar (qidiruv teglari)
                </label>
                <p className="mb-2 text-[10px] text-zinc-500">
                  Masalan: ayg'ir, baytal, quyun — qidiruvda shu so'zlar ham kategoriyaga olib keladi.
                </p>
                <div className="flex flex-wrap gap-2">
                  {synonyms.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-zinc-700/80 px-2.5 py-0.5 text-[11px] text-zinc-200"
                    >
                      {s}
                      <button
                        type="button"
                        className="hover:text-zinc-50"
                        onClick={() => removeSynonym(s)}
                        aria-label={`${s} ni o'chirish`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <div className="flex gap-1">
                    <Input
                      value={synonymInput}
                      onChange={(e) => setSynonymInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          addSynonym();
                        }
                      }}
                      placeholder="So'z yozing, Enter"
                      className="h-8 w-36 rounded-lg border-zinc-700 bg-zinc-900/50 text-[11px] text-zinc-100 placeholder:text-zinc-500"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg border-zinc-600 text-zinc-300"
                      onClick={addSynonym}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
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
            onClick={() => onOpenChange(false)}
          >
            Bekor qilish
          </Button>
          <Button
            type="submit"
            size="sm"
            className="h-8 rounded-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
            disabled={!name.trim()}
          >
            {isEdit ? "Saqlash" : "Qo'shish" }
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
