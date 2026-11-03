export const metadata = { title: "Kebijakan Privasi" };
export default function Privasi() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-slate-700">
      <h1 className="text-3xl font-bold text-slate-900">Kebijakan privasi</h1>
      <p className="text-sm text-slate-500">Versi 2026-10 · Draf — wajib ditinjau owner dan, bila perlu, profesional hukum sebelum peluncuran.</p>
      <h2 className="text-xl font-semibold text-slate-900">Data yang kami kumpulkan</h2>
      <p>Data minimum: email terverifikasi, nama tampilan, track ujian, konfirmasi usia, data transaksi, serta data pembelajaran (progres materi, jawaban dan hasil ujian). Kami tidak meminta NIK, foto KTP, biometrik, atau data kesehatan.</p>
      <h2 className="text-xl font-semibold text-slate-900">Tujuan</h2>
      <p>Menyediakan layanan belajar dan try out, memproses pembayaran, memberi notifikasi layanan, dan menangani keluhan. Komunikasi pemasaran hanya dikirim bila kamu menyetujuinya secara terpisah.</p>
      <h2 className="text-xl font-semibold text-slate-900">Retensi (usulan)</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Hasil dan jawaban teridentifikasi: 24 bulan setelah aktivitas terakhir.</li>
        <li>Log teknis: 90 hari. Audit: 24 bulan. Analitik pseudonim: 12 bulan.</li>
        <li>Data transaksi mengikuti kewajiban hukum/akuntansi.</li>
      </ul>
      <h2 className="text-xl font-semibold text-slate-900">Hak kamu</h2>
      <p>Kamu dapat meminta akses, koreksi, atau penghapusan data melalui menu <b>Akun → Permintaan data</b>. Permintaan dicatat dan ditangani sesuai kebijakan retensi.</p>
    </div>
  );
}
