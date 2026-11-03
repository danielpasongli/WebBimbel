import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/app", label: "Beranda" },
  { href: "/app/paket", label: "Paket saya" },
  { href: "/app/kelas", label: "Kelas" },
  { href: "/app/tryout", label: "Try out & latihan" },
  { href: "/app/hasil", label: "Hasil & riwayat" },
  { href: "/app/pesanan", label: "Pesanan" },
  { href: "/app/bantuan", label: "Bantuan" },
  { href: "/app/akun", label: "Akun" },
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  return <AppShell user={user} nav={NAV} area="app">{children}</AppShell>;
}
