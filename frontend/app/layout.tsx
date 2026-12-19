import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import AppProviders from "@/components/providers/AppProviders";
import { THEME_COOKIE } from "@/lib/theme";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const editorial = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GeNIE",
    template: "%s · GeNIE",
  },
  description:
    "Your campus. Your possibilities. An unofficial student app: track Contineo attendance subject by subject, with safe bunks and the classes you need for an 85% or 75% target.",
  applicationName: "GeNIE",
  authors: [{ name: "Aditi Singh" }, { name: "Shrihan Reddy" }],
  creator: "Aditi Singh & Shrihan Reddy",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#b5c8b5" },
    { media: "(prefers-color-scheme: dark)", color: "#16261f" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * The theme cookie is not sensitive. It only holds "light" or "dark" so the
 * server can render the right theme on the first paint. No student data is
 * ever stored in it.
 */
export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const theme = cookieStore.get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${editorial.variable} ${theme === "dark" ? "dark" : ""}`}
    >
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
