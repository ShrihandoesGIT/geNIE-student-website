import type { Metadata } from "next";
import { AcademicsView } from "@/components/academics/AcademicsView";

export const metadata: Metadata = {
  title: "Academic Performance",
};

export default function AcademicsPage() {
  return <AcademicsView />;
}
