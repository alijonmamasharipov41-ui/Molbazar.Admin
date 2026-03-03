import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Molbozor · Dashboard",
};

export default function DashboardRoutePage() {
  return <DashboardOverview />;
}
