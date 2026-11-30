"use client";

import { useEffect, useMemo, useState } from "react";

type OutputFormat = "image/jpeg" | "image/png" | "image/webp";
type CropPreset = "original" | "4:3" | "3:4" | "4:6" | "3:2" | "2:3" | "1:1" | "16:9" | "9:16" | "free";
const formatLabel: Record<OutputFormat, string> = { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" };
const cropPresets: { value: CropPreset; label: string; ratio?: number }[] = [
  { value: "original", label: "Asli" }, { value: "4:3", label: "4:3", ratio: 4 / 3 },
  { value: "3:4", label: "3:4", ratio: 3 / 4 }, { value: "4:6", label: "4×6", ratio: 2 / 3 },
  { value: "3:2", label: "3:2", ratio: 3 / 2 }, { value: "2:3", label: "2:3", ratio: 2 / 3 },
  { value: "1:1", label: "1:1", ratio: 1 }, { value: "16:9", label: "16:9", ratio: 16 / 9 },
  { value: "9:16", label: "9:16", ratio: 9 / 16 }, { value: "free", label: "Bebas" },
];
function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}
function getCropRect(sw: number, sh: number, ratio: number | null, horizontal: number, vertical: number) {
  if (!ratio) return { sx: 0, sy: 0, sw, sh };
  let cw = sw, ch = sh;
  if (sw / sh > ratio) cw = sh * ratio;
  else ch = sw / ratio;
  const sx = (sw - cw) * horizontal;
  const sy = (sh - ch) * vertical;
  return { sx, sy, sw: cw, sh: ch };
}

export default function FotoStudio() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(84);
  const [preset, setPreset] = useState<CropPreset>("original");
  const [horizontal, setHorizontal] = useState(0.5);
  const [vertical, setVertical] = useState(0.5);
  const [outWidth, setOutWidth] = useState(1600);
  const [outHeight, setOutHeight] = useState(1200);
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
    if (next.size > 30 * 1024 * 1024) { setError("Ukuran file maksimal 30 MB untuk proses di browser."); return; }
    const probe = new Image();
    const url = URL.createObjectURL(next);
    probe.onload = () => {
      if (probe.width * probe.height > 40000000) setError("Resolusi gambar terlalu besar untuk diproses dengan aman di perangkat ini.");
      else {
        setSourceDimensions({ width: probe.width, height: probe.height });
        setFile(next);
        setPreset("original"); setHorizontal(0.5); setVertical(0.5);
        setOutWidth(probe.width); setOutHeight(probe.height);
      }
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => { setError("Gambar tidak dapat dibaca. Coba file lain."); URL.revokeObjectURL(url); };
    probe.src = url;
  }

  function changePreset(value: CropPreset) {
    setPreset(value); setResult(null);
    if (!sourceDimensions) return;
    const item = cropPresets.find((p) => p.value === value);
    const ratio = item?.ratio ?? (value === "original" ? sourceDimensions.width / sourceDimensions.height : null);
    if (ratio) {
      const crop = getCropRect(sourceDimensions.width, sourceDimensions.height, ratio, 0.5, 0.5);
      setOutWidth(Math.max(1, Math.round(crop.sw))); setOutHeight(Math.max(1, Math.round(crop.sh)));
    } else {
      setOutWidth(sourceDimensions.width); setOutHeight(sourceDimensions.height);
    }
    setHorizontal(0.5); setVertical(0.5);
  }

  async function processImage() {
    if (!file || !sourceDimensions) return;
    setBusy(true); setError(""); setResult(null);
    try {
      const image = new Image(); image.src = sourceUrl; await image.decode();
      const selected = cropPresets.find((p) => p.value === preset);
      const ratio = selected?.ratio ?? (preset === "original" ? sourceDimensions.width / sourceDimensions.height : null);
      const crop = getCropRect(image.naturalWidth, image.naturalHeight, ratio, horizontal, vertical);
      const width = Math.max(1, Math.min(12000, Math.round(Number(outWidth) || crop.sw)));
      const height = Math.max(1, Math.min(12000, Math.round(Number(outHeight) || crop.sh)));
      if (width * height > 40000000) throw new Error("Ukuran keluaran melebihi 40 megapiksel. Kurangi dimensi agar aman untuk perangkat.");
      const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");
      if (format === "image/jpeg") { context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); }
      context.imageSmoothingEnabled = true; context.imageSmoothingQuality = "high";
      context.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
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
    link.href = url; link.download = file.name.replace(/\.[^.]+$/, "") + "-tuntas." + extension;
    link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const saved = file && result ? Math.round((1 - result.size / file.size) * 100) : 0;
  const canMoveCrop = preset !== "original" && preset !== "free";
  return (
    <main className="container min-h-screen py-8 pb-16">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Foto & Desain · Image Studio</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Crop, atur resolusi, dan kompres foto.</h1>
        <p className="mt-4 text-base leading-7 text-muted">Potong dengan rasio siap pakai, ubah ukuran piksel, dan atur kualitas JPG/WebP. Semua diproses langsung di perangkat.</p>
      </header>
      <section className="mt-8 grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
        <div className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">1. Pilih foto</h2>
          <label className="mt-4 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center transition hover:border-brand/60">
            <span className="text-3xl">▧</span><span className="mt-3 text-sm font-extrabold">{file ? "Ganti foto" : "Pilih JPG, PNG, atau WebP"}</span>
            <span className="mt-1 text-xs text-muted">Maksimal 30 MB · 40 megapiksel</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => chooseFile(e.target.files?.[0])} />
          </label>
          {file && sourceDimensions && <div className="mt-4 rounded-xl bg-white/80 p-4 text-sm"><p className="break-all font-bold">{file.name}</p><p className="mt-1 text-muted">{formatBytes(file.size)} · {sourceDimensions.width} × {sourceDimensions.height} px</p></div>}
          <h2 className="mt-7 text-lg font-extrabold">2. Crop / potong foto</h2>
          <label className="mt-3 block text-sm font-bold">Rasio potongan</label>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {cropPresets.map((p) => <button key={p.value} type="button" onClick={() => changePreset(p.value)} className={`rounded-xl border px-2 py-2.5 text-xs font-extrabold transition ${preset === p.value ? "border-brand bg-brand text-white" : "border-ink/10 bg-white hover:border-brand/50"}`}>{p.label}</button>)}
          </div>
          {canMoveCrop && <div className="mt-4 space-y-3 rounded-2xl bg-white/70 p-4">
            <div><div className="flex justify-between text-xs font-bold"><label>Posisi kiri ↔ kanan</label><span>{Math.round(horizontal * 100)}%</span></div><input aria-label="Posisi crop horizontal" type="range" min="0" max="100" value={Math.round(horizontal * 100)} onChange={(e) => { setHorizontal(Number(e.target.value) / 100); setResult(null); }} className="mt-2 w-full accent-[#176b50]" /></div>
            <div><div className="flex justify-between text-xs font-bold"><label>Posisi atas ↕ bawah</label><span>{Math.round(vertical * 100)}%</span></div><input aria-label="Posisi crop vertikal" type="range" min="0" max="100" value={Math.round(vertical * 100)} onChange={(e) => { setVertical(Number(e.target.value) / 100); setResult(null); }} className="mt-2 w-full accent-[#176b50]" /></div>
          </div>}
          <h2 className="mt-7 text-lg font-extrabold">3. Ukuran & kualitas</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-muted">Lebar keluaran (px)<input type="number" min="1" max="12000" value={outWidth} onChange={(e) => { setOutWidth(Number(e.target.value)); setResult(null); }} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label>
            <label className="text-xs font-semibold text-muted">Tinggi keluaran (px)<input type="number" min="1" max="12000" value={outHeight} onChange={(e) => { setOutHeight(Number(e.target.value)); setResult(null); }} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[{ label: "HD 1280", w: 1280, h: 720 }, { label: "Full HD", w: 1920, h: 1080 }, { label: "4K UHD", w: 3840, h: 2160 }].map((v) => <button key={v.label} type="button" onClick={() => { setPreset("16:9"); setHorizontal(0.5); setVertical(0.5); setOutWidth(v.w); setOutHeight(v.h); setResult(null); }} className="rounded-full border border-brand/20 px-3 py-2 text-xs font-bold text-brand hover:bg-brand/5">{v.label}</button>)}
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">Preset HD/Full HD/4K menggunakan rasio 16:9. Atur lebar dan tinggi manual bila ingin mempertahankan rasio foto.</p>
          <label className="mt-5 block text-sm font-bold">Format keluaran</label>
          <select value={format} onChange={(e) => { setFormat(e.target.value as OutputFormat); setResult(null); }} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand">
            <option value="image/webp">WebP — biasanya lebih kecil</option><option value="image/jpeg">JPG — cocok untuk foto</option><option value="image/png">PNG — mendukung transparansi</option>
          </select>
          <div className="mt-5 flex items-center justify-between gap-3"><label className="text-sm font-bold">Kualitas JPG / WebP</label><span className="text-sm font-extrabold text-brand">{quality}%</span></div>
          <input aria-label="Kualitas kompresi" type="range" min="35" max="100" value={quality} onChange={(e) => { setQuality(Number(e.target.value)); setResult(null); }} className="mt-3 w-full accent-[#176b50]" />
          <p className="mt-1 text-xs leading-5 text-muted">PNG tidak memakai slider kualitas lossy ini. Kualitas 100% juga belum tentu membuat file lebih besar atau lebih tajam.</p>
          <button type="button" disabled={!file || busy} onClick={processImage} className="mt-7 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white transition hover:bg-[#12573f] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Memproses foto…" : "Proses foto"}</button>
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        </div>
        <div className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">Pratinjau & hasil</h2>
          {!file ? <div className="mt-4 flex min-h-80 items-center justify-center rounded-2xl bg-[#f0f4f0] p-6 text-center text-sm text-muted">Foto yang dipilih akan tampil di sini.</div> : <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Asli</p><div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-[#f0f4f0] p-2"><img src={sourceUrl} alt="Foto asli" className="max-h-80 max-w-full object-contain" /></div><p className="mt-2 text-xs text-muted">{formatBytes(file.size)}</p></div>
            <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Hasil</p><div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-[#f0f4f0] p-2">{resultUrl ? <img src={resultUrl} alt="Hasil foto" className="max-h-80 max-w-full object-contain" /> : <p className="text-center text-xs text-muted">Belum diproses</p>}</div>{result && <p className="mt-2 text-xs text-muted">{formatBytes(result.size)} · {formatLabel[format]}</p>}</div>
          </div>}
          {result && file && <div className="mt-5 rounded-2xl border border-brand/15 bg-brand/5 p-4"><p className="text-sm font-extrabold">Hasil siap diunduh</p><p className="mt-1 text-sm text-muted">{result.size < file.size ? "Ukuran berkurang " + saved + "%" : result.size > file.size ? "Ukuran bertambah " + Math.abs(saved) + "%" : "Ukuran file tetap sama"} · {outputDimensions?.width} × {outputDimensions?.height} px</p><button type="button" onClick={download} className="mt-4 w-full rounded-full bg-ink px-5 py-3.5 text-sm font-extrabold text-white hover:bg-brand">Unduh {formatLabel[format]}</button></div>}
          <div className="mt-5 space-y-2 text-xs leading-5 text-muted"><p><strong>Catatan kualitas:</strong> memperbesar foto ke 4K hanya menambah jumlah piksel melalui interpolasi, bukan mengembalikan detail yang tidak ada pada foto sumber.</p><p><strong>Privasi:</strong> file diproses di browser dan tidak dikirim ke server. JPG mengubah area transparan menjadi putih.</p><p><strong>Periksa hasil:</strong> kompresi lossy dapat mengurangi detail. Simpan file asli sebagai cadangan.</p></div>
        </div>
      </section>
    </main>
  );
}
