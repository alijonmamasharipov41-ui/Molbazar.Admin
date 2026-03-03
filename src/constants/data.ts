/**
 * Admin panel va mobil ilova uchun umumiy kategoriya va tur ma'lumotlari.
 * 5 ta asosiy kategoriya qat'iy; turlar (sub-categories) shu yerda va bazada saqlanadi.
 */

export const MAIN_CATEGORIES = [
  { id: "chorva", name: "Chorva hayvonlari", icon: "🐄" },
  { id: "parandalar", name: "Parandalar", icon: "🐔" },
  { id: "baliqlar", name: "Baliqlar", icon: "🐟" },
  { id: "don", name: "Don mahsulotlari", icon: "🌾" },
  { id: "yemish", name: "Yemish mahsulotlari", icon: "🥬" },
] as const;

export type MainCategoryId = (typeof MAIN_CATEGORIES)[number]["id"];

/** Chorva: asosiy tur (Qo'y, Qoramol...) va uning ost turlari */
export const CHORVA_TYPES: Record<string, string[]> = {
  "Qo'y": ["Ona qo'y", "Qo'chqor", "Qo'zi"],
  "Qoramol": ["Sutli sigir", "Buqa", "Buzoq"],
  Tuya: ["Tuya", "Bo'taloq"],
  Ot: ["Biye", "Ayg'ir", "Qulun"],
  Echki: ["Echki", "Taka", "Uloq"],
};

export const CHORVA_TYPE_IDS = Object.keys(CHORVA_TYPES);

export const PARANDALAR_TYPES = [
  "Tovuq (go'sht yo'nalishi)",
  "Tovuq (tuxum yo'nalishi)",
  "Xo'roz",
  "Jo'ja",
  "G'oz",
  "O'rdak",
  "Bedana",
  "Indyuk (Kurka)",
  "Fazan",
  "Quyon",
];

export const BALIQ_TYPES = [
  "Karp (Sazan)",
  "Oq amur",
  "Tolstolob",
  "Forel",
  "Som",
  "Laqqa",
  "Sudak",
];

/** 35 ta don turi — constants/data.ts bilan bir xil */
export const DON_TYPES = [
  "Arpa",
  "Bug'doy",
  "Makkajo'xori",
  "Suli",
  "Sholi",
  "Tariq",
  "Javdar",
  "No'xat",
  "Loviya",
  "Mosh",
  "Soya",
  "Kungaboqar urug'i",
  "Zig'ir urug'i",
  "Yorma (bug'doy)",
  "Arpa yormasi",
  "Makkajo'xori yormasi",
  "Maydalangan arpa",
  "Maydalangan bug'doy",
  "Maydalangan makkajo'xori",
  "Un (yem uchun)",
  "Kepak",
  "Junjara (shrot)",
  "Sheluxa",
  "Kunjara",
  "Soya shroti",
  "Paxta shroti",
  "G'alla chiqindisi",
  "Premiks",
  "Vitamin",
  "Mineral",
  "Yem tuzi",
  "Bo'r (kalsiy)",
  "Fosfat",
  "Baliq uni",
  "Suyak uni",
];

/** Yemish turlari — constants/data.ts bilan bir xil (35 ta uchun kerak bo'lsa qo'shimcha qo'shing) */
export const YEMISH_TYPES = [
  "Beda (quruq)",
  "Pichan",
  "Somon",
  "O't (yangi)",
  "Presslangan pichan (rulon)",
  "Presslangan somon (rulon)",
  "Beda granulasi (granula)",
  "Silos",
  "Senaj (yarim quruq)",
  "Yem lavlagi",
  "Qovoq",
  "Kartoshka chiqindisi",
  "Sabzi chiqindisi",
  "Olma chiqindisi (press)",
  "Pivo chiqindisi (barda)",
  "Makkajo'xori poyasi",
  "Paxta poyasi",
  "Kungaboqar poyasi",
  "Yer yong'oq poyasi",
  "Mosh poyasi",
  "No'xat poyasi",
  "Sholi poyasi",
  "Tariq poyasi",
  "Shuvoq",
  "Qamish",
  "Yantoq",
  "Saksovul",
];

/** Kategoriya bo'yicha barcha turlar ro'yxati (bazaga yuklash uchun) */
export function getSubTypesByCategoryId(categoryId: MainCategoryId): string[] {
  switch (categoryId) {
    case "chorva":
      return [...CHORVA_TYPE_IDS, ...Object.values(CHORVA_TYPES).flat()];
    case "parandalar":
      return PARANDALAR_TYPES;
    case "baliqlar":
      return BALIQ_TYPES;
    case "don":
      return DON_TYPES;
    case "yemish":
      return YEMISH_TYPES;
    default:
      return [];
  }
}

/** Don yoki Yemish bo'lsa — Yoshi, Zoti, Jinsi ko'rsatilmasin */
export function isLivestockCategory(categoryId: string | undefined): boolean {
  return categoryId === "chorva";
}

/** Chorva bo'lsa — Yoshi, Zoti, Jinsi, Vazni ko'rinsin */
export function showLivestockFields(categoryId: string | undefined): boolean {
  return categoryId === "chorva";
}
