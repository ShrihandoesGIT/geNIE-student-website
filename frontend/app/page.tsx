import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: { absolute: "GeNIE: Your campus. Your possibilities." },
};

export default function HomePage() {
  return <LandingPage />;
}
