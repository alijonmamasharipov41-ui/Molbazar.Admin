import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
} from "axios";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://molbozor-backend.onrender.com/api";

export const AUTH_TOKEN_KEY = "admin_token";

export interface ApiError {
  message: string;
  status?: number;
}

// —— Auth (Admin: Email + OTP) ——
export interface OtpRequestResponse {
  ok: boolean;
  error?: string;
}

export interface OtpVerifyResponse {
  ok: boolean;
  token?: string;
  user?: MeUser;
  error?: string;
}

export async function requestOtp(email: string): Promise<OtpRequestResponse> {
  const res = await axios.post<{ ok: boolean; error?: string }>(
    `${API_BASE}/otp/request`,
    { email: email.trim().toLowerCase() }
  );
  const data = res.data;
  if (res.status >= 200 && res.status < 300 && data.ok) {
    return { ok: true };
  }
  return { ok: false, error: data.error || "Kod yuborilmadi" };
}

export async function verifyOtp(email: string, code: string): Promise<OtpVerifyResponse> {
  try {
    const res = await axios.post<{ ok: boolean; token?: string; user?: MeUser; error?: string }>(
      `${API_BASE}/otp/verify`,
      { email: email.trim().toLowerCase(), code: code.trim() },
      { headers: { "X-Admin-Panel": "true" } }
    );
    const data = res.data;
    if (res.status >= 200 && res.status < 300 && data.ok && data.token) {
      return { ok: true, token: data.token, user: data.user };
    }
    return { ok: false, error: data.error || "Tasdiqlash muvaffaqiyatsiz" };
  } catch (err: unknown) {
    const ax = err as { response?: { status?: number; data?: { error?: string } } };
    const status = ax.response?.status;
    const message = ax.response?.data?.error || (err as Error).message || "Xatolik";
    return { ok: false, error: status === 403 ? "Access denied. Admin only." : message };
  }
}

export interface MeUser {
  id: number;
  email?: string | null;
  role?: string | null;
  full_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface MeResponse {
  ok: boolean;
  user?: MeUser;
  error?: string;
}

/** Admin: barcha foydalanuvchilar */
export interface UserListItem {
  id: number;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export async function listUsers(): Promise<UserListItem[]> {
  const res = await api.get<{ ok: boolean; items: UserListItem[] }>("/users");
  return res.data?.items ?? [];
}

// —— Admin analytics ——
export interface AnalyticsDailyRow {
  day: string;
  listing_views: number;
  messages_sent: number;
  conversations_created: number;
  listings_created: number;
  app_opens: number;
  logins: number;
}

export interface AnalyticsOverviewResponse {
  ok: boolean;
  from: string;
  to: string;
  totals: {
    listing_views: number;
    messages_sent: number;
    conversations_created: number;
    listings_created: number;
    app_opens: number;
    logins: number;
  };
  daily: AnalyticsDailyRow[];
}

export async function getAnalyticsOverview(params: { from?: string; to?: string }): Promise<AnalyticsOverviewResponse> {
  const searchParams = new URLSearchParams();
  if (params.from) searchParams.set("from", params.from);
  if (params.to) searchParams.set("to", params.to);
  const q = searchParams.toString();
  const res = await api.get<AnalyticsOverviewResponse>(`/admin/analytics/overview${q ? `?${q}` : ""}`);
  return res.data;
}

export async function updateMe(body: { full_name?: string; phone?: string; avatar_url?: string }): Promise<MeUser> {
  const res = await api.patch<{ ok: boolean; user: MeUser }>("/users/me", body);
  return res.data.user;
}

// —— Listings (backend) ——
export interface ListingItem {
  id: number;
  user_id: number;
  category_id?: number | null;
  category_name?: string | null;
  title: string;
  description?: string | null;
  price: number;
  region?: string | null;
  district?: string | null;
  phone?: string | null;
  product_type?: string | null;
  status?: string | null;
  created_at?: string | null;
  images?: string[] | null;
  is_favorite?: boolean;
}

export interface ListListingsParams {
  page?: number;
  limit?: number;
  query?: string;
  category_id?: number;
  region?: string;
  district?: string;
  min_price?: number;
  max_price?: number;
  sort?: "new" | "price_asc" | "price_desc";
  user_id?: number;
}

export interface ListListingsResponse {
  ok: boolean;
  page: number;
  limit: number;
  total: number;
  items: ListingItem[];
}

export interface UpdateListingBody {
  title?: string;
  description?: string;
  price?: number;
  region?: string;
  district?: string;
  phone?: string;
  product_type?: string;
  category_id?: number | null;
  /** Faqat admin: approved | rejected */
  status?: "approved" | "rejected";
}

export interface CreateListingBody {
  title: string;
  description?: string;
  price?: number;
  category_id?: number | null;
  region?: string;
  district?: string;
  phone?: string;
  product_type?: string;
  images?: string[];
}

// —— Categories ——
export interface CategoryItem {
  id: number;
  name: string;
  parent_id?: number | null;
  created_at?: string | null;
}

export interface ListCategoriesResponse {
  ok?: boolean;
  items?: CategoryItem[];
  data?: CategoryItem[];
}

export interface CreateCategoryBody {
  name: string;
  parent_id?: number | null;
}

// —— Banners ——
export interface BannerItem {
  id: string;
  name: string;
  imageUrl: string;
  link: string;
  endDate: string;
  placement: "home" | "categories" | "listing";
  type: "hero" | "sidebar";
  linkType: "category_filter" | "article" | "external_link";
  showAfterIndex: number;
  priority: number;
  views: number;
  clicks: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListBannersParams {
  placement?: "home" | "categories" | "listing";
  /** Admin: barcha bannerlar (shu jumladan muddati o'tgan) */
  all?: boolean;
}

export async function listBanners(
  params?: ListBannersParams
): Promise<BannerItem[]> {
  const searchParams = new URLSearchParams();
  if (params?.placement) searchParams.set("placement", params.placement);
  if (params?.all) searchParams.set("all", "1");
  const q = searchParams.toString();
  const res = await api.get<{ ok: boolean; items: BannerItem[] }>(
    `/banners${q ? `?${q}` : ""}`
  );
  return res.data?.items ?? [];
}

export async function getBanner(id: string): Promise<BannerItem | null> {
  const res = await api.get<{ ok: boolean; item?: BannerItem }>(
    `/banners/${id}`
  );
  return res.data?.item ?? null;
}

export interface CreateBannerBody {
  name: string;
  imageUrl: string;
  link?: string;
  endDate?: string;
  placement?: "home" | "categories" | "listing";
  type?: "hero" | "sidebar";
  linkType?: "category_filter" | "article" | "external_link";
  showAfterIndex?: number;
  priority?: number;
}

export async function createBanner(
  body: CreateBannerBody
): Promise<BannerItem> {
  const res = await api.post<{ ok: boolean; item: BannerItem }>(
    "/banners",
    {
      name: body.name,
      image_url: body.imageUrl,
      link_url: body.link ?? "",
      end_date: body.endDate || null,
      placement: body.placement ?? "home",
      type: body.type ?? "hero",
      link_type: body.linkType ?? "external_link",
      show_after_index: body.showAfterIndex ?? 0,
      priority: body.priority ?? 1,
    }
  );
  return res.data.item;
}

export interface UpdateBannerBody {
  name?: string;
  imageUrl?: string;
  link?: string;
  endDate?: string | null;
  placement?: "home" | "categories" | "listing";
  type?: "hero" | "sidebar";
  linkType?: "category_filter" | "article" | "external_link";
  showAfterIndex?: number;
  priority?: number;
}

export async function updateBanner(
  id: string,
  body: UpdateBannerBody
): Promise<BannerItem> {
  const res = await api.put<{ ok: boolean; item: BannerItem }>(
    `/banners/${id}`,
    {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.imageUrl !== undefined && { image_url: body.imageUrl }),
      ...(body.link !== undefined && { link_url: body.link }),
      ...(body.endDate !== undefined && { end_date: body.endDate }),
      ...(body.placement !== undefined && { placement: body.placement }),
      ...(body.type !== undefined && { type: body.type }),
      ...(body.linkType !== undefined && { link_type: body.linkType }),
      ...(body.showAfterIndex !== undefined && { show_after_index: body.showAfterIndex }),
      ...(body.priority !== undefined && { priority: body.priority }),
    }
  );
  return res.data.item;
}

export async function deleteBanner(id: string): Promise<void> {
  await api.delete(`/banners/${id}`);
}

// —— Product (UI shape, mapped from Listing) ——
export type ProductStatus = "active" | "pending" | "sold" | "inactive" | "draft";

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  description?: string;
  category?: string;
  subCategory?: string;
  region?: string;
  district?: string;
  status?: ProductStatus;
  userPhone?: string;
  createdAt?: string;
  isFeatured?: boolean;
  images?: string[];
  product_type?: string;
  [key: string]: unknown;
}

export function listingToProduct(row: ListingItem): Product {
  const images = Array.isArray(row.images) ? row.images : [];
  return {
    id: String(row.id),
    name: row.title ?? "",
    price: row.price ?? 0,
    imageUrl: images[0],
    description: row.description ?? undefined,
    category: row.category_name ?? undefined,
    region: row.region ?? undefined,
    district: row.district ?? undefined,
    userPhone: row.phone ?? undefined,
    createdAt: row.created_at ?? undefined,
    images,
    product_type: row.product_type ?? undefined,
    status: (row.status === "approved"
      ? "active"
      : row.status === "rejected"
        ? "inactive"
        : "pending") as Product["status"],
  };
}

function createApiClient(): AxiosInstance {
  const instance = axios.create({ baseURL: API_BASE });

  instance.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
      const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError<{ error?: string }>) => {
      const status = error.response?.status;
      let message =
        error.response?.data?.error ||
        error.message ||
        "Noma'lum xatolik yuz berdi";
      if (status === 403) message = "Ruxsat yo'q";
      if (!error.response && error.message) message = "Serverga ulanib bo'lmadi";

      if (status === 401 && typeof window !== "undefined") {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      return Promise.reject({ message, status });
    }
  );

  return instance;
}

export const api = createApiClient();

/** Call server to invalidate token (increment token_version). Call before clearing local token. */
export async function logoutServer(): Promise<void> {
  await api.post("/auth/logout");
}

export async function me(): Promise<MeResponse> {
  const res = await api.get<{ ok: boolean; user?: MeUser; error?: string }>(
    "/users/me"
  );
  const data = res.data;
  return {
    ok: !!data.ok && !!data.user,
    user: data.user,
    error: data.error,
  };
}

export async function listListings(
  params: ListListingsParams = {}
): Promise<{ items: ListingItem[]; total: number; page: number; limit: number }> {
  const searchParams = new URLSearchParams();
  if (params.page != null) searchParams.set("page", String(params.page));
  if (params.limit != null) searchParams.set("limit", String(params.limit));
  if (params.query?.trim()) searchParams.set("query", params.query.trim());
  if (params.category_id != null) searchParams.set("category_id", String(params.category_id));
  if (params.region?.trim()) searchParams.set("region", params.region.trim());
  if (params.district?.trim()) searchParams.set("district", params.district.trim());
  if (params.min_price != null) searchParams.set("min_price", String(params.min_price));
  if (params.max_price != null) searchParams.set("max_price", String(params.max_price));
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.user_id != null) searchParams.set("user_id", String(params.user_id));

  const res = await api.get<ListListingsResponse>(
    `/listings?${searchParams.toString()}`
  );
  const data = res.data;
  return {
    items: data.items ?? [],
    total: data.total ?? 0,
    page: data.page ?? 1,
    limit: data.limit ?? 20,
  };
}

export async function getListing(id: string): Promise<ListingItem | null> {
  const res = await api.get<{ ok: boolean; item?: ListingItem }>(
    `/listings/${id}`
  );
  return res.data?.item ?? null;
}

export async function updateListing(
  id: string,
  body: UpdateListingBody
): Promise<ListingItem> {
  const res = await api.put<{ ok: boolean; item: ListingItem }>(
    `/listings/${id}`,
    body
  );
  return res.data.item;
}

export async function deleteListing(id: string): Promise<void> {
  await api.delete(`/listings/${id}`);
}

export async function createListing(
  body: CreateListingBody
): Promise<ListingItem> {
  const res = await api.post<{ ok: boolean; item: ListingItem }>(
    "/listings",
    body
  );
  return res.data.item;
}

export async function listCategories(): Promise<CategoryItem[]> {
  const res = await api.get<ListCategoriesResponse>("/categories");
  const data = res.data;
  const list = data?.items ?? data?.data;
  return Array.isArray(list) ? list : [];
}

export async function createCategory(
  body: CreateCategoryBody
): Promise<CategoryItem> {
  const res = await api.post<{ ok: boolean; item: CategoryItem }>(
    "/categories",
    body
  );
  return res.data.item;
}
