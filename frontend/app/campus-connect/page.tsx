import type { Metadata } from "next";
import { CampusConnectView } from "@/components/campus/CampusConnectView";

export const metadata: Metadata = {
  title: "Campus Connect",
};

export default function CampusConnectPage() {
  return <CampusConnectView />;
}
