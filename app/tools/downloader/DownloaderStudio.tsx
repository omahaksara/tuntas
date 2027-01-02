"use client";

import { useState } from "react";

type DownloadItem = { url: string; filename: string; type?: string };
type CobaltResponse = {
  status?: string;
  url?: string;
  filename?: string;
  picker?: Array<{ url: string; type?: string; thumb?: string }>;
  error?: { code?: string; context?: { service?: string } };
};

export default function DownloaderStudio() {
  const [source, setSource] = useState("");
  const [apiUrl, setApiUrl] = useState("https://tuntas-cobalt-api.onrender.com");
  const [format, setFormat] = useState<"mp4" | "mp3" | "photo">("mp4");
  const [quality, setQuality] = useState("720");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [jpgStatus, setJpgStatus] = useState("");

  async function convertToJpg(file: File) {
    setJpgStatus("Mengonversi gambar…");
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak mendukung konversi gambar.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(value => value ? resolve(value) : reject(new Error("Gagal membuat JPG.")), "image/jpeg", 0.92);
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const imageBaseName = file.name.includes(".") ? file.name.slice(0, file.name.lastIndexOf(".")) : file.name;
      link.download = `${imageBaseName || "gambar"}.jpg`;
      link.click();
      URL.revokeObjectURL(url);
      setJpgStatus("Selesai. File JPG sudah disiapkan untuk disimpan.");
    } catch (e) {
      setJpgStatus(e instanceof Error ? e.message : "Konversi JPG gagal.");
    }
  }

  async function startDownload() {
    setError("");
    setStatus("");
    setItems([]);
    if (!/^https:\/\//i.test(source.trim())) {
      setError("Masukkan tautan publik yang diawali https://.");
      return;
    }
    setBusy(true);
    setStatus("Memeriksa tautan dan menyiapkan media…");
    try {
      if (!apiUrl.trim()) throw new Error("Masukkan alamat API Cobalt milik sendiri terlebih dahulu. Lihat petunjuk pemasangan di bawah.");
      const endpoint = new URL(apiUrl.trim());
      if (endpoint.protocol !== "https:") throw new Error("Alamat API harus menggunakan HTTPS.");
      const endpointUrl = endpoint.toString().endsWith("/") ? endpoint.toString().slice(0, -1) : endpoint.toString();
      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          url: source.trim(),
          downloadMode: format === "mp3" ? "audio" : "auto",
          audioFormat: "mp3",
          audioBitrate: "192",
          videoQuality: quality,
          youtubeVideoCodec: "h264",
          youtubeVideoContainer: "mp4",
          filenameStyle: "pretty",
          alwaysProxy: true
        })
      });
      const data = await response.json() as CobaltResponse & { message?: string };
      if (!response.ok) throw new Error(data.message || data.error?.code || "Layanan downloader belum siap.");
      if (data.status === "error") throw new Error(data.error?.code || "Tautan tidak dapat diproses.");
      if (data.status === "picker" && Array.isArray(data.picker)) {
        setItems(data.picker.map((item, index) => ({
          url: item.url,
          filename: `media-${index + 1}${item.type === "photo" ? ".jpg" : ".mp4"}`,
          type: item.type
        })));
        setStatus("Pilih media yang ingin disimpan.");
      } else if ((data.status === "tunnel" || data.status === "redirect") && data.url) {
        setItems([{ url: data.url, filename: data.filename || (format === "mp3" ? "audio.mp3" : "video.mp4") }]);
        setStatus("Media siap. Tekan tombol unduh.");
      } else {
        throw new Error("Respons layanan tidak dikenali. Coba lagi dengan tautan lain.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan saat memproses tautan.");
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container min-h-screen py-8 pb-16">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Creator Tools · Media Downloader</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Simpan media dari satu tempat.</h1>
        <p className="mt-4 text-base leading-7 text-muted">Tempel tautan publik, pilih format, lalu simpan hasilnya. Mendukung layanan yang kompatibel dengan mesin Cobalt.</p>
      </header>

      <section className="surface mt-8 rounded-3xl p-5 sm:p-8">
        <label className="block text-sm font-extrabold" htmlFor="cobalt-api">Alamat mesin downloader (Cobalt API)</label>
        <input id="cobalt-api" type="url" inputMode="url" placeholder="https://api-domain-milikmu.example" value={apiUrl} onChange={e => setApiUrl(e.target.value)} className="mt-3 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-brand" />
        <p className="mt-2 text-xs leading-5 text-muted">Gunakan alamat instance Cobalt yang kamu host sendiri. Browser perlu diizinkan oleh CORS instance tersebut.</p>
        <label className="mt-6 block text-sm font-extrabold" htmlFor="media-url">Tautan video atau postingan</label>
        <input id="media-url" type="url" inputMode="url" autoComplete="url" placeholder="https://www.youtube.com/watch?v=…" value={source} onChange={e => setSource(e.target.value)} className="mt-3 w-full rounded-2xl border border-ink/15 bg-white px-4 py-4 text-sm text-ink outline-none focus:border-brand" />
        <p className="mt-2 text-xs leading-5 text-muted">YouTube · TikTok · Instagram · Facebook · X · Pinterest · Reddit, dan layanan lain yang didukung mesin.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="text-sm font-extrabold">Format hasil</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([["mp4", "MP4"], ["mp3", "MP3"], ["photo", "Foto"]] as const).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setFormat(value)} className={`rounded-xl border px-3 py-3 text-sm font-extrabold ${format === value ? "border-brand bg-brand/5 text-brand" : "border-ink/10 bg-white"}`}>{label}</button>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-extrabold">Kualitas video
            <select value={quality} onChange={e => setQuality(e.target.value)} disabled={format !== "mp4"} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm disabled:opacity-50">
              <option value="720">720p · Disarankan untuk HP</option>
              <option value="1080">1080p · Full HD</option>
              <option value="1440">1440p · 2K</option>
              <option value="2160">2160p · 4K</option>
              <option value="max">Kualitas tertinggi</option>
            </select>
          </label>
        </div>
        <button type="button" disabled={busy || !source.trim()} onClick={startDownload} className="mt-6 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Memproses tautan…" : "Periksa & siapkan unduhan →"}</button>
        {status && <p role="status" className="mt-4 rounded-xl bg-brand/5 p-3 text-sm text-ink">{status}</p>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {items.length > 0 && <div className="mt-5 space-y-3">
          {items.map((item, index) => <div key={item.url} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white p-4">
            <div><p className="text-sm font-extrabold">Media {index + 1}</p><p className="mt-1 text-xs text-muted">{item.type || "File media"} · {item.filename}</p></div>
            <a href={item.url} target="_blank" rel="noreferrer" className="rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white">Unduh file ↓</a>
          </div>)}
        </div>}
      </section>

      <section className="surface mt-4 rounded-3xl p-5 sm:p-8">
        <h2 className="text-lg font-extrabold">Konversi gambar ke JPG</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Pilih gambar yang sudah disimpan dari perangkat. Konversi berjalan lokal di browser, tanpa mengunggah file.</p>
        <label className="mt-4 inline-flex cursor-pointer rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold hover:border-brand">
          Pilih gambar untuk dijadikan JPG
          <input type="file" accept="image/*" className="sr-only" onChange={e => { const file = e.target.files?.[0]; if (file) void convertToJpg(file); e.currentTarget.value = ""; }} />
        </label>
        {jpgStatus && <p role="status" className="mt-3 text-xs text-muted">{jpgStatus}</p>}
      </section>

      <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950">
        <strong>Penggunaan yang bertanggung jawab:</strong> unduh hanya konten milik sendiri, domain publik, atau konten yang pemiliknya mengizinkan. Tidak semua tautan selalu tersedia; dukungan platform dapat berubah. Opsi tanpa watermark hanya berlaku jika mesin sumber menyediakan versi tersebut. Jangan gunakan untuk menghapus watermark atau mengakali akses privat.
      </section>
      <section className="surface mt-6 rounded-3xl p-5 sm:p-8">
        <h2 className="text-lg font-extrabold">Aktifkan mesin downloader</h2>
        <p className="mt-3 text-sm leading-6 text-muted">Agar unduhan tautan aktif, mesin Cobalt perlu dijalankan satu kali di akun hosting gratis milikmu. Gunakan tombol berikut untuk membuka pengaturan otomatis dari repositori TUNTAS.</p>
        <a className="mt-4 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white" href="https://render.com/deploy?repo=https://github.com/omahaksara/tuntas" target="_blank" rel="noreferrer">Aktifkan mesin gratis di Render →</a>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted">
          <li>Masuk ke Render dan pilih deploy Blueprint dari repositori TUNTAS.</li>
          <li>Tunggu layanan <code>tuntas-cobalt-api</code> selesai dibuat.</li>
          <li>Jika alamat layanan berbeda dari alamat bawaan di kolom API, salin alamat HTTPS layanan Render ke kolom tersebut.</li>
        </ol>
        <a className="mt-4 inline-flex font-bold text-brand underline" href="https://github.com/imputnet/cobalt" target="_blank" rel="noreferrer">Panduan resmi Cobalt ↗</a>
        <p className="mt-3 text-xs leading-5 text-muted">TUNTAS dan kode backend tidak berbayar. Hosting gratis dapat tidur saat tidak dipakai dan perlu waktu untuk aktif kembali; tidak ada jaminan server selalu menyala 24 jam.</p>
      </section>
      <p className="mt-4 text-xs leading-6 text-muted">Untuk menjaga keamanan, TUNTAS tidak menyimpan tautan atau file unduhan. File diproses oleh layanan downloader yang dikonfigurasi pemilik TUNTAS.</p>
    </main>
  );
}
