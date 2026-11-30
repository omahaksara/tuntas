"use client";

import { useMemo, useState } from "react";

type Kind = "image" | "pdf" | "audio" | "video" | "archive" | "other";

function detectFile(file: File): Kind {
  const name = file.name.toLowerCase();
  if (file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(name)) return "image";
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(name)) return "audio";
  if (file.type.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/i.test(name)) return "video";
  if (/\.(zip|7z|rar|tar|gz)$/i.test(name)) return "archive";
  return "other";
}

function sizeLabel(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 ** 3) return (bytes / 1024 ** 2).toFixed(2) + " MB";
  return (bytes / 1024 ** 3).toFixed(2) + " GB";
}

const details: Record<Kind, { title: string; description: string; state: string }> = {
  image: { title: "Kompres gambar", description: "Ubah JPG, PNG, atau WebP, atur kualitas, dan perkecil dimensi.", state: "Tersedia" },
  pdf: { title: "Dokumen PDF", description: "Alat gabung, ekstrak, dan putar PDF tersedia. Kompresi ukuran PDF khusus belum dirilis.", state: "Sebagian tersedia" },
  audio: { title: "Olah audio", description: "Konversi file audio ke MP3 dan ekstrak audio dari video.", state: "Tersedia" },
  video: { title: "Olah video", description: "Ekstrak MP3, kompresi, konversi MP4/WebM, dan potong klip.", state: "Tersedia" },
  archive: { title: "Arsip file", description: "ZIP, 7Z, RAR, TAR, dan GZ. Arsip yang sudah terkompresi biasanya tidak bisa diperkecil banyak.", state: "Belum tersedia" },
  other: { title: "Jenis file belum dikenali", description: "Format ini belum memiliki alat pemrosesan di TUNTAS.", state: "Belum tersedia" },
};

export default function KompresHub() {
  const [file, setFile] = useState<File | null>(null);
  const kind = useMemo(() => file ? detectFile(file) : null, [file]);
  const info = kind ? details[kind] : null;

  return (
    <main className="container min-h-screen py-8 pb-16">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">File Tools · All in One</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Perkecil file, mulai dari sini.</h1>
        <p className="mt-4 text-base leading-7 text-muted">Pilih satu file. TUNTAS akan mengenali jenisnya dan menunjukkan alat yang sesuai. File tetap berada di perangkat kamu.</p>
      </header>

      <section className="surface mt-8 rounded-3xl p-5 sm:p-8">
        <h2 className="text-lg font-extrabold">Pilih file yang ingin diproses</h2>
        <label className="mt-4 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center transition hover:border-brand/60">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl font-black text-brand shadow-sm">↥</span>
          <span className="mt-4 text-sm font-extrabold">{file ? "Pilih file lain" : "Ketuk untuk memilih file"}</span>
          <span className="mt-1 text-xs text-muted">Gambar · PDF · Audio · Video · Arsip</span>
          <input type="file" className="sr-only" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        </label>

        {file && kind && info && (
          <div className="mt-5 rounded-2xl border border-ink/10 bg-white/80 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-all text-sm font-extrabold">{file.name}</p>
                <p className="mt-1 text-xs text-muted">{sizeLabel(file.size)} · {file.type || "Tipe file tidak terbaca"}</p>
              </div>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">{info.state}</span>
            </div>
            <div className="mt-4 border-t border-ink/10 pt-4">
              <h3 className="font-extrabold">{info.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{info.description}</p>
              {kind === "image" && <a href="/tuntas/tools/foto/" className="mt-4 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white hover:bg-[#12573f]">Buka Image Studio →</a>}
              {kind === "pdf" && <a href="/tuntas/tools/pdf/" className="mt-4 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white hover:bg-brand">Buka PDF Studio →</a>}
              {(kind === "audio" || kind === "video") && <a href="/tuntas/tools/media/" className="mt-4 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white hover:bg-[#12573f]">Buka Media Studio →</a>}{(kind === "archive" || kind === "other") && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Belum ada tombol proses untuk format ini. Saya tidak akan mengubah file atau menjanjikan hasil kompresi sebelum mesinnya tersedia.</p>}
              <p className="mt-3 text-[11px] leading-5 text-muted">Catatan: saat membuka studio khusus, pilih ulang file yang sama. File belum dipindahkan atau diunggah.</p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-black tracking-tight">Status dukungan format</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(["image", "pdf", "audio", "video", "archive"] as Kind[]).map((item) => (
            <article key={item} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
              <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold">{details[item].title}</h3><span className="text-[10px] font-bold text-muted">{details[item].state}</span></div>
              <p className="mt-2 text-xs leading-5 text-muted">{details[item].description}</p>
            </article>
          ))}
        </div>
      </section>
      <p className="mt-6 text-xs leading-5 text-muted">Privasi: halaman ini hanya membaca nama, tipe, dan ukuran file untuk mengenali format. File tidak dikirim ke server.</p>
    </main>
  );
}
