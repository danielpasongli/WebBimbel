export const metadata = { title: "Kontak" };
export default function Kontak() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold">Kontak & bantuan</h1>
      <div className="card space-y-2 text-slate-700">
        <p>Email: <a className="text-brand-700 underline" href="mailto:halo@bimbel.local">halo@bimbel.local</a></p>
        <p>Jam layanan: Senin–Sabtu, 08.00–20.00 WIB</p>
        <p>Peserta yang sudah memiliki akun dapat mengirim tiket bantuan dari menu <b>Bantuan</b> di dashboard, termasuk keluhan soal, pembayaran, dan kendala teknis.</p>
      </div>
    </div>
  );
}
