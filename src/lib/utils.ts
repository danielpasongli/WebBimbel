import { createHash, randomBytes } from "node:crypto";

export { cn } from "./cn";

export function rupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

const WIB = "Asia/Jakarta";

/** Tampilkan tanggal eksplisit + jam WIB (PRD §8.2). */
export function fmtWIB(d: Date | string | null | undefined, opts: { time?: boolean } = { time: true }) {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  const day = new Intl.DateTimeFormat("id-ID", { timeZone: WIB, weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(date);
  if (opts.time === false) return day;
  const time = new Intl.DateTimeFormat("id-ID", { timeZone: WIB, hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${day}, ${time} WIB`;
}

/** Konversi nilai input datetime-local (diasumsikan WIB) ke Date UTC. */
export function parseWIBInput(value: string): Date {
  // value: "2026-11-01T09:00"
  return new Date(`${value}:00+07:00`);
}

/** Konversi Date ke nilai input datetime-local dalam WIB. */
export function toWIBInput(d: Date | null | undefined): string {
  if (!d) return "";
  const shifted = new Date(d.getTime() + 7 * 3600 * 1000);
  return shifted.toISOString().slice(0, 16);
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(input: string) {
  return createHash("sha256").update(input).digest("hex");
}

export function sha512(input: string) {
  return createHash("sha512").update(input).digest("hex");
}

export function orderCode() {
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  return `BMB-${ymd}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomBytes(4).readUInt32BE(0) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 60);
}

export const APP_URL = () => process.env.APP_URL ?? "http://localhost:3000";

export const BRAND = { name: "Bimbel SKD Nusantara", short: "SKD Nusantara" };
