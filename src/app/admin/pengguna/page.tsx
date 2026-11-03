import { desc, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/permissions";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Alert } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { setRoleAction, setUserStatusAction } from "../actions";
import { ilike, or } from "drizzle-orm";

export default async function Pengguna({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("users.roles");
  const { q } = await searchParams;
  const rows = await db.select().from(schema.users).where(q ? or(ilike(schema.users.email, `%${q}%`), ilike(schema.users.name, `%${q}%`)) : ne(schema.users.role, "STUDENT")).orderBy(desc(schema.users.createdAt)).limit(100);
  return (
    <>
      <PageHeader title="Akun & role" desc="Pemberian role hanya oleh Super Admin melalui server, dengan alasan dan audit. Super Admin aktif terakhir tidak bisa dinonaktifkan." />
      <Alert tone="blue">Secara default menampilkan staf. Cari email untuk menemukan akun siswa.</Alert>
      <form className="my-4 flex gap-2"><input name="q" defaultValue={q ?? ""} className="input w-72" placeholder="Cari email/nama…" aria-label="Cari" /><button className="btn-secondary">Cari</button></form>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Akun</th><th>Role</th><th>MFA</th><th>Status</th><th>Ubah role</th><th>Status akun</th></tr></thead>
          <tbody>{rows.map((u) => (
            <tr key={u.id}>
              <td className="font-medium">{u.name}<div className="text-xs text-slate-500">{u.email} · {fmtWIB(u.createdAt, { time: false })}</div></td>
              <td>{ROLE_LABEL[u.role]}</td><td>{u.mfaEnabled ? "aktif" : "-"}</td><td><StatusBadge status={u.status} /></td>
              <td className="min-w-64">
                <ActionForm action={setRoleAction} className="space-y-2">
                  <input type="hidden" name="userId" value={u.id} />
                  <select className="input" name="role" defaultValue={u.role} aria-label="Role"><option value="STUDENT">Siswa</option><option value="OWNER">Owner/Pengajar</option><option value="SUPERADMIN">Super Admin</option></select>
                  <input className="input" name="reason" placeholder="Alasan" aria-label="Alasan" required />
                  <SubmitButton className="btn-secondary btn-sm" confirm="Ubah role akun ini? Sesi akun akan dikeluarkan.">Simpan role</SubmitButton>
                </ActionForm>
              </td>
              <td>
                <ActionForm action={setUserStatusAction}>
                  <input type="hidden" name="userId" value={u.id} />
                  <input type="hidden" name="status" value={u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} />
                  <SubmitButton className="btn-ghost btn-sm">{u.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}</SubmitButton>
                </ActionForm>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
