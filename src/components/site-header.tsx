import Link from "next/link";
import { getSession } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { BRAND } from "@/lib/utils";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full border-2 border-brand-600"><span className="h-3.5 w-3.5 rounded-full bg-slate-900" /></span>
      <span>{BRAND.short}</span>
    </Link>
  );
}

export async function SiteHeader() {
  const s = await getSession();
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/paket" className="hover:text-brand-700">Paket</Link>
          <Link href="/tentang" className="hover:text-brand-700">Tentang Pengajar</Link>
          <Link href="/kontak" className="hover:text-brand-700">Kontak</Link>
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
      <nav aria-label="Navigasi utama (seluler)" className="flex gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 text-sm md:hidden">
        <Link href="/paket">Paket</Link>
        <Link href="/tentang">Tentang</Link>
        <Link href="/kontak">Kontak</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-slate-600 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3">Bimbel SKD CPNS & sekolah kedinasan. Skor simulasi bukan jaminan kelulusan seleksi resmi.</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Informasi</p>
          <p><Link href="/paket" className="hover:underline">Paket belajar</Link></p>
          <p><Link href="/tentang" className="hover:underline">Tentang pengajar</Link></p>
          <p><Link href="/kontak" className="hover:underline">Kontak & bantuan</Link></p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Kebijakan</p>
          <p><Link href="/privasi" className="hover:underline">Kebijakan privasi</Link></p>
          <p><Link href="/syarat" className="hover:underline">Syarat layanan & refund</Link></p>
        </div>
      </div>
      <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} {BRAND.name}</p>
    </footer>
  );
}
