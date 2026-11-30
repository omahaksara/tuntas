# TUNTAS — Master Roadmap

Dokumen ini mencatat seluruh ide produk yang dimasukkan untuk TUNTAS. Status "Rencana" berarti belum tersedia sebagai fitur aktif. TUNTAS tetap aplikasi umum yang terpisah dari Omah Aksara Invitation dan KELASKU/RuangKelas.

## Status saat ini

### Sudah tersedia
- PDF: gabung, ekstrak halaman, rotasi.
- QR generator: URL, WhatsApp, teks.
- Image Studio: crop, resize, konversi format.
- Media Studio: video ke MP3, kompres/konversi video, trim (tergantung dukungan browser/perangkat).
- Audio Studio Pro: pemutar file, playlist, EQ 10-band, preset, volume, pan, compressor, analyzer, rekam output WebM/Opus.
- Usaha: estimasi biaya bahan/kemasan, harga jual, omzet, laba, margin, BEP.\n- Kalkulator HPP: resep per produk dengan rincian bahan baku, hasil batch, tenaga kerja, kemasan, overhead, target margin, harga jual saran, backup JSON, dan pembaruan modal produk pada Katalog (lokal di browser).
- Buku Kas & Penjualan: catat dan edit penjualan, pemasukan, pengeluaran, kategori, metode pembayaran, ringkasan bulanan, pencarian, ekspor CSV, dan backup/impor JSON (lokal di browser).
- Menu & Katalog Produk: kelola produk/menu, kategori, deskripsi, harga jual, modal, laba kotor per unit, stok sederhana, status aktif, cetak katalog, ekspor CSV, dan backup/impor JSON (lokal di browser). Modal per unit dapat diperbarui dari resep HPP.
- Stok & Pembelian: catat pembelian masuk, stok keluar/terjual, penyesuaian masuk/keluar, pemasok, catatan, riwayat, stok minimum per produk, ekspor CSV, dan backup JSON. Jumlah stok tersinkron dengan katalog pada browser yang sama. Pembelian/penjualan stok dapat otomatis membuat transaksi pengeluaran/penjualan di Buku Kas (opsional, lokal pada browser yang sama).
- RAB Sederhana: rincian item, volume, satuan, harga satuan, subtotal, cadangan, pajak, cetak/simpan PDF, ekspor CSV, dan backup/impor JSON (lokal di browser).\n- Laporan Laba Usaha: ringkasan omzet, HPP yang diketahui dari penjualan stok, laba kotor terhitung, pengeluaran operasional, dan estimasi laba operasional per bulan. Penjualan manual/riwayat lama tanpa snapshot HPP ditandai belum terhitung; pembelian stok otomatis dikecualikan dari biaya operasional untuk mencegah penghitungan ganda.\n- Workspace: tugas dan catatan lokal dengan backup JSON.
- Kalender: ekspor seluruh agenda ke file iCalendar (.ics) untuk diimpor ke Google Calendar/aplikasi kalender lain; tautan tambah acara individual ke Google Calendar.
- Perkecil File: hub pemilih alat sesuai jenis file.

### Perubahan terbaru
- Laporan Laba Usaha: ringkasan omzet, HPP yang diketahui dari penjualan stok, laba kotor terhitung, pengeluaran operasional, dan estimasi laba operasional per bulan. Penjualan manual/riwayat lama tanpa snapshot HPP ditandai belum terhitung; pembelian stok otomatis dikecualikan dari biaya operasional untuk mencegah penghitungan ganda.
- Audio Studio menerima URL audio langsung (HTTP/HTTPS). URL halaman YouTube/Spotify bukan file audio langsung; pemrosesan lintas domain membutuhkan CORS. Status perlu diuji pada browser/perangkat nyata.
- Kolom angka kalkulator usaha dapat dikosongkan saat diedit dan dinormalisasi ke nol saat keluar dari kolom.

## Roadmap fitur

### A. Audio Lab & Live Sound
1. **Audio Studio — URL & sumber online**: URL file audio langsung; status CORS/format ditampilkan; dukungan embed YouTube hanya melalui player/embed resmi bila kebijakan dan API mengizinkan. Jangan mengunduh atau mengekstrak stream terlindungi.
2. **Multitrack Mixer**: beberapa track audio simultan, volume per track, mute/solo, pan, EQ per channel, master bus, sinkronisasi, ekspor hasil. Tahap pertama berbasis Web Audio API; uji memori dan performa ponsel.
3. **Karaoke Studio**: pemisahan vokal/instrumen dari file yang pengguna miliki/berhak olah, kontrol kekuatan stem, preview, ekspor instrumental/vokal. Perlu model AI berat atau layanan pemrosesan; jangan tampilkan sebagai fitur aktif sebelum mesin tersedia.
4. **Voice Cleaner**: denoise, high-pass, gate, EQ, compressor, normalisasi, preview A/B dan ekspor. Mulai dengan DSP lokal; model AI opsional jika ada provider yang sah.
5. **Voice Changer**: pitch/formant dan preset suara real-time/offline, dengan batasan kualitas dan latensi yang jelas.
6. **Live Sound Tools**:
   - EQ 10/15/31-band dan parametric EQ.
   - Spectrum/RTA dan generator test tone/sweep.
   - Kalkulator crossover, HPF/LPF, delay speaker berdasarkan jarak, polarity/phase helper.
   - Compressor/limiter calculator dan feedback-frequency helper.
   - Jelaskan bahwa kalkulator tidak menggantikan pengukuran akustik dan tuning teknisi.

### B. Creator & Affiliate Studio
1. **Video Stabilizer**: stabilisasi berbasis motion estimation, crop/zoom compensation, preview dan ekspor; uji performa mobile.
2. **Auto Subtitle**: transkripsi audio ke teks, edit timestamp, ekspor SRT/VTT.
3. **Subtitle Burn-in**: render subtitle ke video dengan pilihan font, ukuran, posisi, warna, outline, dan safe area.
4. **Social Resize**: preset 9:16, 1:1, 4:5, 16:9; fit/blur background/crop.
5. **Video Compression**: target ukuran/bitrate/resolusi, estimasi hasil, progress dan pembatalan.
6. **Creator workflow**: gabungkan tool di atas dalam alur kerja tanpa mengklaim integrasi platform affiliate yang belum tersedia.

### C. Calendar & Productivity
1. Kalender tabungan: target nominal, setoran per hari/minggu/bulan, progres, sisa target.
2. Kalender challenge: tantangan 7/14/30/100 hari dengan checklist dan streak.
3. Kalender diet: catatan target dan kebiasaan; bukan diagnosis atau saran medis.
4. Kalender olahraga: jadwal dan checklist latihan.
5. Habit tracker: kebiasaan berulang, streak, ringkasan.
6. Kalender konten: ide, status draft/rekam/edit/jadwal/publikasi, kanal dan tanggal.
7. Kalender akademik umum: agenda, tenggat, pengingat; bukan sistem administrasi kelas atau e-Rapor.
8. Kalender keuangan: jatuh tempo tagihan, pemasukan/pengeluaran, target.
9. Kalender tahunan: tampilan tahun, hari libur dapat diimpor/diisi pengguna; jangan hardcode kalender libur tanpa sumber resmi.
10. Daily Planner: tugas, prioritas, waktu, checklist, catatan.
11. Penyimpanan awal local-first dengan ekspor/impor JSON.
12. **Integrasi kalender:** ekspor .ics dan tautan Google Calendar sudah tersedia; sinkronisasi otomatis dua arah masih rencana dan memerlukan OAuth + backend aman.
13. **Ekosistem Google (rencana):** Google Tasks untuk tugas, Drive untuk backup file, Sheets untuk laporan keuangan/penjualan. Integrasi wajib memakai OAuth dengan scope minimal, persetujuan pengguna, dan backend aman; jangan simpan refresh token di frontend statis.

### D. Business & Finance
1. Kalkulator HPP/laba multi-produk dengan biaya bahan, tenaga kerja, kemasan, overhead, diskon, pajak opsional, harga jual, margin, BEP. **MVP resep HPP per produk tersedia**; diskon, pajak, dan analisis BEP per resep masih perlu ditambahkan.
2. Pembuat menu/katalog: nama produk, deskripsi, harga, kategori, foto, ekspor PDF/print.
3. Pencatatan penjualan dan kas masuk/keluar, ringkasan periode, ekspor CSV. **MVP lokal sudah dibuat**; laporan laba usaha MVP tersedia dengan HPP snapshot untuk penjualan stok baru. Edit transaksi sudah tersedia; berikutnya piutang/hutang opsional dan laporan periode lanjutan.
4. Stok dan pembelian: ledger stok, pembelian masuk, stok keluar, penyesuaian, pemasok, riwayat, dan peringatan stok minimum sudah tersedia pada MVP lokal; satuan multiproduk, multi-gudang, dan integrasi Buku Kas masih perlu dibangun.
5. RAB sederhana: **MVP tersedia** — item, volume, satuan, harga, subtotal, pajak/contingency, ekspor CSV, dan cetak/simpan PDF. Template proyek dan tanda tangan digital masih rencana.
6. Keuangan kantor/usaha kecil: kategori anggaran, transaksi, saldo, laporan; data lokal sampai sinkronisasi tersedia.

## Urutan pengerjaan

1. **Fondasi & stabilitas:** pastikan semua fitur aktif saat ini build/deploy, uji validasi input, penanganan file besar, dan aksesibilitas mobile.
2. **MVP lokal tanpa biaya layanan:** Calendar & Daily Planner, pembuat menu/katalog, pencatatan kas/penjualan, perluasan kalkulator HPP (diskon/pajak/BEP), Live Sound calculators, Voice Cleaner DSP.
3. **Media lanjutan:** multitrack mixer, stabilizer, subtitle burn-in dan kompresi yang lebih baik.
4. **Fitur model berat/tergantung provider:** karaoke source separation dan auto subtitle AI. Tentukan pilihan model/provider, biaya, privasi, batas ukuran, dan fallback sebelum rilis.

## Aturan rilis
- Jangan menampilkan kartu "Aktif" sebelum alur utama benar-benar berfungsi.
- Labeli fitur eksperimental dan batasan browser/perangkat secara jelas.
- Utamakan pemrosesan lokal dan privasi; jelaskan jika file harus dikirim ke layanan eksternal.
- Jangan menambahkan fitur administrasi siswa/e-Rapor ke TUNTAS.
- Jangan menghubungkan, mengubah, atau menggunakan backend/data Omah Aksara Invitation.
- Jalankan CI dan deploy GitHub Pages sebelum menyatakan rilis; uji langsung pada Android Chrome untuk fitur media bila memungkinkan.


## Rilis tambahan — Piutang & Utang
- MVP lokal tersedia: catatan piutang/utang, pihak terkait, keterangan, tanggal transaksi dan jatuh tempo, nilai awal, pembayaran sebagian/berulang, saldo sisa, status belum dibayar/sebagian/lunas/terlambat, filter jenis, ekspor CSV, backup/impor JSON.
- Pembayaran tidak otomatis membuat transaksi Buku Kas. Catat penerimaan/pembayaran pada Buku Kas saat uang benar-benar berpindah agar tidak terjadi pencatatan ganda.
- Penyimpanan browser lokal; belum ada pengingat otomatis, notifikasi, sinkronisasi antarperangkat, atau pencocokan mutasi bank.
