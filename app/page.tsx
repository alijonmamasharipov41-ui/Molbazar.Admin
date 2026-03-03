import { redirect } from "next/navigation";

export default function HomePage() {
  // Root: dashboard (sidebar) / route group ichida, shuning uchun /dashboard ga yo'naltiramiz
  redirect("/dashboard");
}

