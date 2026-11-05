import Link from "next/link";
import { getSession } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { BRAND } from "@/lib/utils";
import { TopLink } from "./nav-link";

/** Logo sementara: ikon buku terbuka + nama (nama dan logo final belum ada). */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-slate-900 no-underline">
      <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5Z" /><path d="M12 6v13.5" /></svg>
      </span>
      <span className="text-lg font-extrabold tracking-[-0.02em]">{BRAND.short}</span>
    </Link>
  );
}

export async function SiteHeader() {
  const s = await getSession();
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 text-sm font-semibold md:flex">
          <TopLink href="/" exact>Beranda</TopLink>
          <TopLink href="/paket">Paket</TopLink>
          <TopLink href="/tentang">Tentang Pengajar</TopLink>
          <TopLink href="/kontak">Kontak</TopLink>
        </nav>
        <div className="flex items-center gap-2">
          {s ? (
            <Link href={isStaff(s.user.role) ? "/admin" : "/app"} className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link href="/masuk" className="btn-ghost">Masuk</Link>
              <Link href="/daftar" className="btn-primary">Daftar</Link>
            </>
          )}
        </div>
      </div>
      <nav aria-label="Navigasi utama (seluler)" className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 text-sm font-semibold md:hidden">
        <TopLink href="/" exact>Beranda</TopLink>
        <TopLink href="/paket">Paket</TopLink>
        <TopLink href="/tentang">Tentang</TopLink>
        <TopLink href="/kontak">Kontak</TopLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-slate-700 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-[36ch]">Bimbel SKD CPNS & sekolah kedinasan. Skor simulasi bukan jaminan kelulusan seleksi resmi.</p>
        </div>
        <div className="space-y-2">
          <p className="font-bold text-slate-900">Informasi</p>
          <p><Link href="/paket" className="hover:underline">Paket belajar</Link></p>
          <p><Link href="/tentang" className="hover:underline">Tentang pengajar</Link></p>
          <p><Link href="/kontak" className="hover:underline">Kontak & bantuan</Link></p>
        </div>
        <div className="space-y-2">
          <p className="font-bold text-slate-900">Kebijakan</p>
          <p><Link href="/privasi" className="hover:underline">Kebijakan privasi</Link></p>
          <p><Link href="/syarat" className="hover:underline">Syarat layanan & refund</Link></p>
        </div>
      </div>
      <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} {BRAND.name}</p>
    </footer>
  );
}
