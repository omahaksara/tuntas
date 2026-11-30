"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";

type ScanPage = { id: string; url: string; name: string };
type Filter = "color" | "gray" | "bw";
const MAX_IMAGE = 15 * 1024 * 1024;

function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
    image.src = url;
  });
}

async function renderPage(page: ScanPage, filter: Filter, contrast: number) {
  const image = await loadImage(page.url);
  const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser tidak mendukung pemrosesan gambar.");
  ctx.filter = filter === "gray" ? `grayscale(1) contrast(${contrast}%)` : filter === "bw" ? `grayscale(1) contrast(${Math.max(150, contrast)}%)` : `contrast(${contrast}%) saturate(1.05)`;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (filter === "bw") {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = pixels.data[i] * 0.299 + pixels.data[i + 1] * 0.587 + pixels.data[i + 2] * 0.114;
      const threshold = value > 175 ? 255 : 0;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = threshold;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return canvas;
}

export default function ScanDokumen() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [filter, setFilter] = useState<Filter>("color");
  const [contrast, setContrast] = useState(115);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => setError("Kamera gagal memulai. Coba izinkan akses kamera lalu ulangi."));
    }
  }, [cameraOn]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);


  async function startCamera() {
    setError(""); setMessage("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Kamera tidak tersedia. Buka situs melalui HTTPS atau gunakan unggah foto.");
      streamRef.current?.getTracks().forEach(track => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tidak dapat membuka kamera. Periksa izin kamera browser.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  function addBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    setPages(current => {
      if (current.length >= 30) { URL.revokeObjectURL(url); setError("Maksimal 30 halaman dalam satu PDF."); return current; }
      return [...current, { id: makeId(), url, name }];
    });
    setMessage("Halaman ditambahkan.");
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) { setError("Kamera belum siap."); return; }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(blob => { if (blob) addBlob(blob, `kamera-${pages.length + 1}.jpg`); }, "image/jpeg", 0.94);
  }

  function upload(files: FileList | null) {
    if (!files) return;
    setError(""); setMessage("");
    const selected = Array.from(files);
    if (pages.length + selected.length > 30) { setError("Maksimal 30 halaman dalam satu PDF."); return; }
    const invalid = selected.find(file => !file.type.startsWith("image/") || file.size > MAX_IMAGE);
    if (invalid) { setError("Gunakan foto JPG, PNG, atau WebP maksimal 15 MB per gambar."); return; }
    selected.forEach(file => addBlob(file, file.name));
  }

  function removePage(id: string) {
    const target = pages.find(page => page.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setPages(current => current.filter(page => page.id !== id));
  }

  function movePage(index: number, direction: -1 | 1) {
    setPages(current => { const next = [...current]; const target = index + direction; if (target < 0 || target >= next.length) return current; [next[index], next[target]] = [next[target], next[index]]; return next; });
  }

  async function exportPdf() {
    if (!pages.length) { setError("Ambil atau unggah minimal satu halaman."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const pdf = await PDFDocument.create();
      for (const page of pages) {
        const canvas = await renderPage(page, filter, contrast);
        const jpg = canvas.toDataURL("image/jpeg", 0.9);
        const bytes = Uint8Array.from(atob(jpg.split(",")[1]), c => c.charCodeAt(0));
        const image = await pdf.embedJpg(bytes);
        const a4 = { width: 595.28, height: 841.89 };
        const ratio = Math.min(a4.width / image.width, a4.height / image.height);
        const width = image.width * ratio, height = image.height * ratio;
        const sheet = pdf.addPage([a4.width, a4.height]);
        sheet.drawImage(image, { x: (a4.width - width) / 2, y: (a4.height - height) / 2, width, height });
      }
      const bytes = await pdf.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "tuntas-scan-dokumen.pdf"; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMessage(`PDF berhasil dibuat: ${pages.length} halaman ukuran A4.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "PDF gagal dibuat. Coba kurangi jumlah atau ukuran foto.");
    } finally { setBusy(false); }
  }

  return <main className="container min-h-screen max-w-5xl pb-16">
    <header className="flex h-20 items-center justify-between">
      <a href="/tuntas/" className="text-2xl font-black tracking-[-0.07em]">TUNTAS<span className="text-brand">.</span></a>
      <a href="/tuntas/" className="text-sm font-bold text-muted">← Kembali</a>
    </header>
    <section className="pt-8">
      <p className="eyebrow">Document Studio · Local processing</p>
      <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Scan dokumen dari HP.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Foto dokumen dengan kamera atau unggah gambar, atur urutan halaman, tingkatkan keterbacaan, lalu gabungkan menjadi PDF A4. File diproses di perangkat.</p>
    </section>
    <section className="surface mt-8 rounded-3xl p-4 sm:p-6">
      <div className="flex flex-wrap gap-3">
        {!cameraOn ? <button onClick={startCamera} className="rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">Buka kamera</button> : <><button onClick={capture} className="rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">Ambil foto</button><button onClick={stopCamera} className="rounded-full border px-5 py-3 text-sm font-bold">Matikan kamera</button></>}
        <label className="cursor-pointer rounded-full border px-5 py-3 text-sm font-bold">＋ Unggah foto<input className="hidden" type="file" accept="image/*" multiple onChange={e => { upload(e.target.files); e.currentTarget.value = ""; }} /></label>
      </div>
      {cameraOn && <div className="mt-4 overflow-hidden rounded-2xl bg-black"><video ref={videoRef} playsInline muted className="max-h-[65vh] w-full object-contain" /></div>}
      <p className="mt-3 text-xs text-muted">Tips: letakkan dokumen di permukaan datar, cari cahaya merata, dan hindari bayangan tangan.</p>
    </section>
    <section className="surface mt-5 rounded-3xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Penyempurnaan hasil</h2><p className="mt-1 text-xs text-muted">Terapkan filter yang sama ke semua halaman.</p></div><span className="text-xs font-bold text-muted">{pages.length}/30 halaman</span></div>
      <div className="mt-4 flex flex-wrap gap-2">
        {([{id:"color",label:"Warna"},{id:"gray",label:"Grayscale"},{id:"bw",label:"Hitam putih"}] as const).map(item => <button key={item.id} onClick={() => setFilter(item.id)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter === item.id ? "bg-brand text-white" : "border"}`}>{item.label}</button>)}
      </div>
      <label className="mt-5 block text-sm font-semibold">Kontras <span className="text-muted">{contrast}%</span><input className="mt-2 block w-full accent-[var(--brand)]" type="range" min="80" max="200" value={contrast} onChange={e => setContrast(Number(e.target.value))} /></label>
      {pages.length > 0 && <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {pages.map((page, index) => <article key={page.id} className="overflow-hidden rounded-2xl border bg-white p-2">
          <div className="flex items-center justify-between pb-2"><span className="text-xs font-black">Halaman {index + 1}</span><button onClick={() => removePage(page.id)} className="text-xs font-bold text-red-600">Hapus</button></div>
          <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-stone-100"><img src={page.url} alt={page.name} className="max-h-full max-w-full object-contain" /></div>
          <p className="mt-2 truncate text-[11px] text-muted">{page.name}</p>
          <div className="mt-2 flex gap-2"><button disabled={index === 0} onClick={() => movePage(index, -1)} className="flex-1 rounded-lg border py-1.5 text-xs disabled:opacity-30">←</button><button disabled={index === pages.length - 1} onClick={() => movePage(index, 1)} className="flex-1 rounded-lg border py-1.5 text-xs disabled:opacity-30">→</button></div>
        </article>)}
      </div>}
      {pages.length > 0 && <button disabled={busy} onClick={exportPdf} className="mt-6 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white disabled:opacity-50">{busy ? "Menyusun PDF..." : `Unduh PDF A4 · ${pages.length} halaman`}</button>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
    </section>
    <p className="mt-5 text-xs leading-6 text-muted">Catatan: versi ini belum melakukan koreksi perspektif otomatis atau penghapusan latar. Foto ditempatkan proporsional di halaman A4; pastikan orientasi foto sudah benar sebelum ekspor.</p>
  </main>;
}
