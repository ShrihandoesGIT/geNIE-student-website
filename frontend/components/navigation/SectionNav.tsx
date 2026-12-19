"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/components/providers/SessionProvider";

/** Switches between the sections. Attendance needs a signed-in session. */
export function SectionNav() {
  const pathname = usePathname();
  const { session } = useSession();
  const items = [
    { href: session ? "/dashboard" : "/login", label: "Attendance", active: pathname === "/dashboard" },
    { href: "/academics", label: "Academic Performance", short: "Academics", active: pathname === "/academics" },
    { href: "/campus-connect", label: "Campus Connect", active: pathname === "/campus-connect" },
  ];

  return (
    <nav aria-label="Sections" className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 py-1 sm:px-6 lg:px-8">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 sm:px-3.5 text-[13px] font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-accent/25 ${
            item.active
              ? "bg-[#b74732] text-[#faf7ef]"
              : "text-ink-soft hover:bg-surface-2 hover:text-ink"
          }`}
        >
          {item.short ? (
            <>
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </>
          ) : (
            item.label
          )}
        </Link>
      ))}
    </nav>
  );
}
