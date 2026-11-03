import type { Role } from "@/db/schema";

/** Matriks izin PRD §5. Menu dan API memakai sumber yang sama agar konsisten. */
export const PERMISSIONS = {
  "admin.access": ["SUPERADMIN", "OWNER"],
  "products.manage": ["SUPERADMIN", "OWNER"],
  "content.manage": ["SUPERADMIN", "OWNER"],
  "questions.manage": ["SUPERADMIN", "OWNER"],
  "profiles.manage": ["SUPERADMIN", "OWNER"],
  "events.manage": ["SUPERADMIN", "OWNER"],
  "students.view": ["SUPERADMIN", "OWNER"],
  "students.enrollment": ["SUPERADMIN", "OWNER"],
  "results.view": ["SUPERADMIN", "OWNER"],
  "results.regrade": ["SUPERADMIN", "OWNER"],
  "sales.view": ["SUPERADMIN", "OWNER"],
  "refund.request": ["SUPERADMIN", "OWNER"],
  "refund.approve": ["SUPERADMIN"],
  "entitlement.manual": ["SUPERADMIN"],
  "tickets.manage": ["SUPERADMIN", "OWNER"],
  "users.roles": ["SUPERADMIN"],
  "jobs.manage": ["SUPERADMIN"],
  "audit.view": ["SUPERADMIN"],
  "config.manage": ["SUPERADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | null | undefined, perm: Permission): boolean {
  if (!role) return false;
  return (PERMISSIONS[perm] as readonly Role[]).includes(role);
}

export const ROLE_LABEL: Record<Role, string> = {
  SUPERADMIN: "Super Admin",
  OWNER: "Owner/Pengajar",
  STUDENT: "Siswa",
};

export const isStaff = (role: Role) => role === "SUPERADMIN" || role === "OWNER";
