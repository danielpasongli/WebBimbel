import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({ title, desc, actions }: { title: string; desc?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl text-slate-900 sm:text-3xl">{title}</h1>
        {desc && <p className="mt-1 text-sm text-slate-600">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const tones = {
  gray: "bg-slate-100 text-slate-700",
  blue: "bg-brand-50 text-brand-700",
  green: "bg-emerald-50 text-emerald-700",
  yellow: "bg-amber-50 text-amber-800",
  red: "bg-red-50 text-red-700",
  purple: "bg-indigo-50 text-indigo-700",
} as const;

export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={cn("badge", tones[tone])}>{children}</span>;
}

export function Alert({ tone = "blue", title, children }: { tone?: "blue" | "green" | "yellow" | "red"; title?: string; children?: React.ReactNode }) {
  const map = {
    blue: "border-brand-200 bg-brand-50 text-brand-900",
    green: "border-emerald-200 bg-emerald-50 text-emerald-900",
    yellow: "border-amber-200 bg-amber-50 text-amber-900",
    red: "border-red-200 bg-red-50 text-red-800",
  };
  return (
    <div role={tone === "red" ? "alert" : "status"} className={cn("rounded-xl border px-4 py-3 text-sm", map[tone])}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-1" : ""}>{children}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, href }: { label: string; value: React.ReactNode; hint?: string; href?: string }) {
  const body = (
    <div className="card h-full">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
  return href ? <Link href={href} className="block rounded-2xl transition-shadow hover:shadow-md">{body}</Link> : body;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{children}</div>;
}

export function Field({ label, name, hint, children }: { label: string; name?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      {children}
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

/** Teks multi-paragraf aman (tanpa HTML) — mencegah XSS dari konten yang diinput. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n\s*\n/);
  return (
    <div className={cn("prose-lesson", className)}>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
        }
        return <p key={i} className="whitespace-pre-line">{b}</p>;
      })}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, keyof typeof tones> = {
    PUBLISHED: "green", DRAFT: "gray", ARCHIVED: "gray",
    PAID: "green", AWAITING_PAYMENT: "yellow", EXPIRED: "gray", CANCELLED: "gray",
    SUCCEEDED: "green", PENDING: "yellow", FAILED: "red",
    ACTIVE: "green", REVOKED: "red", SUSPENDED: "red",
    REQUESTED: "yellow", APPROVED: "blue", PROCESSING: "blue", REJECTED: "red",
    IN_PROGRESS: "blue", FINALIZED: "yellow", SCORED: "green", CREATED: "gray",
    VERIFIED: "green", HISTORICAL: "blue", PENDING_SOURCE_VERIFICATION: "yellow",
    open: "yellow", in_progress: "blue", resolved: "green",
    done: "green", running: "blue", failed: "red", pending: "yellow",
    processed: "green", quarantined: "red", duplicate: "gray", received: "yellow",
  };
  const label: Record<string, string> = {
    PUBLISHED: "Terbit", DRAFT: "Draft", ARCHIVED: "Arsip", PAID: "Lunas", AWAITING_PAYMENT: "Menunggu pembayaran",
    EXPIRED: "Kedaluwarsa", CANCELLED: "Dibatalkan", SUCCEEDED: "Berhasil", PENDING: "Menunggu", FAILED: "Gagal",
    ACTIVE: "Aktif", REVOKED: "Dicabut", SUSPENDED: "Ditangguhkan", REQUESTED: "Diajukan", APPROVED: "Disetujui",
    PROCESSING: "Diproses", REJECTED: "Ditolak", IN_PROGRESS: "Berlangsung", FINALIZED: "Selesai (menunggu skor)",
    SCORED: "Dinilai", CREATED: "Dibuat", VERIFIED: "Terverifikasi", HISTORICAL: "Historis",
    PENDING_SOURCE_VERIFICATION: "Menunggu verifikasi sumber", open: "Terbuka", in_progress: "Ditangani", resolved: "Selesai",
  };
  return <Badge tone={map[status] ?? "gray"}>{label[status] ?? status}</Badge>;
}
