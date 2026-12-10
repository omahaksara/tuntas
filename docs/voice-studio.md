# TUNTAS Voice Studio

Voice Studio tersedia di `/tuntas/tools/voiceover/`.

## Mesin dan alur saat ini

- Halaman memakai mesin browser ArboTTS Paradee-8M secara langsung. UI teks, pemilihan persona, bahasa, kecepatan, Generate, pemutar audio, dan unduh WAV berada di TUNTAS; tidak memakai iframe atau mengirim pengguna ke studio lain.
- Pengguna menulis/menempel naskah, memilih salah satu dari lima preset yang tersedia di kode demo browser (Arbo, Bimo, Dimas, Danu, Bayu), memilih bahasa Indonesia atau Inggris, mengatur kecepatan 0.5–1.5x, lalu menekan Generate.
- Mesin membagi naskah panjang menjadi potongan sekitar 280 karakter, menyintesis potongan satu per satu, memberi jeda singkat, lalu menggabungkan hasil menjadi satu WAV mono 24 kHz.
- Generate pertama memuat ONNX Runtime Web 1.20.1 dari jsDelivr dan model Paradee-8M sekitar 9 MB dari repositori resmi ARBO-TEAM. Model disimpan di IndexedDB untuk pemakaian berikutnya. Teks dan hasil audio diproses lokal di browser.
- Model dipin ke commit upstream `eaaf9f4066f1ef2892b78382d1e63a56fd9cbee9` agar perubahan upstream tidak diam-diam mengubah mesin yang digunakan TUNTAS.
- Ekspor yang dibuat adalah WAV PCM 16-bit mono 24 kHz. TUNTAS tidak mengirim naskah atau audio ke servernya sendiri.

## Batas yang diketahui

- Implementasi browser yang disalin hanya mendefinisikan lima preset speaker. Jangan mengklaim tujuh persona hanya karena README parent project menyebut tujuh persona untuk tier/model lain.
- Preset suara pada demo Paradee-8M merupakan pemrosesan karakter akustik dari engine browser; jangan menyebutnya sebagai tujuh model suara independen atau menyamakan kualitasnya dengan tier Nina/Omar 22.05 kHz yang lebih besar.
- Fitur voice cloning di studio/server ArboTTS tidak termasuk integrasi ini. Halaman TUNTAS saat ini hanya menyediakan sintesis teks.
- Model sekitar 9 MB dan runtime WebAssembly harus diunduh pada penggunaan pertama. Cache IndexedDB bergantung pada kebijakan penyimpanan browser; pengguna dapat perlu mengunduh ulang setelah cache dibersihkan.
- Kinerja, memori, dan kualitas audio berbeda menurut perangkat dan browser. Perangkat Android kelas rendah mungkin membutuhkan waktu lebih lama atau kehabisan memori pada naskah sangat panjang.
- GitHub Pages tetap menjadi host utama. Mesin berjalan di sisi klien; tidak diperlukan server Python, API TTS, atau hosting berbayar.

## Sumber dan atribusi

- Browser engine/demo: https://github.com/ARBO-TEAM/arbotts-demo
- Parent project: https://github.com/ARBO-TEAM/arboTTS
- Upstream revision yang dipin: `eaaf9f4066f1ef2892b78382d1e63a56fd9cbee9`
- Kode engine yang disertakan diberi atribusi kepada ARBO-TEAM dan salinan lisensi MIT disertakan pada `LICENSE-ARBO-MIT`.
- Bobot ONNX tidak disalin ke repository TUNTAS; file model dimuat dari sumber upstream pada saat diperlukan. ONNX Runtime Web dimuat dari jsDelivr dan mengikuti lisensinya sendiri.

## Checklist validasi sebelum rilis

1. Pastikan GitHub Actions build lulus.
2. Buka route Voice Studio pada Android Chrome melalui deployment preview.
3. Tekan Generate dan pastikan model/runtime termuat dengan indikator kemajuan.
4. Uji satu kalimat Indonesia dengan preset Arbo dan Danu.
5. Putar hasil dan unduh WAV; periksa berkas dapat dibuka.
6. Muat ulang halaman, lalu pastikan model diambil dari cache IndexedDB bila cache masih tersedia.
7. Uji teks beberapa paragraf dan pastikan hasil digabung menjadi satu WAV.
8. Uji kegagalan jaringan/cache dan pastikan UI menampilkan pesan gagal, bukan status sukses palsu.

Status validasi: GitHub Actions `build` berhasil pada commit `df896ca4dae019230c2b3a8c524177c5b0e69cf8` (run 48441499623). Ini membuktikan build statis berhasil, bukan bahwa suara sudah diuji di perangkat. Pengujian sintesis nyata pada Android Chrome, pemutaran/unduhan WAV, dan cache setelah reload masih harus diperiksa sebelum merge ke `main`.
