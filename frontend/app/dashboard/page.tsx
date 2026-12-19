import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Attendance",
};

export default function DashboardPage() {
  return <DashboardView />;
}
