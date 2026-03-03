"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import {
  listListings,
  createListing,
  updateListing,
  deleteListing,
  listCategories,
  listingToProduct,
  type Product,
  type UpdateListingBody,
  type CreateListingBody,
} from "@/src/lib/api";
import { MAIN_CATEGORIES, showLivestockFields } from "@/src/constants/data";
import { getSubCategoriesByCategory } from "@/src/lib/subcategories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Select, type SelectOption } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { ProductStatsWidget } from "./ProductStatsWidget";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

interface ProductsTableProps {}

interface ColumnConfig {
  key: keyof Product | "actions";
  label: string;
}

const columns: ColumnConfig[] = [
  { key: "imageUrl", label: "Rasm" },
  { key: "name", label: "Nomi" },
  { key: "price", label: "Narxi" },
  { key: "category", label: "Kategoriya" },
  { key: "subCategory", label: "Tur" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Amallar" },
];

type SortKey = "name" | "price" | "category" | "status";
type SortDirection = "asc" | "desc";

const REGION_OPTIONS_FALLBACK: SelectOption[] = [
  { value: "Toshkent", label: "Toshkent" },
  { value: "Samarqand", label: "Samarqand" },
  { value: "Buxoro", label: "Buxoro" },
  { value: "Andijon", label: "Andijon" },
  { value: "Farg'ona", label: "Farg'ona" },
  { value: "Namangan", label: "Namangan" },
];

const REGION_OPTIONS = REGION_OPTIONS_FALLBACK;

const productSchema = z.object({
  name: z.string().min(1, "Mahsulot nomi majburiy"),
  price: z
    .string()
    .min(1, "Narx majburiy")
    .refine((v) => !Number.isNaN(Number(v.replace(/\s/g, ""))) && Number(v.replace(/\s/g, "")) >= 0, "Narx noto'g'ri"),
  category: z.string().optional(),
  subCategory: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (v) =>
        !v ||
        v.startsWith("http") ||
        v.startsWith("data:") ||
        v.startsWith("blob:"),
      "URL yoki rasm fayl kerak"
    ),
  isFeatured: z.boolean().optional(),
  yoshi: z.union([z.string(), z.number()]).optional(),
  zoti: z.string().optional(),
  jinsi: z.string().optional(),
  vazni: z.union([z.string(), z.number()]).optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export const ProductsTable: React.FC<ProductsTableProps> = () => {
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [regionFilter, setRegionFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [priceMin, setPriceMin] = React.useState<string>("");
  const [priceMax, setPriceMax] = React.useState<string>("");
  const [page, setPage] = React.useState(1);
  const [sortKey, setSortKey] = React.useState<SortKey>("name");
  const [sortDirection, setSortDirection] = React.useState<SortDirection>("asc");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">("create");
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const queryClient = useQueryClient();
  const limit = 20;

  const sortBackend = sortKey === "price" ? (sortDirection === "asc" ? "price_asc" : "price_desc") : "new";

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: listCategories,
  });
  const categoryOptions: SelectOption[] = React.useMemo(() => {
    const list = categoriesData ?? [];
    return [{ value: "all", label: "Barcha kategoriyalar" }, ...list.map((c) => ({ value: String(c.id), label: c.name }))];
  }, [categoriesData]);

  const { data: listingsData, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["listings", page, limit, search, categoryFilter, regionFilter, priceMin, priceMax, sortBackend],
    queryFn: () =>
      listListings({
        page,
        limit,
        query: search.trim() || undefined,
        category_id: categoryFilter === "all" ? undefined : parseInt(categoryFilter, 10),
        region: regionFilter === "all" ? undefined : regionFilter,
        min_price: priceMin.trim() ? Number(priceMin.replace(/\s/g, "")) : undefined,
        max_price: priceMax.trim() ? Number(priceMax.replace(/\s/g, "")) : undefined,
        sort: sortBackend,
      }),
  });

  const products = React.useMemo(
    () => (listingsData?.items ?? []).map(listingToProduct),
    [listingsData]
  );
  const totalListings = listingsData?.total ?? 0;
  const filtered = products;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      price: "",
      category: "",
      subCategory: "",
      description: "",
      imageUrl: "",
      isFeatured: false,
      yoshi: undefined,
      zoti: "",
      jinsi: "",
      vazni: undefined,
    },
  });
  const imagePreview = form.watch("imageUrl");
  const formCategory = form.watch("category");
  const showLivestock = showLivestockFields(formCategory);
  const subCategoryOptions: SelectOption[] = formCategory
    ? getSubCategoriesByCategory(formCategory as "chorva" | "parandalar" | "baliqlar" | "don" | "yemish").map((s) => ({ value: s.name, label: s.name }))
    : [];

  const createMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const priceNum = typeof values.price === "number" ? values.price : Number(String(values.price).replace(/\s/g, ""));
      const payload: CreateListingBody = {
        title: values.name,
        description: values.description || undefined,
        price: Number.isNaN(priceNum) ? 0 : priceNum,
        category_id: values.category ? parseInt(String(values.category), 10) : null,
        region: "",
        district: "",
        phone: "",
        product_type: values.subCategory || undefined,
        images: values.imageUrl ? [values.imageUrl] : [],
      };
      return await createListing(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      toast.success("E'lon muvaffaqiyatli qo'shildi");
      setDialogOpen(false);
    },
    onError: (err: unknown) => {
      const apiError = err as { message?: string };
      toast.error(apiError?.message || "E'lonni qo'shishda xatolik yuz berdi.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      if (!selectedProduct?.id) throw new Error("E'lon ID topilmadi");
      const priceNum = typeof values.price === "number" ? values.price : Number(String(values.price).replace(/\s/g, ""));
      const payload: UpdateListingBody = {
        title: values.name,
        description: values.description || undefined,
        price: Number.isNaN(priceNum) ? undefined : priceNum,
        region: selectedProduct.region ?? undefined,
        district: selectedProduct.district ?? undefined,
        phone: selectedProduct.userPhone ?? undefined,
        product_type: selectedProduct.product_type ?? values.subCategory ?? undefined,
      };
      return await updateListing(String(selectedProduct.id), payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      toast.success("E'lon muvaffaqiyatli yangilandi");
      setDialogOpen(false);
    },
    onError: (err: unknown) => {
      const apiError = err as { message?: string };
      toast.error(apiError?.message || "E'lonni yangilashda xatolik yuz berdi.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedProduct?.id) throw new Error("E'lon ID topilmadi");
      await deleteListing(String(selectedProduct.id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      toast.success("E'lon o'chirildi");
      setDeleteOpen(false);
      setSelectedProduct(null);
    },
    onError: (err: unknown) => {
      const apiError = err as { message?: string };
      toast.error(apiError?.message || "E'lonni o'chirishda xatolik yuz berdi.");
    },
  });

  const approveRejectMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      return await updateListing(id, { status });
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      toast.success(status === "approved" ? "E'lon tasdiqlandi" : "E'lon rad etildi");
    },
    onError: (err: unknown) => {
      const apiError = err as { message?: string };
      toast.error(apiError?.message ?? "Status o'zgartirishda xatolik");
    },
  });


  function toggleSort(key: SortKey) {
    setSortKey((currentKey) => {
      if (currentKey === key) {
        setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
        return currentKey;
      }
      setSortDirection("asc");
      return key;
    });
  }

  const loading = isLoading || isFetching;

  function openCreateDialog() {
    setSelectedProduct(null);
    setDialogMode("create");
    form.reset({
      name: "",
      price: "",
      category: "",
      subCategory: "",
      description: "",
      imageUrl: "",
      isFeatured: false,
      yoshi: undefined,
      zoti: "",
      jinsi: "",
      vazni: undefined,
    });
    setDialogOpen(true);
  }

  function openEditDialog(product: Product) {
    setSelectedProduct(product);
    setDialogMode("edit");
    form.reset({
      name: String(product.name ?? ""),
      price: String(product.price ?? ""),
      category: String(product.category ?? ""),
      subCategory: String(product.subCategory ?? ""),
      description: String(product.description ?? ""),
      imageUrl: String(product.imageUrl ?? ""),
      isFeatured: Boolean(product.isFeatured),
      yoshi: typeof product.yoshi === "number" ? product.yoshi : typeof product.yoshi === "string" ? product.yoshi : undefined,
      zoti: String(product.zoti ?? ""),
      jinsi: String(product.jinsi ?? ""),
      vazni: typeof product.vazni === "number" ? product.vazni : typeof product.vazni === "string" ? product.vazni : undefined,
    });
    setDialogOpen(true);
  }

  function openDeleteDialog(product: Product) {
    setSelectedProduct(product);
    setDeleteOpen(true);
  }

  function onSubmit(values: ProductFormValues) {
    if (dialogMode === "create") createMutation.mutate(values);
    else updateMutation.mutate(values);
  }

  function exportToCsv() {
    const headers = ["Nomi", "Narxi (UZS)", "Kategoriya", "Hudud", "Status", "Telefon", "Sana"];
    const rows = filtered.map((p) => [
      p.name ?? "",
      typeof p.price === "number" ? String(p.price) : "",
      p.category ?? "",
      p.region ?? "",
      p.status ?? "",
      p.userPhone ?? "",
      p.createdAt ? new Date(p.createdAt).toLocaleDateString("uz-UZ") : "",
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `molbozor-mahsulotlar-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV yuklab olindi");
  }

  if (isError) {
    const apiError = error as { message?: string };
    const message = apiError?.message ?? "Ma'lumotlarni yuklashda xatolik yuz berdi.";
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
        <div className="flex items-center justify-between">
          <p>{message}</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Qayta urinish
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        <ProductStatsWidget products={products} />
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              placeholder="Mahsulot bo'yicha qidirish..."
              className="h-8 w-48 rounded-xl bg-zinc-50 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              options={categoryOptions}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 w-40 rounded-xl bg-zinc-50 text-[11px]"
            />
            <Select
              options={[{ value: "all", label: "Barcha hududlar" }, ...REGION_OPTIONS]}
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="h-8 w-36 rounded-xl bg-zinc-50 text-[11px]"
            />
            <Select
              options={[
                { value: "all", label: "Barcha statuslar" },
                { value: "active", label: "Active" },
                { value: "pending", label: "Pending" },
                { value: "sold", label: "Sold" },
                { value: "inactive", label: "Inactive" },
                { value: "draft", label: "Draft" },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 w-32 rounded-xl bg-zinc-50 text-[11px]"
            />
            <Input
              placeholder="Min narx"
              className="h-8 w-24 rounded-xl bg-zinc-50 text-xs"
              type="number"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
            />
            <Input
              placeholder="Max narx"
              className="h-8 w-24 rounded-xl bg-zinc-50 text-xs"
              type="number"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
            />
            <Button size="sm" variant="outline" className="h-8 rounded-xl px-3 text-[11px]" onClick={exportToCsv}>
              Excel ga eksport
            </Button>
            <Button size="sm" className="h-8 rounded-xl px-3 text-[11px]" onClick={openCreateDialog}>
              Yangi mahsulot
            </Button>
          </div>
          <p className="text-xs text-zinc-500">
            E'lonlar · <span className="font-medium text-zinc-700">{filtered.length} / {totalListings} ta</span>
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead className="bg-zinc-100 text-[11px] uppercase tracking-[0.16em] text-zinc-500">
              <tr>
                {columns.map((column) => {
                  const isSortable =
                    column.key === "name" || column.key === "price" || column.key === "category" || column.key === "status";
                  const isActive = sortKey === column.key;
                  return (
                    <th key={column.key} className="border-b border-zinc-200 px-3 py-2 font-medium">
                      {isSortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column.key as SortKey)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-800"
                        >
                          {column.label}
                          <span className="text-[9px]">{isActive ? (sortDirection === "asc" ? "▲" : "▼") : "↕"}</span>
                        </button>
                      ) : (
                        <span>{column.label}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white">
              {loading &&
                Array.from({ length: 6 }).map((_, index) => (
                  <tr key={`skeleton-${index}`} className="animate-pulse">
                    <td className="px-3 py-3"><div className="h-10 w-10 rounded-lg bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-32 rounded-full bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-16 rounded-full bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-20 rounded-full bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-20 rounded-full bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="h-3 w-16 rounded-full bg-zinc-100" /></td>
                    <td className="px-3 py-3"><div className="flex gap-2"><div className="h-7 w-14 rounded-full bg-zinc-100" /><div className="h-7 w-14 rounded-full bg-zinc-100" /></div></td>
                  </tr>
                ))}
              {!loading &&
                filtered.map((product) => (
                  <tr key={String(product.id)} className="hover:bg-zinc-50">
                    <td className="px-3 py-3">
                      {product.imageUrl ? (
                        <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                          {product.imageUrl.startsWith("data:") || product.imageUrl.startsWith("blob:") ? (
                            <img src={product.imageUrl} alt={product.name ?? "Mahsulot"} className="h-full w-full object-cover" />
                          ) : (
                            <Image src={product.imageUrl} alt={product.name ?? "Mahsulot"} fill className="object-cover" />
                          )}
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-zinc-200 bg-zinc-50 text-[10px] text-zinc-400">No image</div>
                      )}
                    </td>
                    <td className="max-w-xs px-3 py-3 text-[11px] text-zinc-800">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-medium">{product.name ?? "—"}</p>
                        {product.isFeatured && <Badge variant="warning" className="shrink-0 px-1.5 py-0 text-[9px]">Premium</Badge>}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-zinc-800">
                      {typeof product.price === "number"
                        ? new Intl.NumberFormat("uz-UZ", { style: "currency", currency: "UZS", maximumFractionDigits: 0 }).format(product.price)
                        : "—"}
                    </td>
                    <td className="px-3 py-3 text-[11px] text-zinc-600">{product.category ?? "—"}</td>
                    <td className="px-3 py-3 text-[11px] text-zinc-600">{product.subCategory ?? "—"}</td>
                    <td className="px-3 py-3"><StatusPill status={product.status} /></td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {product.status === "pending" && (
                          <>
                            <Button size="sm" className="h-7 bg-emerald-600 px-2 text-[10px] text-white hover:bg-emerald-700" onClick={() => approveRejectMutation.mutate({ id: product.id, status: "approved" })} disabled={approveRejectMutation.isPending}>Tasdiqlash</Button>
                            <Button size="sm" variant="outline" className="h-7 border-red-200 px-2 text-[10px] text-red-600 hover:bg-red-50" onClick={() => approveRejectMutation.mutate({ id: product.id, status: "rejected" })} disabled={approveRejectMutation.isPending}>Rad etish</Button>
                          </>
                        )}
                        <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => openEditDialog(product)}>Edit</Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => openDeleteDialog(product)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-[11px] text-zinc-400">
                    Ma'lumot topilmadi. Qidiruv so'zini o'zgartirib ko'ring.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {totalListings > 0 && (
          <div className="mt-3 flex items-center justify-between border-t border-zinc-200 px-3 py-2 text-[11px] text-zinc-500">
            <span>Sahifa {page} · jami {totalListings} ta</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Oldingi</Button>
              <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={page * limit >= totalListings} onClick={() => setPage((p) => p + 1)}>Keyingi</Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>{dialogMode === "create" ? "Yangi mahsulot qo'shish" : "Mahsulotni tahrirlash"}</DialogTitle>
          <DialogDescription>Mahsulot ma'lumotlarini to'ldiring. Narxni so'mda kiriting.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)} id="product-form">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Nomi</label>
              <Input className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("name")} />
              {form.formState.errors.name && <p className="text-[10px] text-red-400">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Narxi (UZS)</label>
              <Input className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("price")} />
              {form.formState.errors.price && <p className="text-[10px] text-red-400">{form.formState.errors.price.message as string}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Kategoriya</label>
              <Controller
                name="category"
                control={form.control}
                render={({ field }) => (
                  <Select
                    options={[{ value: "", label: "Tanlang" }, ...categoryOptions.filter((o) => o.value !== "all")]}
                    placeholder="Kategoriyani tanlang"
                    className="h-8 rounded-lg border-zinc-700 bg-zinc-900 text-xs text-zinc-50"
                    value={field.value ?? ""}
                    onChange={(e) => { field.onChange(e.target.value); form.setValue("subCategory", ""); }}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  />
                )}
              />
            </div>
            {formCategory && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-zinc-200">Tur (sub-kategoriya)</label>
                <Controller
                  name="subCategory"
                  control={form.control}
                  render={({ field }) => (
                    <Select
                      options={[{ value: "", label: "Tanlang" }, ...subCategoryOptions]}
                      placeholder="Turni tanlang"
                      className="h-8 rounded-lg border-zinc-700 bg-zinc-900 text-xs text-zinc-50"
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                  )}
                />
              </div>
            )}
            {showLivestock && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-zinc-200">Yoshi (yil)</label>
                    <Input type="number" min={0} className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("yoshi")} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-zinc-200">Vazni (kg)</label>
                    <Input type="number" min={0} className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("vazni")} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-zinc-200">Zoti</label>
                    <Input className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("zoti")} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-zinc-200">Jinsi</label>
                    <Input className="h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" {...form.register("jinsi")} placeholder="Erkak, Urg'ochi..." />
                  </div>
                </div>
              </>
            )}
            <div className="flex items-center gap-2">
              <Controller
                name="isFeatured"
                control={form.control}
                render={({ field }) => (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={Boolean(field.value)} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} className="h-4 w-4 rounded border-zinc-600 bg-zinc-900 text-sky-500 focus:ring-sky-500" />
                    <span className="text-[11px] text-zinc-300">Premium / VIP e'lon</span>
                  </label>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Tavsifi</label>
              <Textarea className="min-h-[70px] rounded-lg border-zinc-700 bg-zinc-900 text-xs text-zinc-50 placeholder:text-zinc-500" rows={3} {...form.register("description")} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-zinc-200">Rasm (sürg'a qo'yish yoki URL)</label>
              <ImageDropzone value={imagePreview || undefined} onChange={(url) => form.setValue("imageUrl", url)} onClear={() => form.setValue("imageUrl", "")} className="rounded-lg border border-zinc-700" />
              <Input className="mt-2 h-8 rounded-lg bg-zinc-900 text-xs text-zinc-50" placeholder="Yoki URL kiriting: https://..." {...form.register("imageUrl")} />
              {form.formState.errors.imageUrl && <p className="text-[10px] text-red-400">{form.formState.errors.imageUrl.message as string}</p>}
            </div>
          </form>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" size="sm" className="h-8 rounded-full px-3 text-[11px]" onClick={() => setDialogOpen(false)} type="button">Bekor qilish</Button>
          <Button size="sm" className="h-8 rounded-full px-4 text-[11px]" form="product-form" type="submit" isLoading={createMutation.isPending || updateMutation.isPending} disabled={createMutation.isPending || updateMutation.isPending}>
            {dialogMode === "create" ? "Saqlash" : "Yangilash"}
          </Button>
        </DialogFooter>
      </Dialog>

      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Mahsulotni o'chirish"
        description="Haqiqatan ham ushbu mahsulotni o'chirib tashlamoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi."
        confirmLabel={deleteMutation.isPending ? "O'chirilmoqda..." : "Ha, o'chirilsin"}
        cancelLabel="Bekor qilish"
        onConfirm={() => { if (!deleteMutation.isPending) deleteMutation.mutate(); }}
      />
    </>
  );
};

const StatusPill: React.FC<{ status?: Product["status"] }> = ({ status }) => {
  const label = status === "active" ? "Active" : status === "pending" ? "Pending" : status === "sold" ? "Sold" : status === "inactive" ? "Inactive" : status === "draft" ? "Draft" : "Unknown";
  const variant: "success" | "warning" | "secondary" | "default" = status === "active" ? "success" : status === "pending" ? "warning" : status === "sold" ? "secondary" : "default";
  return <Badge variant={variant}>{label}</Badge>;
};
