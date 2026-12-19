import type { Metadata } from "next";
import { AcademicsComingSoon } from "@/components/academics/AcademicsComingSoon";
import { AcademicsView } from "@/components/academics/AcademicsView";
import { CALCULATORS_AVAILABLE } from "@/lib/features";

export const metadata: Metadata = {
  title: "Academic Performance",
};

export default function AcademicsPage() {
  return CALCULATORS_AVAILABLE ? <AcademicsView /> : <AcademicsComingSoon />;
}
