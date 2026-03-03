export type BannerType = "hero" | "sidebar";
/** Banner turi: Kategoriya filtri, Maqola yoki Tashqi havola */
export type BannerLinkType = "category_filter" | "article" | "external_link";
export type BannerPlacement = "home" | "categories" | "listing";

export interface Banner {
  id: string;
  name: string;
  imageUrl: string;
  link: string;
  endDate: string; // ISO date YYYY-MM-DD
  placement: BannerPlacement;
  type: BannerType;
  /** Bosilganda qayerga: kategoriya filtri, maqola yoki tashqi havola */
  linkType: BannerLinkType;
  /** Lentada qaysi index'dan keyin chiqishi (0 = boshida) */
  showAfterIndex: number;
  priority: number; // 1-10, order number
  views: number;
  clicks: number;
}

export const PLACEMENT_OPTIONS: { value: BannerPlacement; label: string }[] = [
  { value: "home", label: "Bosh sahifa" },
  { value: "categories", label: "Kategoriyalar" },
  { value: "listing", label: "E'lon ichida" },
];

export const BANNER_TYPE_OPTIONS: { value: BannerType; label: string }[] = [
  { value: "hero", label: "Hero" },
  { value: "sidebar", label: "Sidebar" },
];

export const BANNER_LINK_TYPE_OPTIONS: { value: BannerLinkType; label: string }[] = [
  { value: "category_filter", label: "Kategoriya filtri" },
  { value: "article", label: "Maqola" },
  { value: "external_link", label: "Tashqi havola" },
];

export function isBannerExpired(endDate: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return endDate < today;
}

export function getBannerStatus(banner: Banner): "active" | "expired" {
  return isBannerExpired(banner.endDate) ? "expired" : "active";
}

export function getBannerCtr(banner: Banner): number {
  if (banner.views === 0) return 0;
  return Math.round((banner.clicks / banner.views) * 100 * 100) / 100;
}

/** Mock initial list — API ulanganda fetch bilan almashtiriladi */
export function getMockBanners(): Banner[] {
  const today = new Date();
  const future = new Date(today);
  future.setDate(future.getDate() + 14);
  const past = new Date(today);
  past.setDate(past.getDate() - 3);
  return [
    {
      id: "b1",
      name: "Yangi chegirmalar",
      imageUrl: "https://placehold.co/600x200/f1f5f9/64748b?text=Banner+1",
      link: "https://molbozor.uz/sale",
      endDate: future.toISOString().slice(0, 10),
      placement: "home",
      type: "hero",
      linkType: "external_link",
      showAfterIndex: 0,
      priority: 1,
      views: 12500,
      clicks: 412,
    },
    {
      id: "b2",
      name: "Chorva bo'limi",
      imageUrl: "https://placehold.co/300x150/e2e8f0/475569?text=Sidebar",
      link: "chorva",
      endDate: future.toISOString().slice(0, 10),
      placement: "categories",
      type: "sidebar",
      linkType: "category_filter",
      showAfterIndex: 6,
      priority: 2,
      views: 8200,
      clicks: 189,
    },
    {
      id: "b3",
      name: "Mavsumiy aksiya",
      imageUrl: "https://placehold.co/600x200/f8fafc/334155?text=Expired",
      link: "https://molbozor.uz/promo",
      endDate: past.toISOString().slice(0, 10),
      placement: "home",
      type: "hero",
      linkType: "external_link",
      showAfterIndex: 0,
      priority: 3,
      views: 34000,
      clicks: 1200,
    },
  ];
}
