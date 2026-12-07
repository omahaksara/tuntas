"use client";

import { useMemo, useRef, useState } from "react";

type Format = "image/webp" | "image/jpeg" | "image/png" | "image/avif";
type Item = { id: string; file: File; status: "waiting" | "processing" | "done" | "error"; blob?: Blob; outputName?: string; note?: string; width?: number; height?: number };
const MAX_FILES = 200;
const MAX_FILE_SIZE = 30 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;

function bytes(n: number) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(2) + " MB"; }
function safeName(name: string) { return name.replace(/\\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "gambar"; }
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => { URL.revokeObjectURL(url); resolve(img); }; img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Format gambar tidak dapat dibaca browser.")); }; img.src = url; });
}
function canvasBlob(canvas: HTMLCanvasElement, type: Format, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Browser gagal membuat hasil gambar.")), type, quality));
}
async function compress(file: File, format: Format, target: number, startQuality: number, maxWidth: number) {
  const image = await loadImage(file);
  if (image.naturalWidth * image.naturalHeight > MAX_PIXELS) throw new Error("Resolusi di atas 40 megapiksel; file dilewati demi keamanan perangkat.");
  const scale = Math.min(1, maxWidth / image.naturalWidth);
  let width = Math.max(1, Math.round(image.naturalWidth * scale));
  let height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia di browser.");
  canvas.width = width; canvas.height = height;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  if (format === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height); }
  ctx.drawImage(image, 0, 0, width, height);
  const requestedTarget = target * 1024;
  let quality = startQuality / 100;
  let blob = await canvasBlob(canvas, format, quality);
  if (blob.type !== format) throw new Error(format === "image/avif" ? "Browser ini belum mendukung ekspor AVIF. Pilih WebP." : "Format keluaran tidak didukung browser.");
  if (format !== "image/png" && blob.size > requestedTarget) {
    for (let q = Math.min(quality, 0.9); q >= 0.38 && blob.size > requestedTarget; q -= 0.08) {
      quality = Math.max(0.35, q);
      blob = await canvasBlob(canvas, format, quality);
      if (blob.type !== format) throw new Error("Browser tidak mendukung format keluaran.");
    }
    while (blob.size > requestedTarget && width > 640 && height > 640) {
      width = Math.max(1, Math.round(width * 0.88)); height = Math.max(1, Math.round(height * 0.88));
      canvas.width = width; canvas.height = height;
      ctx.imageSmoothingQuality = "high"; ctx.drawImage(image, 0, 0, width, height);
      blob = await canvasBlob(canvas, format, 0.72);
    }
  }
  const ext = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : format === "image/avif" ? "avif" : "webp";
  return { blob, width, height, outputName: safeName(file.name) + "-tuntas." + ext, targetMet: format !== "image/png" && blob.size <= requestedTarget };
}
function crc32(data: Uint8Array) {
  let crc = -1;
  for (const byte of data) { crc ^= byte; for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320); }
  return (crc ^ -1) >>> 0;
}
function makeZip(files: { name: string; blob: Blob }[]) {
  const enc = new TextEncoder(); const local: Uint8Array[] = []; const central: Uint8Array[] = []; let offset = 0;
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255]; const u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  return Promise.all(files.map(async (f) => ({ name: enc.encode(f.name), data: new Uint8Array(await f.blob.arrayBuffer()) }))).then(entries => {
    for (const entry of entries) {
      const crc = crc32(entry.data); const name = entry.name; const size = entry.data.length;
      const lh = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0), ...name]);
      local.push(lh, entry.data);
      const ch = new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...name]);
      central.push(ch); offset += lh.length + size;
    }
    const centralSize = central.reduce((n, part) => n + part.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(entries.length), ...u16(entries.length), ...u32(centralSize), ...u32(offset), ...u16(0)]);
    const parts = [...local, ...central, end];
    const totalSize = parts.reduce((total, part) => total + part.length, 0);
    const zipBytes = new Uint8Array(totalSize);
    let cursor = 0;
    for (const part of parts) {
      zipBytes.set(part, cursor);
      cursor += part.length;
    }
    return new Blob([zipBytes.buffer], { type: "application/zip" });
  });
}
function downloadBlob(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 2000); }

export default function ImageLab() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<Format>("image/webp");
  const [target, setTarget] = useState(500);
  const [quality, setQuality] = useState(84);
  const [maxWidth, setMaxWidth] = useState(2400);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const completed = items.filter(x => x.status === "done" && x.blob);
  const originalTotal = items.reduce((n, x) => n + x.file.size, 0);
  const outputTotal = completed.reduce((n, x) => n + (x.blob?.size || 0), 0);
  const saved = originalTotal ? Math.round((1 - outputTotal / originalTotal) * 100) : 0;
  const summary = useMemo(() => ({ done: completed.length, failed: items.filter(x => x.status === "error").length }), [items, completed.length]);

  function addFiles(list: FileList | File[]) {
    setError("");
    const accepted = Array.from(list).filter(f => ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(f.type));
    if (items.length + accepted.length > MAX_FILES) { setError("Maksimal 200 gambar dalam satu antrean."); return; }
    const invalid = Array.from(list).length - accepted.length;
    const next = accepted.filter(f => f.size <= MAX_FILE_SIZE).map((file, i) => ({ id: file.name + file.size + Date.now() + i, file, status: "waiting" as const }));
    setItems(prev => [...prev, ...next]);
    if (invalid) setError(invalid + " file dilewati. Gunakan JPG, PNG, WebP, atau AVIF maksimal 30 MB per file.");
  }
  async function runBatch() {
    if (!items.length || busy) return;
    setBusy(true); setError(""); setProgress(0);
    const queue = items.map(x => ({ ...x, status: "waiting" as const, blob: undefined, note: undefined }));
    setItems(queue);
    for (let i = 0; i < queue.length; i++) {
      const current = queue[i];
      setItems(prev => prev.map(x => x.id === current.id ? { ...x, status: "processing" } : x));
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      try {
        const result = await compress(current.file, format, target, quality, maxWidth);
        setItems(prev => prev.map(x => x.id === current.id ? { ...x, status: "done", blob: result.blob, outputName: current.file.name.replace(/\\.[^.]+$/, "") + "-tuntas." + (format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : format === "image/avif" ? "avif" : "webp"), width: result.width, height: result.height, note: result.targetMet ? "Target tercapai" : format === "image/png" ? "PNG: ukuran bergantung isi gambar" : "Target belum tercapai tanpa menurunkan kualitas lebih jauh" } : x));
      } catch (e) {
        setItems(prev => prev.map(x => x.id === current.id ? { ...x, status: "error", note: e instanceof Error ? e.message : "Gagal diproses" } : x));
      }
      setProgress(Math.round(((i + 1) / queue.length) * 100));
    }
    setBusy(false);
  }
  async function downloadZip() {
    if (!completed.length) return;
    const zip = await makeZip(completed.map(x => ({ name: x.outputName || safeName(x.file.name), blob: x.blob! })));
    downloadBlob(zip, "tuntas-image-lab.zip");
  }
  function removeItem(id: string) { if (!busy) setItems(prev => prev.filter(x => x.id !== id)); }
  function clearAll() { if (!busy) { setItems([]); setProgress(0); setError(""); if (inputRef.current) inputRef.current.value = ""; } }

  return <main className="container min-h-screen py-8 pb-16">
    <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
    <header className="mt-8 max-w-3xl"><p className="eyebrow">Image Lab · Batch Optimizer</p><h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Kompres banyak gambar. Sekali jalan.</h1><p className="mt-4 text-base leading-7 text-muted">Atur target ukuran, format, dan resolusi. Lihat hasil setiap gambar lalu unduh sekaligus dalam ZIP. Semua diproses lokal di browser—gambar tidak diunggah ke server.</p></header>
    <section className="mt-8 grid gap-5 lg:grid-cols-[.82fr_1.18fr]">
      <div className="surface rounded-3xl p-5 sm:p-7">
        <h2 className="text-lg font-extrabold">1. Masukkan gambar</h2>
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="mt-4 flex min-h-44 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/30 bg-brand/5 p-6 text-center hover:border-brand/70 disabled:opacity-50"><span className="text-4xl">▧</span><span className="mt-3 text-sm font-extrabold">Pilih banyak gambar</span><span className="mt-1 text-xs text-muted">JPG · PNG · WebP · AVIF · Maks. 200 file / 30 MB per file</span></button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={e => { if (e.target.files) addFiles(e.target.files); e.currentTarget.value = ""; }} />
        <div className="mt-3 flex gap-2"><button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-bold">Tambah gambar</button><button type="button" onClick={clearAll} disabled={busy || !items.length} className="rounded-full border border-ink/15 px-4 py-2 text-xs font-bold text-muted">Kosongkan</button></div>
        <h2 className="mt-7 text-lg font-extrabold">2. Atur kompresi</h2>
        <label className="mt-4 block text-sm font-bold">Target ukuran per gambar</label>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{[100, 200, 500, 800, 1000, 1500].map(v => <button key={v} type="button" onClick={() => setTarget(v)} className={`rounded-xl border px-3 py-3 text-sm font-extrabold ${target === v ? "border-brand bg-brand text-white" : "border-ink/10 bg-white hover:border-brand/50"}`}>{v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + " MB" : v + " KB"}</button>)}</div>
        <label className="mt-5 block text-sm font-bold">Format keluaran</label>
        <select value={format} onChange={e => setFormat(e.target.value as Format)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm"><option value="image/webp">WebP — rekomendasi website</option><option value="image/avif">AVIF — kompresi efisien (dukungan browser)</option><option value="image/jpeg">JPG — kompatibilitas luas</option><option value="image/png">PNG — tanpa kompresi lossy</option></select>
        <div className="mt-5 flex items-center justify-between text-sm font-bold"><label>Kualitas awal</label><span className="text-brand">{quality}%</span></div><input type="range" min="55" max="95" value={quality} onChange={e => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#176b50]" />
        <label className="mt-5 block text-sm font-bold">Lebar maksimum</label><select value={maxWidth} onChange={e => setMaxWidth(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm"><option value={1200}>1200 px — gambar konten</option><option value={1920}>1920 px — Full HD</option><option value={2400}>2400 px — kualitas tinggi</option><option value={3840}>3840 px — 4K</option><option value={10000}>Pertahankan resolusi asli</option></select>
        <button type="button" onClick={runBatch} disabled={!items.length || busy} className="mt-7 w-full rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white hover:bg-[#12573f] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Memproses " + progress + "%" : "Mulai kompres " + items.length + " gambar"}</button>
        {busy && <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand/10"><div className="h-full rounded-full bg-brand transition-all" style={{ width: progress + "%" }} /></div>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">{error}</p>}
        <p className="mt-4 text-xs leading-5 text-muted">Target adalah batas yang diupayakan, bukan janji. PNG dan gambar dengan detail kompleks mungkin tetap lebih besar. Sistem tidak akan memperbesar gambar atau memaksa kompresi ekstrem.</p>
      </div>
      <div className="surface min-w-0 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-extrabold">3. Hasil pemrosesan</h2><p className="mt-1 text-xs text-muted">{items.length} file · {summary.done} berhasil · {summary.failed} gagal</p></div>{completed.length > 0 && <button type="button" onClick={downloadZip} disabled={busy} className="rounded-full bg-ink px-4 py-2.5 text-xs font-extrabold text-white hover:bg-brand disabled:opacity-50">Unduh semua (ZIP)</button>}</div>
        {completed.length > 0 && <div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-xl bg-brand/5 p-3"><p className="text-[10px] font-bold text-muted">Ukuran asli</p><p className="mt-1 text-sm font-extrabold">{bytes(originalTotal)}</p></div><div className="rounded-xl bg-brand/5 p-3"><p className="text-[10px] font-bold text-muted">Hasil selesai</p><p className="mt-1 text-sm font-extrabold">{bytes(outputTotal)}</p></div><div className="rounded-xl bg-brand/5 p-3"><p className="text-[10px] font-bold text-muted">Perubahan</p><p className="mt-1 text-sm font-extrabold">{saved >= 0 ? saved + "% lebih kecil" : Math.abs(saved) + "% lebih besar"}</p></div></div>}
        {!items.length ? <div className="mt-5 flex min-h-72 items-center justify-center rounded-2xl bg-[#f0f4f0] p-6 text-center text-sm text-muted">Belum ada gambar. Pilih beberapa foto untuk memulai.</div> : <div className="mt-5 max-h-[720px] space-y-2 overflow-y-auto pr-1">{items.map(item => <article key={item.id} className="rounded-2xl border border-ink/10 bg-white/80 p-3"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0 flex-1"><p className="break-all text-sm font-bold">{item.file.name}</p><p className="mt-1 text-xs text-muted">{bytes(item.file.size)}{item.width ? " → " + item.width + " × " + item.height + " px" : ""}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.status === "done" ? "bg-green-50 text-green-800" : item.status === "error" ? "bg-red-50 text-red-700" : item.status === "processing" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{item.status === "done" ? "Selesai" : item.status === "error" ? "Gagal" : item.status === "processing" ? "Memproses" : "Menunggu"}</span></div>{item.blob && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-bold text-brand">{bytes(item.blob.size)} · {Math.round((1 - item.blob.size / item.file.size) * 100)}% perubahan</span><button type="button" onClick={() => downloadBlob(item.blob!, item.outputName || "gambar.webp")} className="font-extrabold text-brand hover:underline">Unduh file</button></div>}{item.note && <p className="mt-2 text-[11px] leading-5 text-muted">{item.note}</p>}{!busy && <button type="button" onClick={() => removeItem(item.id)} className="mt-2 text-[11px] font-bold text-muted hover:text-red-600">Hapus dari daftar</button>}</article>)}</div>}
        <div className="mt-5 space-y-2 text-xs leading-5 text-muted"><p><strong>Privasi:</strong> semua proses berlangsung di perangkat. File tidak dikirim ke server.</p><p><strong>Foto transparan:</strong> WebP/PNG/AVIF dapat mempertahankan transparansi; JPG mengubah area transparan menjadi putih.</p><p><strong>Catatan:</strong> kompresi lossy mengurangi sebagian data gambar. Simpan file asli untuk arsip.</p></div>
      </div>
    </section>
  </main>;
}
