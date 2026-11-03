import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { ExamError } from "./exam";
import { PaymentError } from "./payments";

/** Respons error yang bisa ditindaklanjuti UI + correlation ID untuk log (PRD §13). */
export function apiError(e: unknown) {
  const cid = randomUUID().slice(0, 8);
  if (e instanceof ExamError || e instanceof PaymentError) {
    return NextResponse.json({ error: e.code, message: e.message, ...("extra" in e ? (e as ExamError).extra : {}), cid }, { status: e.status, headers: { "Cache-Control": "no-store" } });
  }
  console.error(`[api][${cid}]`, e);
  return NextResponse.json({ error: "internal", message: "Terjadi gangguan sementara. Coba lagi.", cid }, { status: 500, headers: { "Cache-Control": "no-store" } });
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const unauthorized = () => json({ error: "unauthorized", message: "Sesi berakhir. Silakan masuk kembali." }, 401);
export const badOrigin = () => json({ error: "bad_origin", message: "Permintaan ditolak." }, 403);
