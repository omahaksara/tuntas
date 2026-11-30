"use client";

import { useEffect, useMemo, useState } from "react";

type SizeKey = "2x3" | "3x4" | "4x6";
const sizes: Record<SizeKey, { label: string; width: number; height: number; cm: string }> = {
  "2x3": { label: "2 × 3 cm", width: 236, height: 354, cm: "2 × 3 cm" },
  "3x4": { label: "3 × 4 cm", width: 354, height: 472, cm: "3 × 4 cm" },
  "4x6": { label: "4 × 6 cm", width: 472, height: 709, cm: "4 × 6 cm" },
};
const A4_WIDTH = 2480;
const A4_HEIGHT = 3508;

export default function PasFoto() {
  const [file, setFile] = useState<File | null>(null);
  const [size, setSize] = useState<SizeKey>("3x4");
  const [horizontal, setHorizontal] = useState(0.5);
  const [vertical, setVertical] = useState(0.5);
  const [copies, setCopies] = useState(8);
  const [quality, setQuality] = useState(94);
  const [photo, setPhoto] = useState<string>("");
  const [sheet, setSheet] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sourceUrl = useMemo(() => file ? URL.createObjectURL(file) : "", [file]);
  useEffect(() => () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); }, [sourceUrl]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  useEffect(() => () => { if (sheet) URL.revokeObjectURL(sheet); }, [sheet]);

  function selectFile(next?: File) {
    setError(""); setPhoto(""); setSheet("");
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) { setError("Pilih foto JPG, PNG, atau WebP."); return; }
    if (next.size > 25 * 1024 * 1024) { setError("Ukuran maksimal 25 MB."); return; }
    const probe = new Image();
    const url = URL.createObjectURL(next);
    probe.onload = () => {
      URL.revokeObjectURL(url);
      if (probe.width * probe.height > 30000000) { setError("Resolusi terlalu besar untuk diproses di perangkat ini."); return; }
      setFile(next);
    };
    probe.onerror = () => { URL.revokeObjectURL(url); setError("Foto tidak dapat dibaca."); };
    probe.src = url;
  }

  async function makePhoto() {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const image = new Image();
      image.src = sourceUrl;
      await image.decode();
      const target = sizes[size];
      const targetRatio = target.width / target.height;
      let cropW = image.naturalWidth;
      let cropH = cropW / targetRatio;
      if (cropH > image.naturalHeight) { cropH = image.naturalHeight; cropW = cropH * targetRatio; }
      const sx = (image.naturalWidth - cropW) * horizontal;
      const sy = (image.naturalHeight - cropH) * vertical;
      const canvas = document.createElement("canvas");
      canvas.width = target.width; canvas.height = target.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Browser tidak mendukung pemrosesan foto.");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, sx, sy, cropW, cropH, 0, 0, target.width, target.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Gagal membuat pas foto.")), "image/jpeg", quality / 100));
      setPhoto(URL.createObjectURL(blob));

      const page = document.createElement("canvas");
      page.width = A4_WIDTH; page.height = A4_HEIGHT;
      const pctx = page.getContext("2d");
      if (!pctx) throw new Error("Gagal membuat lembar cetak.");
      pctx.fillStyle = "#fff"; pctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);
      const gap = 35;
      const cols = Math.max(1, Math.floor((A4_WIDTH - 2 * 100 + gap) / (target.width + gap)));
      const rows = Math.max(1, Math.floor((A4_HEIGHT - 2 * 100 + gap) / (target.height + gap)));
      const maxCopies = cols * rows;
      const count = Math.min(copies, maxCopies);
      const totalW = cols * target.width + (cols - 1) * gap;
      const startX = Math.round((A4_WIDTH - totalW) / 2);
      const startY = 100;
      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = startX + col * (target.width + gap);
        const y = startY + row * (target.height + gap);
        pctx.drawImage(canvas, x, y);
        pctx.strokeStyle = "#d1d5db"; pctx.lineWidth = 2; pctx.strokeRect(x, y, target.width, target.height);
      }
      const sheetBlob = await new Promise<Blob>((resolve, reject) => page.toBlob(b => b ? resolve(b) : reject(new Error("Gagal membuat lembar A4.")), "image/jpeg", quality / 100));
      setSheet(URL.createObjectURL(sheetBlob));
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan saat memproses."); }
    finally { setBusy(false); }
  }

  function download(url: string, name: string) {
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  }
  function printSheet() {
    if (!sheet) return;
    const win = window.open("", "_blank");
    if (!win) { setError("Izinkan pop-up browser untuk membuka pratinjau cetak."); return; }
    win.document.write(`<!doctype html><html><head><title>Lembar Pas Foto TUNTAS</title><style>@page{size:A4 portrait;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;width:210mm;height:297mm}img{display:block;width:210mm;height:297mm;object-fit:fill} @media screen{body{display:grid;place-items:center;background:#ddd}img{width:min(100vw,210mm);height:auto;box-shadow:0 2px 20px #888}}</style></head><body><img src="${sheet}" onload="setTimeout(()=>window.print(),300)"></body></html>`);
    win.document.close();
  }

  const target = sizes[size];
  const maxCopies = Math.max(1, Math.floor((A4_WIDTH - 200 + 35) / (target.width + 35)) * Math.floor((A4_HEIGHT - 200 + 35) / (target.height + 35)));
  return <main className="container min-h-screen py-8 pb-16">
    <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
    <header className="mt-8 max-w-3xl"><p className="eyebrow">Foto & Dokumen · Pas Foto</p><h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Pas foto dan lembar cetak A4.</h1><p className="mt-4 text-base leading-7 text-muted">Potong foto ke ukuran 2×3, 3×4, atau 4×6 cm, atur posisi potongan, lalu susun beberapa salinan pada lembar A4. Diproses lokal di browser.</p></header>
    <section className="mt-8 grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
      <div className="surface rounded-3xl p-5 sm:p-7">
        <h2 className="text-lg font-extrabold">1. Pilih foto</h2>
        <label className="mt-4 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center"><span className="text-3xl">▧</span><span className="mt-3 text-sm font-extrabold">{file ? "Ganti foto" : "Pilih JPG, PNG, atau WebP"}</span><span className="mt-1 text-xs text-muted">Maksimal 25 MB · 30 megapiksel</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => selectFile(e.target.files?.[0])}/></label>
        {file && <p className="mt-3 break-all text-xs text-muted">{file.name}</p>}
        <h2 className="mt-7 text-lg font-extrabold">2. Ukuran pas foto</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">{(Object.keys(sizes) as SizeKey[]).map(key => <button key={key} type="button" onClick={() => { setSize(key); setPhoto(""); setSheet(""); }} className={`rounded-xl border px-2 py-3 text-sm font-extrabold ${size === key ? "border-brand bg-brand text-white" : "border-ink/10 bg-white"}`}>{sizes[key].label}</button>)}</div>
        <p className="mt-2 text-xs leading-5 text-muted">Resolusi keluaran 300 dpi: {target.width} × {target.height} piksel. Ukuran cetak tetap perlu diperiksa di pengaturan printer (skala 100%).</p>
        <h2 className="mt-7 text-lg font-extrabold">3. Atur posisi potongan</h2>
        <div className="mt-3 space-y-4 rounded-2xl bg-white/70 p-4">
          <label className="block text-xs font-bold">Geser kiri ↔ kanan<input type="range" min="0" max="100" value={Math.round(horizontal * 100)} onChange={e => {setHorizontal(Number(e.target.value)/100);setPhoto("");setSheet("");}} className="mt-2 w-full accent-[#176b50]"/></label>
          <label className="block text-xs font-bold">Geser atas ↕ bawah<input type="range" min="0" max="100" value={Math.round(vertical * 100)} onChange={e => {setVertical(Number(e.target.value)/100);setPhoto("");setSheet("");}} className="mt-2 w-full accent-[#176b50]"/></label>
        </div>
        <h2 className="mt-7 text-lg font-extrabold">4. Lembar cetak A4</h2>
        <label className="mt-3 block text-sm font-bold">Jumlah foto<input type="number" min="1" max={maxCopies} value={copies} onChange={e => {setCopies(Math.max(1,Math.min(maxCopies,Number(e.target.value)||1)));setSheet("");}} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
        <p className="mt-2 text-xs text-muted">Maksimal {maxCopies} foto untuk ukuran ini dalam satu lembar A4.</p>
        <label className="mt-5 block text-sm font-bold">Kualitas JPEG <span className="text-brand">{quality}%</span><input type="range" min="75" max="100" value={quality} onChange={e => {setQuality(Number(e.target.value));setPhoto("");setSheet("");}} className="mt-2 w-full accent-[#176b50]"/></label>
        <button type="button" disabled={!file || busy} onClick={makePhoto} className="mt-7 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white disabled:opacity-50">{busy ? "Memproses…" : "Buat Pas Foto & Lembar A4"}</button>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      </div>
      <div className="surface rounded-3xl p-5 sm:p-7"><h2 className="text-lg font-extrabold">Pratinjau hasil</h2>
        {!file ? <div className="mt-4 flex min-h-80 items-center justify-center rounded-2xl bg-[#f0f4f0] p-6 text-center text-sm text-muted">Pilih foto untuk mulai.</div> : <div className="mt-4 grid gap-4 sm:grid-cols-2"><div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Foto asli</p><div className="flex min-h-64 items-center justify-center rounded-2xl bg-[#f0f4f0] p-2"><img src={sourceUrl} alt="Foto asli" className="max-h-80 max-w-full object-contain"/></div></div><div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Pas foto {target.cm}</p><div className="flex min-h-64 items-center justify-center rounded-2xl bg-[#f0f4f0] p-2">{photo ? <img src={photo} alt="Hasil pas foto" className="max-h-80 max-w-full object-contain"/> : <p className="text-xs text-muted">Belum diproses</p>}</div></div></div>}
        {photo && <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => download(photo, `pas-foto-${size}-tuntas.jpg`)} className="rounded-full bg-ink px-5 py-3 text-xs font-extrabold text-white">Unduh pas foto JPG</button><button type="button" onClick={() => download(sheet, "lembar-pas-foto-A4-tuntas.jpg")} className="rounded-full border border-brand/25 px-5 py-3 text-xs font-extrabold text-brand">Unduh lembar A4</button><button type="button" onClick={printSheet} className="rounded-full border border-ink/15 px-5 py-3 text-xs font-extrabold">Cetak / Simpan PDF</button></div>}
        <div className="mt-5 space-y-2 text-xs leading-5 text-muted"><p><strong>Penting:</strong> tool ini mengatur ukuran dan crop, bukan menghapus latar belakang atau memperbaiki wajah. Gunakan foto dengan latar yang sudah sesuai persyaratan.</p><p><strong>Privasi:</strong> foto diproses di perangkat dan tidak dikirim ke server TUNTAS.</p><p><strong>Cetak:</strong> pilih kertas A4, skala 100% / ukuran sebenarnya, dan matikan opsi “fit to page” agar ukuran fisik tidak berubah.</p></div>
      </div>
    </section>
  </main>;
}
