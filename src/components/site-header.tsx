"use client";

import Link from "next/link";
import { Inbox, Mail, Send } from "lucide-react";
import { SystemStatus } from "@/components/system-status";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/cn";
import { APP_VERSION } from "@/lib/version";

const NAV = [
  { href: "#compose", label: "Розсилка", icon: Send },
  { href: "#journal", label: "Журнал", icon: Inbox },
];

/** Sticky translucent top bar: brand, section navigation, live health pill, theme toggle. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:shadow-ring" aria-label="Mailer — на головну">
          <span className="flex size-10 items-center justify-center rounded-[0.875rem] bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12),inset_0_1px_0_rgba(255,255,255,0.25)]">
            <Mail className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-semibold tracking-tight text-ink">Mailer</span>
            <span className="block text-xs text-ink-3">модуль розсилки · імітація</span>
          </span>
        </Link>

        <nav aria-label="Розділи" className="hidden sm:flex">
          <ul className="flex items-center gap-1 rounded-full border border-line bg-surface-2/70 p-1">
            {NAV.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-2 transition duration-200 ease-out-quart",
                    "hover:bg-surface hover:text-ink hover:shadow-soft focus-visible:outline-none focus-visible:shadow-ring",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <SystemStatus />
          <ThemeToggle />
          <span className="hidden rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-3 md:inline-block">v{APP_VERSION}</span>
        </div>
      </div>
    </header>
  );
}
