/** Turi: tanlov ro'yxati, raqam yoki matn. Kelajakda API bilan bir xil struktura. */
export type AttributeType = "dropdown" | "number" | "text";

export interface CategoryAttribute {
  id: string;
  key: string; // API da ishlatiladigan kalit (masalan: breed, milk_amount)
  label: string; // Foydalanuvchiga ko'rinadigan nom (masalan: Zoti, Sut miqdori)
  type: AttributeType;
  /** Faqat type === 'dropdown' da: tanlov variantlari */
  options?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  attributes: CategoryAttribute[];
  /** Qidiruv uchun sinonimlar (masalan: ayg'ir, baytal, quyun) */
  synonyms: string[];
}

export const ATTRIBUTE_TYPE_OPTIONS: { value: AttributeType; label: string }[] = [
  { value: "dropdown", label: "Dropdown (tanlov)" },
  { value: "number", label: "Number (raqam)" },
  { value: "text", label: "Text (matn)" },
];

/** Slug ni nomdan generatsiya qilish (API/mobil ilova uchun) */
export function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0400-\u04FF-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "category";
}

/** Chorva kategoriyalari — boshlang'ich ma'lumot. Yangi kategoriya (Eshak, Bug'u va h.k.) qo'shilganda shu struktura ishlatiladi. */
export function getMockCategories(): Category[] {
  return [
    {
      id: "cat-ot",
      name: "Otlar",
      slug: "otlar",
      attributes: [
        { id: "attr-1", key: "zoti", label: "Zoti", type: "dropdown", options: ["Arab", "Ingliz", "Lokai", "Qorabayir", "Boshqa"] },
        { id: "attr-2", key: "yoshi", label: "Yoshi (yil)", type: "number" },
        { id: "attr-3", key: "jinsi", label: "Jinsi", type: "dropdown", options: ["Ayg'ir", "Baqal", "Moma"] },
      ],
      synonyms: ["ayg'ir", "baytal", "quyun", "ot", "otlar"],
    },
    {
      id: "cat-sigir",
      name: "Sigirlar",
      slug: "sigirlar",
      attributes: [
        { id: "attr-4", key: "sut_miqdori", label: "Sut miqdori (l/kun)", type: "number" },
        { id: "attr-5", key: "zoti", label: "Zoti", type: "dropdown", options: ["Simmental", "Qora-oq", "Holstein", "Boshqa"] },
        { id: "attr-6", key: "yoshi", label: "Yoshi (yil)", type: "number" },
      ],
      synonyms: ["sigir", "sigirlar", "inak", "buqa", "bizov"],
    },
    {
      id: "cat-tuya",
      name: "Tuvalar",
      slug: "tuvalar",
      attributes: [
        { id: "attr-7", key: "orkach_soni", label: "O'rkach soni", type: "dropdown", options: ["1", "2"] },
        { id: "attr-8", key: "yoshi", label: "Yoshi (yil)", type: "number" },
        { id: "attr-9", key: "tavsif", label: "Qo'shimcha tavsif", type: "text" },
      ],
      synonyms: ["tuya", "tuvalar", "tuyachaqa", "bo'g'in"],
    },
    {
      id: "cat-echki",
      name: "Echkilar",
      slug: "echkilar",
      attributes: [
        { id: "attr-10", key: "zoti", label: "Zoti", type: "dropdown", options: ["Bexor", "Zangi", "Boer", "Boshqa"] },
        { id: "attr-11", key: "yoshi", label: "Yoshi (yil)", type: "number" },
        { id: "attr-12", key: "sut_beradi", label: "Sut beradimi", type: "dropdown", options: ["Ha", "Yo'q"] },
      ],
      synonyms: ["echki", "echkilar", "taka", "sirg'a", "g'oz"],
    },
  ];
}
