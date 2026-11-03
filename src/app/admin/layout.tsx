import { requirePermission, staffMfaRequired } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/app-shell";
import { Alert } from "@/components/ui";
import Link from "next/link";

export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/paket", label: "Paket & harga", perm: "products.manage" },
  { href: "/admin/materi", label: "Materi", perm: "content.manage" },
  { href: "/admin/kelas", label: "Jadwal kelas", perm: "content.manage" },
  { href: "/admin/soal", label: "Bank soal", perm: "questions.manage" },
  { href: "/admin/profil", label: "Profil ujian", perm: "profiles.manage" },
  { href: "/admin/form", label: "Form ujian", perm: "events.manage" },
  { href: "/admin/event", label: "Event try out", perm: "events.manage" },
  { href: "/admin/peserta", label: "Peserta", perm: "students.view" },
  { href: "/admin/hasil", label: "Hasil", perm: "results.view" },
  { href: "/admin/penjualan", label: "Penjualan & refund", perm: "sales.view" },
  { href: "/admin/tiket", label: "Tiket", perm: "tickets.manage" },
  { href: "/admin/pengguna", label: "Akun & role", perm: "users.roles" },
  { href: "/admin/sistem", label: "Sistem & audit", perm: "jobs.manage" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requirePermission("admin.access");
  return (
    <AppShell user={user} nav={NAV} area="admin">
      {!user.mfaEnabled && !staffMfaRequired() && (
        <div className="mb-6"><Alert tone="yellow">MFA staf belum aktif. PRD mewajibkan MFA untuk akun staf sebelum produksi — <Link href="/mfa/setup" className="font-semibold underline">aktifkan sekarang</Link>.</Alert></div>
      )}
      {children}
    </AppShell>
  );
}
