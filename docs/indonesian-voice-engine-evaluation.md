# Evaluasi Mesin Voice Studio Bahasa Indonesia

Status: evaluasi teknis awal, belum menjadi backend produksi.

## Keputusan sementara

Jangan menambah 10–12 nama suara yang sebenarnya hanya dua suara dengan pitch/speed berbeda. Saat ini API produksi ArboTTS hanya menyediakan Omar v3.1 dan Nina v3.0. Keduanya tetap dipertahankan sebagai pilihan bawaan yang sudah teruji.

Untuk memenuhi kebutuhan banyak karakter suara dan kloning, pisahkan dua hal:
1. **Katalog suara bawaan**: hanya menampilkan speaker/model yang benar-benar berbeda dan sudah menghasilkan audio yang lolos uji.
2. **Gaya penyampaian**: storytelling, edukasi, berita, affiliate, audiobook, santai, formal, dan sebagainya. Gaya ini tidak boleh diberi label sebagai suara berbeda kecuali mesin memang mengubah karakter vokalnya.

## Kandidat utama yang perlu diuji: Laras + Pocket TTS Indonesian

- Laras: https://github.com/Urdemonlord/laras-tts
- Model Indonesia: https://huggingface.co/anak10thn/pocket-tts-indonesian
- Laras dirancang CPU-first, self-hosted, Bahasa Indonesia, dan cloning dari sampel referensi.
- README Laras menyebut bobot ONNX sekitar 160 MB untuk runtime yang disiapkan, kebutuhan manual sekitar 2,5 GB RAM, dan benchmark 4 vCPU/8 GB RAM sekitar 2,1 GB peak RAM. Angka ini adalah benchmark proyek upstream, bukan hasil pengujian di perangkat Omah Aksara.
- Model Pocket TTS Indonesian student dilaporkan 438 MB, CPU 2,23x real-time pada mesin penguji model, dan menyediakan voice prompt/reference audio. Angka benchmark harus dianggap klaim upstream sampai direplikasi.
- Sampel referensi suara yang direkomendasikan Laras 10–15 detik, bersih, tanpa musik; kualitas audio referensi sangat memengaruhi kemiripan.
- README Laras melaporkan kualitas pengenalan kata masih bervariasi (WER 0,19–0,22 pada benchmark yang mereka jelaskan). Karena itu wajib tes dengar Bahasa Indonesia, bukan hanya melihat klaim model.

### Kelebihan

- Dirancang untuk normalisasi Bahasa Indonesia, termasuk angka, rupiah, persen, tanggal, dan teks panjang.
- Cloning memakai sampel suara referensi nyata.
- Tidak memerlukan GPU menurut dokumentasi proyek; bisa dievaluasi pada mesin CPU.
- Model lokal mengurangi kebutuhan mengirim rekaman pribadi ke provider eksternal.

### Risiko dan batasan

- Ini proyek upstream pihak ketiga; audit kode, dependensi, lisensi, keamanan, dan provenance bobot harus dilakukan sebelum vendoring atau distribusi.
- Performa benchmark upstream belum membuktikan performa pada PC pengguna atau server Omah Aksara.
- README upstream menyatakan Hugging Face Docker Space CPU-basic gratis ditolak dengan HTTP 402 untuk deployment Docker Space. Jadi jangan menganggap ada hosting cloud gratis yang siap pakai.
- Jalur yang paling realistis untuk Rp0 saat ini adalah self-host/local. Untuk penggunaan Android jarak jauh/cloud, butuh host yang benar-benar gratis dan stabil; jangan mengaktifkan sampai dibuktikan.
- Jika API diakses dari jaringan, token, rate limit, CORS, batas ukuran, isolasi direktori suara, dan penghapusan profil harus diuji.

## Kandidat pembanding

### Pocket TTS Indonesian langsung
Model card: https://huggingface.co/anak10thn/pocket-tts-indonesian

- Model card mencantumkan lisensi CC-BY-4.0 untuk repositori model.
- Mendukung Bahasa Indonesia dan reference-audio voice cloning.
- Dokumentasi model menyebut model student 6-layer 438 MB dan CPU 2,23x real-time pada pengujian mereka.
- Model card memperingatkan angka harus ditulis sebagai kata (mis. "lima belas", bukan "15") dan kualitas referensi 48 kHz yang bersih lebih baik.
- Implementasi Laras menambahkan normalisasi angka, pemotongan teks per kalimat, dan evaluasi kualitas; karena itu uji Laras dan model mentah secara terpisah.

### Chatterbox Multilingual
Repo: https://github.com/resemble-ai/chatterbox

- Bukan pilihan utama untuk Bahasa Indonesia. Daftar bahasa Multilingual V3 yang dipublikasikan tidak mencantumkan Bahasa Indonesia.
- Ukuran model sekitar 0,5B dan membutuhkan evaluasi resource; jangan dipasang ke Vercel serverless.
- Proyek menyatakan status arsip/retired pada 2026; tidak layak dijadikan fondasi utama tanpa alasan kuat.

## Rencana kerja yang aman

1. Pertahankan ArboTTS Omar/Nina di jalur cloud saat ini.
2. Buat prototipe Laras sebagai service lokal terpisah; jangan campur dependency Rust/ONNX/Python ke Vercel Function.
3. Uji pada CPU Windows dan Android browser; ukur RAM, waktu generate, stabilitas, dan output WAV.
4. Buat set uji Bahasa Indonesia: percakapan natural, imbuhan, kata serapan, nama, angka, tanggal, mata uang, singkatan, kalimat panjang, serta naskah kreator.
5. Uji sedikitnya 3 sampel suara yang mendapat izin. Bandingkan kemiripan karakter suara dan ketepatan pelafalan.
6. Tambahkan UI upload/recording hanya setelah endpoint cloning yang sesungguhnya tersedia dan aman.
7. Setelah jalur cloning stabil, perluas katalog preset dari suara yang benar-benar berbeda. Jangan membuat variasi regional/logat sebagai pilihan sebelum diuji penutur asli.

## Persyaratan privasi dan persetujuan

- Pengguna harus menyatakan sampel adalah suaranya sendiri atau memiliki izin eksplisit dari pemilik suara.
- Tampilkan lokasi pemrosesan dan apakah audio keluar dari perangkat.
- Pengguna dapat menghapus profil dan file referensi.
- Jangan menyediakan cloning publik tanpa autentikasi, pembatasan, dan perlindungan terhadap penyalahgunaan.
- Jangan gunakan suara orang lain untuk penipuan, impersonasi, atau penyamaran identitas.

## Kriteria selesai

- Hasil cloning benar-benar dipengaruhi sampel referensi, bukan sekadar pitch shifting atau preset.
- Bahasa Indonesia terdengar wajar pada tes native-speaker; angka dan nominal tidak salah baca.
- Profil suara dapat dibuat, dipilih, dan dihapus.
- Ada pengujian resource pada target perangkat.
- Jalur gratis diverifikasi secara nyata.
- Omar/Nina cloud yang sudah ada tidak rusak.
- Tidak ada deploy produksi sebelum seluruh tes dan audit selesai.

## Uji awal pada PC Windows Omah Aksara

Target perangkat yang perlu diuji: Intel Core i5-3470 (4 core), RAM 8 GB, GT 1030 2 GB. GPU bukan syarat menurut proyek upstream; yang menentukan adalah CPU dan RAM. Hasil pada perangkat ini belum boleh diasumsikan sama dengan benchmark 4 vCPU/8 GB milik upstream.

### Paket desktop resmi

- Halaman proyek: https://laras.meowlabs.id/
- Rilis Windows x86_64 v0.1.0: https://github.com/Urdemonlord/laras-tts/releases/download/desktop-v0.1.0/laras-desktop-windows-x86_64.zip
- Ukuran yang dicantumkan upstream: ZIP 157 MB, sekitar 207 MB setelah diekstrak.
- Paket mengklaim sudah membawa aplikasi dan model; setelah diunduh, aplikasi dapat berjalan offline.
- Catatan keamanan: executable belum ditandatangani. Jangan mematikan antivirus atau menjalankannya sebagai Administrator hanya untuk melewati SmartScreen. Periksa sumber rilis, hash/checksum jika tersedia, dan lakukan pemindaian sebelum membuka. Jika Windows memblokir dan penerbit tidak dapat diverifikasi, hentikan pengujian.

### Prosedur uji terkontrol

1. Unduh hanya dari tautan rilis resmi di atas, lalu simpan di folder uji terpisah (jangan menimpa Voice Studio atau folder proyek).
2. Ekstrak seluruh isi ZIP ke satu folder; jangan memisahkan DLL dari executable.
3. Jalankan sebagai pengguna biasa. Catat apakah SmartScreen/antivirus memberi peringatan; jangan menonaktifkan proteksi.
4. Uji teks pendek: "Halo, apa kabar? Saya sedang mencoba suara Bahasa Indonesia."
5. Uji teks kreator: "Teman-teman, hari ini ada cerita menarik. Harga awal Rp 125.000, sekarang diskon 15 persen."
6. Rekam sampel suara sendiri 10–15 detik, ruangan tenang, tanpa musik, lalu pilih sebagai referensi. Jangan memakai suara orang lain tanpa izin eksplisit.
7. Bandingkan output dengan sampel: identitas suara, pelafalan imbuhan, huruf R, gugus konsonan, angka/rupiah, jeda, dan suara akhir.
8. Uji ulang setelah internet dimatikan untuk memastikan inferensi benar-benar lokal.
9. Catat RAM puncak, CPU, waktu menghasilkan WAV, ukuran file, crash, dan apakah suara bisa diputar di Android setelah dipindahkan.
10. Hapus sampel dan profil uji setelah selesai; pastikan tidak ada unggahan jaringan saat pemrosesan.

### Kriteria lulus sebelum integrasi

- Aplikasi stabil di PC target tanpa menutup aplikasi penting atau membuat Windows kehabisan RAM.
- Output Bahasa Indonesia dapat dipahami dan tidak merusak angka, rupiah, atau kalimat panjang.
- Sampel referensi benar-benar mengubah karakter suara hasil.
- Proses kloning dan sintesis berjalan offline; tidak ada permintaan jaringan setelah paket terpasang.
- Profil suara dan rekaman bisa dihapus.
- Catatan lisensi model, atribusi CC-BY-4.0, dan status executable sudah jelas.

**Keputusan:** Laras desktop adalah jalur prototipe lokal pertama yang paling masuk akal untuk diuji pada PC target. Ini belum berarti sudah lolos uji, belum terhubung ke TUNTAS, dan belum menggantikan Omar/Nina. Integrasi baru dimulai setelah hasil pengujian nyata dicatat.
