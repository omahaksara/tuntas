"use client";

import { useEffect, useMemo, useState } from "react";

type OutputFormat = "image/jpeg" | "image/png" | "image/webp";
const formatLabel: Record<OutputFormat, string> = { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" };
function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export default function FotoStudio() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(82);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [maxHeight, setMaxHeight] = useState(1600);
  const [keepRatio, setKeepRatio] = useState(true);
  const [result, setResult] = useState<Blob | null>(null);
  const [sourceDimensions, setSourceDimensions] = useState<{ width: number; height: number } | null>(null);
  const [outputDimensions, setOutputDimensions] = useState<{ width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sourceUrl = useMemo(() => file ? URL.createObjectURL(file) : "", [file]);
  const resultUrl = useMemo(() => result ? URL.createObjectURL(result) : "", [result]);
  useEffect(() => () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); }, [sourceUrl]);
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  function chooseFile(next: File | undefined) {
    setError(""); setFile(null); setResult(null); setSourceDimensions(null); setOutputDimensions(null);
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) { setError("Gunakan gambar JPG, PNG, atau WebP."); return; }
    if (next.size > 20 * 1024 * 1024) { setError("Ukuran file maksimal 20 MB untuk proses di browser."); return; }
    const probe = new Image();
    const url = URL.createObjectURL(next);
    probe.onload = () => {
      if (probe.width * probe.height > 40000000) setError("Resolusi gambar terlalu besar untuk diproses dengan aman di perangkat ini.");
      else { setSourceDimensions({ width: probe.width, height: probe.height }); setFile(next); }
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => { setError("Gambar tidak dapat dibaca. Coba file lain."); URL.revokeObjectURL(url); };
    probe.src = url;
  }

  async function processImage() {
    if (!file) return;
    setBusy(true); setError(""); setResult(null);
    try {
      const image = new Image(); image.src = sourceUrl; await image.decode();
      const widthLimit = Math.max(1, Math.min(12000, Number(maxWidth) || image.naturalWidth));
      const heightLimit = Math.max(1, Math.min(12000, Number(maxHeight) || image.naturalHeight));
      let width = image.naturalWidth; let height = image.naturalHeight;
      if (keepRatio) {
        const scale = Math.min(1, widthLimit / width, heightLimit / height);
        width = Math.max(1, Math.round(width * scale)); height = Math.max(1, Math.round(height * scale));
      } else { width = widthLimit; height = heightLimit; }
      const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");
      if (format === "image/jpeg") { context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); }
      context.imageSmoothingEnabled = true; context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, width, height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Gagal membuat gambar hasil.")), format, quality / 100);
      });
      setResult(blob); setOutputDimensions({ width, height });
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan saat memproses gambar."); }
    finally { setBusy(false); }
  }

  function download() {
    if (!result || !file) return;
    const extension = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";
    const link = document.createElement("a"); const url = URL.createObjectURL(result);
    link.href = url; link.download = file.name.slice(0, file.name.lastIndexOf(".")) + "-tuntas." + extension;
    link.click(); URL.revokeObjectURL(url);
  }

  const saved = file && result ? Math.round((1 - result.size / file.size) * 100) : 0;
  return (
    <main className="container min-h-screen py-8 pb-16">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Foto & Desain · Image Studio</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Atur gambar, tanpa aplikasi tambahan.</h1>
        <p className="mt-4 text-base leading-7 text-muted">Ubah format, perkecil dimensi, dan kompres gambar. Semua diproses di perangkat kamu; file asli tidak diubah.</p>
      </header>
      <section className="mt-8 grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <div className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">1. Pilih gambar</h2>
          <label className="mt-4 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center transition hover:border-brand/60">
            <span className="text-3xl">▧</span><span className="mt-3 text-sm font-extrabold">{file ? "Ganti gambar" : "Pilih JPG, PNG, atau WebP"}</span>
            <span className="mt-1 text-xs text-muted">Maksimal 20 MB · 40 megapiksel</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => chooseFile(e.target.files?.[0])} />
          </label>
          {file && sourceDimensions && <div className="mt-4 rounded-xl bg-white/80 p-4 text-sm"><p className="break-all font-bold">{file.name}</p><p className="mt-1 text-muted">{formatBytes(file.size)} · {sourceDimensions.width} × {sourceDimensions.height} px</p></div>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          <h2 className="mt-7 text-lg font-extrabold">2. Atur hasil</h2>
          <label className="mt-4 block text-sm font-bold">Format keluaran</label>
          <select value={format} onChange={(e) => { setFormat(e.target.value as OutputFormat); setResult(null); }} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand">
            <option value="image/webp">WebP — ukuran biasanya lebih kecil</option><option value="image/jpeg">JPG — cocok untuk foto</option><option value="image/png">PNG — mendukung transparansi</option>
          </select>
          <div className="mt-5 flex items-center justify-between gap-3"><label className="text-sm font-bold">Kualitas kompresi</label><span className="text-sm font-extrabold text-brand">{quality}%</span></div>
          <input aria-label="Kualitas kompresi" type="range" min="35" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-3 w-full accent-[#176b50]" />
          <p className="mt-1 text-xs leading-5 text-muted">Slider terutama berpengaruh pada JPG dan WebP. PNG umumnya tidak memakai kompresi lossy dari slider ini.</p>
          <div className="mt-5 flex items-center justify-between gap-3"><label className="text-sm font-bold">Dimensi maksimal</label><label className="flex items-center gap-2 text-xs font-semibold text-muted"><input type="checkbox" checked={keepRatio} onChange={(e) => setKeepRatio(e.target.checked)} className="accent-[#176b50]" /> Jaga proporsi</label></div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-muted">Lebar (px)<input type="number" min="1" max="12000" value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label>
            <label className="text-xs font-semibold text-muted">Tinggi (px)<input type="number" min="1" max="12000" value={maxHeight} onChange={(e) => setMaxHeight(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">Dengan jaga proporsi aktif, gambar hanya diperkecil agar masuk batas dimensi; tidak diperbesar.</p>
          <button type="button" disabled={!file || busy} onClick={processImage} className="mt-7 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white transition hover:bg-[#12573f] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Memproses gambar…" : "Proses gambar"}</button>
        </div>
        <div className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">Pratinjau & hasil</h2>
          {!file ? <div className="mt-4 flex min-h-80 items-center justify-center rounded-2xl bg-[#f0f4f0] p-6 text-center text-sm text-muted">Gambar yang dipilih akan tampil di sini.</div> : <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Asli</p><div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-[#f0f4f0] p-2"><img src={sourceUrl} alt="Gambar asli" className="max-h-80 max-w-full object-contain" /></div><p className="mt-2 text-xs text-muted">{formatBytes(file.size)}</p></div>
            <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Hasil</p><div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-[#f0f4f0] p-2">{resultUrl ? <img src={resultUrl} alt="Hasil gambar" className="max-h-80 max-w-full object-contain" /> : <p className="text-center text-xs text-muted">Belum diproses</p>}</div>{result && <p className="mt-2 text-xs text-muted">{formatBytes(result.size)} · {formatLabel[format]}</p>}</div>
          </div>}
          {result && file && <div className="mt-5 rounded-2xl border border-brand/15 bg-brand/5 p-4"><p className="text-sm font-extrabold">Hasil siap diunduh</p><p className="mt-1 text-sm text-muted">{result.size < file.size ? "Ukuran berkurang " + saved + "%" : result.size > file.size ? "Ukuran bertambah " + Math.abs(saved) + "%" : "Ukuran file tetap sama"} · {outputDimensions?.width} × {outputDimensions?.height} px</p><button type="button" onClick={download} className="mt-4 w-full rounded-full bg-ink px-5 py-3.5 text-sm font-extrabold text-white hover:bg-brand">Unduh {formatLabel[format]}</button></div>}
          <p className="mt-5 text-xs leading-5 text-muted">Catatan: konversi ke JPG akan mengisi area transparan dengan warna putih. Kompresi lossy dapat menurunkan kualitas visual; periksa pratinjau sebelum mengunduh.</p>
        </div>
      </section>
    </main>
  );
}
