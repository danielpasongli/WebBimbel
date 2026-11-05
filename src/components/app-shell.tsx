import Link from "next/link";
import { and, count, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABEL, can, type Permission } from "@/lib/permissions";
import { logoutAction } from "@/app/(auth)/actions";
import { Logo } from "./site-header";
import { NavLink } from "./nav-link";

export type NavItem = { href: string; label: string; perm?: Permission };

export async function AppShell({ user, nav, children, area }: { user: SessionUser; nav: NavItem[]; children: React.ReactNode; area: "app" | "admin" }) {
  const [{ unread }] = await db.select({ unread: count() }).from(schema.notifications).where(and(eq(schema.notifications.userId, user.id), isNull(schema.notifications.readAt)));
  const items = nav.filter((n) => !n.perm || can(user.role, n.perm));
  const staff = user.role !== "STUDENT";
  return (
    <div className="min-h-screen lg:flex">
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-2">Lewati ke konten</a>
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between px-4">
          <Logo />
          <Link href="/app/notifikasi" className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100" aria-label={`Notifikasi, ${unread} belum dibaca`}>
            <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
            {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-tinta px-1 text-[10px] font-bold text-white">{unread}</span>}
          </Link>
        </div>
        <nav aria-label={area === "admin" ? "Menu dashboard staf" : "Menu siswa"} className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {items.map((n) => <NavLink key={n.href} href={n.href} exact={n.href === "/app" || n.href === "/admin"}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden border-t border-slate-200 p-4 text-sm lg:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</p>
          {staff && (
            <div className="mt-3 flex gap-2">
              <Link href={area === "admin" ? "/app" : "/admin"} className="btn-secondary btn-sm">{area === "admin" ? "Tampilan siswa" : "Dashboard staf"}</Link>
            </div>
          )}
          <form action={logoutAction} className="mt-3"><button className="btn-ghost btn-sm px-0">Keluar</button></form>
        </div>
      </aside>
      <main id="konten" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {children}
        <form action={logoutAction} className="mt-10 border-t border-slate-200 pt-4 text-sm lg:hidden">
          <span className="text-slate-500">{user.name} · {ROLE_LABEL[user.role]}</span>{" "}
          {staff && <Link href={area === "admin" ? "/app" : "/admin"} className="ml-2 text-brand-700">{area === "admin" ? "Tampilan siswa" : "Dashboard staf"}</Link>}
          <button className="ml-3 text-brand-700">Keluar</button>
        </form>
      </main>
    </div>
  );
}
