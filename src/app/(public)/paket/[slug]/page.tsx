import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { activePrice } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { fmtWIB, rupiah } from "@/lib/utils";
import { Alert, RichText } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { checkoutAction } from "@/app/app/actions";
import { randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p] = await db.select().from(schema.products).where(and(eq(schema.products.slug, slug), eq(schema.products.status, "PUBLISHED")));
  if (!p) notFound();
  const price = await activePrice(p.id);
  const lessons = await db.select().from(schema.lessons).where(and(eq(schema.lessons.productId, p.id), eq(schema.lessons.status, "PUBLISHED"))).orderBy(asc(schema.lessons.position));
  const sessions = await db.select().from(schema.liveSessions).where(eq(schema.liveSessions.productId, p.id)).orderBy(asc(schema.liveSessions.startsAt));
  const events = await db.select().from(schema.examEvents).where(and(eq(schema.examEvents.productId, p.id), eq(schema.examEvents.status, "PUBLISHED"))).orderBy(asc(schema.examEvents.opensAt));
  const s = await getSession();

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <p className="text-sm font-semibold text-brand-700">Track {p.track}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{p.name}</h1>
          {p.tagline && <p className="mt-2 text-lg text-slate-600">{p.tagline}</p>}
        </div>
        <div className="card"><RichText text={p.description} /></div>
        <section className="card">
          <h2 className="text-lg font-bold">Isi paket</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {p.features.split("\n").filter(Boolean).map((f) => <li key={f} className="flex gap-2"><svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="mt-[3px] shrink-0 text-brand-700"><path d="M2 7.5 5.5 11 12 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>{f}</li>)}
          </ul>
        </section>
        {lessons.length > 0 && (
          <section className="card">
            <h2 className="text-lg font-bold">Materi</h2>
            <ul className="mt-3 divide-y divide-slate-100 text-sm">
              {lessons.map((l) => (
                <li key={l.id} className="flex items-center justify-between py-2">
                  <span><span className="mr-2 text-xs font-semibold text-slate-500">{l.topic}</span>{l.title}</span>
                  {(l.isPreview || p.isFree) && <Link className="text-brand-700 hover:underline" href={`/materi-contoh/${l.id}`}>Lihat contoh</Link>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {(sessions.length > 0 || events.length > 0) && (
          <section className="card">
            <h2 className="text-lg font-bold">Jadwal</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {sessions.map((x) => <li key={x.id}>Kelas live: <b>{x.title}</b> — {fmtWIB(x.startsAt)} bersama {x.teacher}</li>)}
              {events.map((e) => (
                <li key={e.id}>
                  {e.mode === "competitive" ? "Try out" : "Latihan"}: <b>{e.title}</b> — {e.durationMinutes ? `${e.durationMinutes} menit, ` : ""}mulai paling lambat {fmtWIB(e.latestStartAt)}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="card">
          <h2 className="text-lg font-bold">Acuan ujian</h2>
          <p className="mt-2 text-sm text-slate-700">{p.examReference}</p>
          <h2 className="mt-5 text-lg font-bold">Kebijakan refund</h2>
          <p className="mt-2 text-sm text-slate-700">{p.refundPolicy}</p>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card space-y-4">
          <p className="text-3xl font-extrabold text-brand-700">{p.isFree ? "Gratis" : price ? rupiah(price.amount) : "Harga belum ditetapkan"}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-slate-500">Masa akses</dt><dd className="font-medium">{p.durationDays} hari sejak aktivasi</dd>
            <dt className="text-slate-500">Kuota try out</dt><dd className="font-medium">{p.examQuota}x</dd>
            <dt className="text-slate-500">Kelas live</dt><dd className="font-medium">{p.classCount}</dd>
          </dl>
          {p.isFree ? (
            <Link href={s ? `/app/belajar/${p.id}` : `/daftar?next=/app/belajar/${p.id}`} className="btn-primary w-full">Mulai belajar gratis</Link>
          ) : !price ? (
            <Alert tone="yellow">Paket belum dapat dibeli karena harga belum ditetapkan.</Alert>
          ) : s ? (
            <ActionForm action={checkoutAction}>
              <input type="hidden" name="productId" value={p.id} />
              <input type="hidden" name="idem" value={randomUUID()} />
              <label className="flex gap-2 text-sm">
                <input type="checkbox" name="agree" required className="mt-1" />
                <span>Saya telah membaca isi paket, masa akses, dan <Link href="/syarat" className="text-brand-700 underline">kebijakan refund</Link>.</span>
              </label>
              <SubmitButton className="btn-primary w-full">Beli sekarang</SubmitButton>
            </ActionForm>
          ) : (
            <Link href={`/daftar?next=/paket/${p.slug}`} className="btn-primary w-full">Daftar untuk membeli</Link>
          )}
          <p className="text-xs text-slate-500">Pembayaran diproses melalui gateway pembayaran. Akses aktif otomatis setelah pembayaran terverifikasi server — bukan dari bukti transfer/screenshot.</p>
        </div>
      </aside>
    </div>
  );
}
