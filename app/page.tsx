const plannedTools = [
  { number: "01", title: "PDF Studio", description: "Gabung, susun ulang, ekstrak, dan putar halaman PDF.", status: "Aktif", href: "/tuntas/tools/pdf/" },
  { number: "02", title: "Scan Dokumen", description: "Pindai dokumen dengan kamera HP dan ekspor PDF A4.", status: "Aktif", href: "/tuntas/tools/scan/" },
  { number: "03", title: "Pas Foto", description: "Siapkan ukuran 2×3, 3×4, dan 4×6 cm untuk dicetak.", status: "Aktif", href: "/tuntas/tools/pas-foto/" },
  { number: "04", title: "Image Studio", description: "Ubah format, crop, ubah ukuran, dan kompres satu gambar.", status: "Aktif", href: "/tuntas/tools/foto/" },
  { number: "05", title: "Image Lab", description: "Kompres hingga 200 gambar sekaligus, atur target KB, dan unduh ZIP.", status: "Aktif", href: "/tuntas/tools/image-lab/" }
];
const laterModules = [
  { title: "Creator Studio", description: "Alat bantu produksi konten dan materi promosi." },
  { title: "Otomasi kerja", description: "Ulangi proses rutin dengan template dan pemrosesan batch." },
  { title: "AI Workspace", description: "Bantu memahami dokumen, menulis, dan menyelesaikan pekerjaan." }
];

export default function Home() {
  return <main className="min-h-screen pb-16">
    <header className="container flex h-20 items-center justify-between">
      <a href="/tuntas/" aria-label="TUNTAS beranda" className="text-2xl font-black tracking-[-0.07em]">TUNTAS<span className="text-brand">.</span></a>
      <nav className="hidden items-center gap-7 text-sm font-semibold text-muted sm:flex">
        <a href="#tools" className="hover:text-ink">Tools</a><a href="/tuntas/tools/foto/" className="hover:text-ink">Image Studio</a><a href="/tuntas/tools/image-lab/" className="hover:text-ink">Image Lab</a><a href="/tuntas/tools/pas-foto/" className="hover:text-ink">Pas Foto</a><a href="/tuntas/tools/scan/" className="hover:text-ink">Scan Dokumen</a><a href="/tuntas/tools/downloader/" className="hover:text-ink">Downloader</a><a href="/tuntas/tools/media/" className="hover:text-ink">Media Studio</a><a href="/tuntas/tools/audio/" className="hover:text-ink">Audio Studio</a><a href="/tuntas/tools/voiceover/" className="hover:text-ink">Voice Studio</a><a href="/tuntas/tools/kalender/" className="hover:text-ink">Kalender</a><a href="/tuntas/tools/katalog/" className="hover:text-ink">Katalog</a><a href="/tuntas/tools/stok/" className="hover:text-ink">Stok</a><a href="/tuntas/tools/workspace/" className="hover:text-ink">Ruang Kerja</a><a href="#rencana" className="hover:text-ink">Rencana</a><a href="#tentang" className="hover:text-ink">Tentang</a>
      </nav>
      <a href="/tuntas/tools/qr/" className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand">Buat QR gratis</a>
    </header>

    <section className="container grid gap-10 pb-16 pt-12 md:grid-cols-[1.1fr_.9fr] md:items-center md:pb-24 md:pt-20">
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand"><span className="h-2 w-2 rounded-full bg-brand" /> WORKSPACE DIGITAL INDONESIA</div>
        <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-[-0.065em] sm:text-6xl md:text-7xl">Kerjaan digital,<span className="block text-brand">beres.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">Dokumen, alat praktis, dan alur kerja dalam satu tempat. Kurangi pekerjaan berulang, fokus ke hal yang lebih penting.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/tuntas/tools/qr/" className="rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-[#12573f]">Buat QR Gratis <span aria-hidden="true">→</span></a>
          <a href="#tools" className="rounded-full border border-ink/15 bg-white/70 px-6 py-3.5 text-sm font-bold hover:bg-white">Jelajahi semua tools →</a>
        </div>
        <p className="mt-5 text-xs text-muted">Dibangun untuk kebutuhan kerja sehari-hari di Indonesia.</p>
      </div>
      <div className="surface relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-between border-b border-ink/10 pb-4"><div><p className="text-sm font-extrabold">Ruang kerja kamu</p><p className="mt-1 text-xs text-muted">Satu tempat untuk mulai beres-beres.</p></div><span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">TUNTAS</span></div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[["PDF","Dokumen"],["QR","Generator"],["IMG","Foto"],["♪","Audio"]].map(([symbol,label]) => <div key={label} className="rounded-2xl border border-ink/10 bg-white/90 p-4"><div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-sm font-black text-brand">{symbol}</div><p className="text-sm font-extrabold">{label}</p><p className="mt-1 text-[11px] text-muted">Alat siap digunakan</p></div>)}
          </div>
          <div className="mt-3 rounded-2xl bg-ink p-4 text-white"><p className="text-xs font-semibold text-white/60">PRINSIP TUNTAS</p><p className="mt-1 text-lg font-bold tracking-tight">Lebih sedikit klik. Lebih banyak selesai.</p></div>
        </div>
      </div>
    </section>

    <section id="qr-berbagi" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">QR & Berbagi · Sudah tersedia</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Buat QR tanpa aplikasi tambahan.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Buat QR dari tautan, nomor WhatsApp dengan pesan otomatis, atau teks. Hasil bisa langsung diunduh sebagai PNG.</p>
        </div>
        <a href="/tuntas/tools/qr/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka QR Generator →</a>
      </div>
    </section>

    <section id="tools" className="container scroll-mt-8 py-12">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Mulai dari yang paling dibutuhkan</p><h2 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">Document Studio</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Alat dokumen dan file yang sudah bisa langsung digunakan, tanpa perlu memasang aplikasi tambahan.</p></div><span className="rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">Fokus MVP</span></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {plannedTools.map(tool => <article key={tool.number} className="surface rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-brand/30"><div className="flex items-start justify-between gap-4"><span className="text-xs font-black text-brand/60">{tool.number}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${tool.status === "Aktif" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"}`}>{tool.status}</span></div><h3 className="mt-5 text-lg font-extrabold">{tool.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{tool.description}</p>{"href" in tool && <a href={tool.href} className="mt-4 inline-flex text-xs font-extrabold text-brand hover:underline">Gunakan tool <span className="ml-1">→</span></a>}</article>)}
      </div>
      <p className="mt-4 text-xs text-muted">Semua alat pada daftar ini sudah aktif. Pemrosesan dilakukan langsung di browser; ukuran file dan kemampuan perangkat tetap memengaruhi kecepatan.</p>
    </section>



    <section id="pas-foto" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Foto & Dokumen · Fitur baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Buat pas foto 2×3, 3×4, dan 4×6 cm.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Atur posisi crop, buat beberapa salinan pada lembar A4, lalu cetak atau simpan sebagai PDF. Diproses langsung di browser.</p>
        </div>
        <a href="/tuntas/tools/pas-foto/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buat Pas Foto →</a>
      </div>
    </section>

    <section id="scan-dokumen" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Dokumen · Kamera HP</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Ubah foto dokumen menjadi PDF.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Ambil foto atau unggah gambar, susun halaman, atur kontras, lalu ekspor PDF A4 langsung di perangkat.</p>
        </div>
        <a href="/tuntas/tools/scan/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white">Scan Dokumen →</a>
      </div>
    </section>

    <section id="perkecil-file" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">File Tools · All in One</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Satu pintu untuk mengenali dan mengecilkan file.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Pilih gambar, PDF, audio, atau video. TUNTAS mengenali format dan mengarahkan ke alat yang sesuai. Dukungan tiap format ditampilkan dengan jelas.</p>
        </div>
        <a href="/tuntas/tools/kompres/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Perkecil File →</a>
      </div>
    </section>


    <section id="media-studio" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Media Studio · Audio & Video</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Video ke MP3, kompres, dan konversi format.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Olah file audio/video langsung di browser. File tidak diunggah ke server TUNTAS.</p>
        </div>
        <a href="/tuntas/tools/media/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Media Studio →</a>
      </div>
    </section>

    <section id="media-downloader" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Creator Tools · Fitur baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Media Downloader: tautan ke MP3, MP4, dan foto.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Siapkan unduhan dari platform yang didukung melalui mesin Cobalt milik sendiri. Perlu konfigurasi backend sebelum unduhan tautan aktif.</p>
        </div>
        <a href="/tuntas/tools/downloader/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white">Buka Media Downloader →</a>
      </div>
    </section>

    <section id="audio-studio" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Audio Studio Pro · Player & Mixer</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Dengarkan, atur equalizer, dan mixing audio.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Pemutar audio dengan EQ 10-band, preset, master volume, stereo balance, compressor, spectrum analyzer, dan rekam output mixer. Diproses lokal di browser.</p>
        </div>
        <a href="/tuntas/tools/audio/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Audio Studio Pro →</a>
      </div>
    </section>



    <section id="voice-studio" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Creator Studio · Text to Speech</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Ubah naskah menjadi voice-over.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Siapkan naskah lisan dengan Voice Coach, lalu uji suara melalui ArboTTS browser atau Google AI Studio jika kuota gratis tersedia. Tidak ada fallback berbayar.</p>
        </div>
        <a href="/tuntas/tools/voiceover/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Voice Studio →</a>
      </div>
    </section>

    <section id="kalender" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Calendar & Productivity</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Agenda, tabungan, dan habit tracker.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Kelola agenda harian, target tabungan, challenge, olahraga, diet, konten, akademik, dan keuangan. Tersimpan lokal di browser.</p>
        </div>
        <a href="/tuntas/tools/kalender/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Kalender & Planner →</a>
      </div>
    </section>

    <section id="workspace" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Workspace · Fitur baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Tugas dan catatan dalam satu ruang kerja.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Catat pekerjaan, atur kategori dan tenggat, tandai yang selesai, serta ekspor cadangan data. Tersimpan lokal di browser.</p>
        </div>
        <a href="/tuntas/tools/workspace/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Ruang Kerja →</a>
      </div>
    </section>

    <section id="usaha" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Usaha & Keuangan · Sudah tersedia</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Jangan menebak harga jual dan keuntungan.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Hitung modal per produk, omzet, estimasi laba, margin, dan titik impas untuk satu periode jualan.</p>
        </div>
        <a href="/tuntas/tools/usaha/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Kalkulator Usaha →</a>
      </div>
    </section>

    <section id="kalkulator-harian" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Kalkulator sehari-hari · Fitur baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Hitung diskon, cicilan, dan harga paling hemat.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Bandingkan harga per satuan, hitung potongan belanja, dan simulasikan cicilan bunga flat.</p>
        </div>
        <a href="/tuntas/tools/kalkulator/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white">Buka Kalkulator →</a>
      </div>
    </section>

    <section id="invoice" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Dokumen baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Buat invoice, nota, dan kwitansi.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Isi rincian transaksi, hitung total dan sisa pembayaran, lalu cetak atau simpan PDF. Data disimpan lokal.</p>
        </div>
        <a href="/tuntas/tools/invoice/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white">Buat Dokumen →</a>
      </div>
    </section>

    <section id="buku-kas" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Modul baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Buku kas, penjualan, dan arus uang.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Catat penjualan, pemasukan, pengeluaran, metode pembayaran, ringkasan bulanan, dan ekspor CSV. Data tersimpan lokal.</p>
        </div>
        <a href="/tuntas/tools/keuangan/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Buku Kas →</a>
      </div>
    </section>

    <section id="katalog" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Katalog baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Menu dan katalog produk dalam satu tempat.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Kelola produk, kategori, harga, modal, stok sederhana, deskripsi, cetak katalog, dan ekspor CSV.</p>
        </div>
        <a href="/tuntas/tools/katalog/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Katalog →</a>
      </div>
    </section>

    <section id="stok" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Persediaan</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Stok, pembelian, dan pergerakan barang.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Catat barang masuk/keluar, koreksi stok, pemasok, riwayat, dan ambang stok minimum. Terhubung dengan jumlah stok pada katalog di browser yang sama.</p>
        </div>
        <a href="/tuntas/tools/stok/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Kelola Stok →</a>
      </div>
    </section>

    <section id="hpp" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · HPP baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Hitung modal produksi sampai per unit.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Rinci bahan baku, hasil batch, tenaga kerja, kemasan, dan overhead. Simpan resep lalu perbarui modal produk pada Katalog secara otomatis di browser yang sama.</p>
        </div>
        <a href="/tuntas/tools/hpp/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Kalkulator HPP →</a>
      </div>
    </section>

    <section id="laporan-usaha" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Laporan baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Pantau omzet, HPP, dan estimasi laba.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Gabungkan penjualan, HPP yang tercatat dari Stok, dan pengeluaran operasional dari Buku Kas. Transaksi yang belum memiliki HPP ditandai, bukan ditebak.</p>
        </div>
        <a href="/tuntas/tools/laporan/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Laporan Usaha →</a>
      </div>
    </section>

    <section id="rab" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · RAB baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Susun anggaran dengan rincian yang jelas.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Hitung volume, satuan, harga satuan, subtotal, cadangan, dan pajak. Cetak atau simpan PDF, ekspor CSV, dan backup JSON.</p>
        </div>
        <a href="/tuntas/tools/rab/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Pembuat RAB →</a>
      </div>
    </section>

    <section id="tagihan" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Business & Finance · Piutang & Utang</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Pantau tagihan sampai benar-benar lunas.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Catat piutang dan utang, cicilan pembayaran, sisa tagihan, dan jatuh tempo. Ekspor CSV atau backup data.</p>
        </div>
        <a href="/tuntas/tools/tagihan/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Piutang & Utang →</a>
      </div>
    </section>

    <section id="backup" className="container scroll-mt-8 py-12">
      <div className="surface flex flex-col gap-5 rounded-3xl border border-brand/20 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Data Protection · Modul baru</p>
          <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">Satu file untuk mencadangkan data TUNTAS.</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Backup dan pulihkan data Buku Kas, Katalog, Stok, Piutang & Utang, RAB, Ruang Kerja, serta Kalender dalam satu arsip JSON lokal.</p>
        </div>
        <a href="/tuntas/tools/backup/" className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#12573f]">Buka Pusat Backup →</a>
      </div>
    </section>

    <section id="rencana" className="container scroll-mt-8 py-12">
      <p className="eyebrow">Dibangun bertahap</p><h2 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">Bukan sekadar kumpulan tools.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Modul-modul TUNTAS dirancang agar nantinya bisa saling terhubung dalam satu alur kerja.</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">{laterModules.map((module,index) => <article key={module.title} className="rounded-2xl border border-ink/10 bg-white/55 p-5"><p className="text-xs font-black text-brand">0{index+1} / RENCANA</p><h3 className="mt-3 text-lg font-extrabold">{module.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{module.description}</p></article>)}</div>
    </section>

    <section id="tentang" className="container scroll-mt-8 pt-12"><div className="rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 sm:py-14"><p className="text-xs font-extrabold tracking-[.16em] text-[#9ed5b7]">TUNTAS / OUR PROMISE</p><h2 className="mt-4 max-w-2xl text-3xl font-black tracking-[-0.05em] sm:text-5xl">Teknologi seharusnya mengurangi kerja manual, bukan menambah kerumitan.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-white/65">TUNTAS dimulai dari kebutuhan nyata: dokumen, produktivitas pribadi, usaha, dan pekerjaan kreatif. Setiap fitur harus benar-benar membantu menyelesaikan tugas.</p></div></section>
    <footer className="container flex flex-col gap-2 pt-12 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} TUNTAS. Dibuat untuk bikin kerja lebih ringan.</span><span>Independent project · Terpisah dari aplikasi undangan Omah Aksara.</span></footer>
  </main>;
}
