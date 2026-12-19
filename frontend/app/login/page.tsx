import type { Metadata } from "next";
import { BrandPanel } from "@/components/login/BrandPanel";
import { LoginForm } from "@/components/login/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="relative min-h-dvh bg-bg">
      <div className="mx-auto grid min-h-dvh w-full max-w-[1440px] gap-4 p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1.04fr_1fr] lg:gap-8 lg:p-8">
        <BrandPanel />
        <section className="flex items-start justify-center py-4 sm:py-6 lg:items-center lg:py-8">
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
