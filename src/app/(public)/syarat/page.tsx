export const metadata = { title: "Syarat Layanan & Refund" };
export default function Syarat() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-slate-700">
      <h1 className="text-3xl font-bold text-slate-900">Syarat layanan & refund</h1>
      <p className="text-sm text-slate-500">Versi 2026-10 · Draf — nilai dan ketentuan wajib disahkan owner sebelum checkout produksi.</p>
      <h2 className="text-xl font-semibold text-slate-900">Akses paket</h2>
      <p>Masa akses dimulai saat pembayaran terverifikasi dan akses diaktifkan. Perpanjangan paket yang sama ditambahkan setelah masa akses lama berakhir. Hasil try out tetap dapat dilihat selama masa retensi meskipun paket berakhir.</p>
      <h2 className="text-xl font-semibold text-slate-900">Try out</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Waktu mengikuti jam server dan tidak dapat dijeda. Menyegarkan halaman tidak memberi waktu baru.</li>
        <li>Satu percobaan kompetitif per peserta per event. Pengulangan dilakukan sebagai latihan.</li>
        <li>Hasil berupa simulasi: “Memenuhi nilai ambang batas simulasi” bukan pernyataan lulus seleksi resmi.</li>
        <li>Koreksi kunci/soal dilakukan dengan penghitungan ulang untuk seluruh peserta terdampak dan diberitahukan.</li>
      </ul>
      <h2 className="text-xl font-semibold text-slate-900">Refund</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Refund diajukan melalui tiket bantuan; keputusan dicatat dan diproses lewat penyedia pembayaran.</li>
        <li>Pembayaran ganda untuk satu order dikembalikan.</li>
        <li>Uang dianggap kembali setelah dikonfirmasi oleh penyedia pembayaran.</li>
        <li>Refund penuh yang terkonfirmasi menghentikan akses paket berikutnya.</li>
      </ul>
    </div>
  );
}
