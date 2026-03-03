# Admin / Backend / Mobil — ulanishlar holati

## ✅ To‘liq ulangan zanjirlar

| Funksiya | Backend | Admin | Mobil |
|----------|---------|--------|-------|
| **Auth (login)** | `POST /api/auth/login` (phone + password) | ✅ Login, token, `me()`, admin tekshiruv | ✅ (profil/chat uchun token) |
| **Listings (e'lonlar)** | `GET/POST/PUT/DELETE /api/listings`, `?user_id=`, `status` (pending/approved/rejected) | ✅ Mahsulotlar: ro‘yxat, qo‘shish, tahrir, o‘chirish, **Tasdiqlash/Rad etish** | ✅ Feed, qidiruv, katalog (faqat **tasdiqlangan** e'lonlar) |
| **Categories** | `GET /api/categories`, `POST` (admin) | ✅ Kategoriyalar sahifasi: ro‘yxat, qo‘shish | ✅ (api.ts orqali kategoriya tanlash) |
| **Banners** | `GET/POST/PUT/DELETE /api/banners` | ✅ Bannerlar: ro‘yxat, qo‘shish, tahrir, o‘chirish | ✅ Feed banner bloklari + **Hero slider** (type=hero) API dan |
| **Users/me** | `GET/PATCH /api/users/me` | ✅ Login + **Profil** sahifasi (ism, telefon, avatar) | ✅ Profil ma’lumoti |
| **Foydalanuvchilar (admin)** | `GET /api/users` (faqat admin) | ✅ Foydalanuvchilar sahifasi (ro‘yxat) | — |
| **Chat** | `/api/chat`, `/api/chat/:id/messages` | — | ✅ Suhbatlar, xabarlar |
| **Favorites** | Backend’da mavjud | — | (mobil ichida) |
| **Uploads** | `POST /api/uploads` | — | ✅ Rasm yuklash (e'lon qo‘shish/tahrir) |

---

## ⚠️ Qisman ulangan / Mock

| Joy | Nima | Taklif |
|-----|------|--------|
| **Admin — Mahsulotlar** | ✅ Tasdiqlash/Rad etish API orqali ishlaydi | — |
| **Admin — Dashboard** | "Bugun tashriflar", "Onlayn" — `useVisitorMock` (fake raqamlar) | Agar kerak bo‘lsa: backend’da analytics/visits API yoki jadval + admin’da ulash |
| **Admin — Analitika sahifasi** | "Analitika tez kunda" | `ListingDynamicsChart` hozir mock kunlik/oylik. Backend’da statistikalar API (sotuvlar, ko‘rishlar va h.k.) + admin’da ulash |
| **Admin — Navbar / SecurityLogTable** | Statik yoki mock log matnlari | Agar kerak bo‘lsa: backend’da audit/log API + admin’da ro‘yxat |

---

## ❌ Hali ulanmagan (Coming soon / yo‘q)

| Sahifa / funksiya | Admin | Backend | Mobil |
|-------------------|--------|---------|--------|
| **Moliya** | "Moliya tez kunda" | Moliya/tranzaksiyalar API yo‘q | — |
| **Loglar** | "Loglar tez kunda" | Audit log API yo‘q | — |
| **Sozlamalar** | "Tez kunda" | — | — |
| **Tranzaksiyalar** | "Tez kunda" | Tranzaksiyalar API yo‘q | — |
| **Hisobotlar** | "Tez kunda" | Hisobotlar API yo‘q | — |

---

## 🔧 Kichik yaxshilashlar

- **Mobil profil** — "Mening e'lonlarim": ✅ serverdan `fetchElons({ user_id }, token)` orqali olinadi (barcha statuslar).
- **Admin** — `getMockBanners()` va `getMockCategories()` hali export qilingan; Banners/Categories sahifalari API ishlatadi, kerak bo‘lmasa mock’larni olib tashlash mumkin.

---

## Xulosa

- **To‘liq zanjir:** Auth, Listings (status + tasdiqlash), Categories, Banners, Users/me, **GET /users** (admin), **Profil** (admin), Chat, Uploads; mobil: **Hero slider** bannerlar API dan, **Mening e'lonlarim** serverdan `user_id` bilan.
- **Yarim:** Dashboard tashriflar (mock), Analitika (mock), Navbar/SecurityLogTable (statik).
- **Ulanmagan:** Admin: Moliya, Loglar, Sozlamalar, Tranzaksiyalar, Hisobotlar.
