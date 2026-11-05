"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

function useActive(href: string, exact?: boolean) {
  const path = usePathname();
  return exact ? path === href : path === href || path.startsWith(href + "/");
}

/** Tautan header publik: halaman aktif diberi latar biru muda. */
export function TopLink({ href, children, exact }: { href: string; children: React.ReactNode; exact?: boolean }) {
  const active = useActive(href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("whitespace-nowrap rounded-lg px-3 py-2 transition-colors", active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}
    >
      {children}
    </Link>
  );
}

export function NavLink({ href, children, exact }: { href: string; children: React.ReactNode; exact?: boolean }) {
  const active = useActive(href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors", active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}
    >
      {children}
    </Link>
  );
}
