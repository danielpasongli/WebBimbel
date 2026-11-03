export const metadata = { title: "Tentang Pengajar" };
export default function Tentang() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold">Tentang pengajar</h1>
      <div className="card space-y-3 text-slate-700">
        <p><b>Kak Lidia</b> adalah pengajar sekaligus pengelola bimbel ini. Materi, soal, pembahasan, dan kelas live disusun dan diperiksa langsung oleh pengajar.</p>
        <p>Kami fokus pada tiga hal: materi yang ringkas dan relevan, penjelasan skor yang transparan, serta layanan yang dekat dengan peserta.</p>
        <p className="text-sm text-slate-500">Ubah teks halaman ini sesuai profil pengajar sebenarnya (file <code>src/app/(public)/tentang/page.tsx</code>).</p>
      </div>
    </div>
  );
}
