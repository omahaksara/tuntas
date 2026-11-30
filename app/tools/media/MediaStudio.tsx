"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "mp3" | "compress" | "mp4" | "webm" | "trim";
type FFmpegInstance = {
  load: (options: { coreURL: string; wasmURL: string }) => Promise<void>;
  on: (event: "log" | "progress", callback: (event: any) => void) => void;
  writeFile: (name: string, data: Uint8Array) => Promise<void>;
  exec: (args: string[]) => Promise<number>;
  readFile: (name: string) => Promise<Uint8Array | string>;
  deleteFile: (name: string) => Promise<void>;
  terminate: () => void;
};

const CORE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";
const formatBytes = (n: number) => n < 1024 * 1024 ? (n / 1024).toFixed(0) + " KB" : (n / 1024 / 1024).toFixed(2) + " MB";
const safeName = (name: string) => name.replace(/\\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 48) || "media";
const seconds = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

export default function MediaStudio() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("mp3");
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("15");
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ url: string; name: string; size: number; type: string } | null>(null);
  const ffmpegRef = useRef<FFmpegInstance | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    ffmpegRef.current?.terminate();
  }, []);

  function chooseFile(next: File | null) {
    setFile(next);
    setError("");
    setStatus("");
    setProgress(0);
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResult(null);
  }

  async function loadEngine() {
    if (loaded || loading) return;
    setLoading(true);
    setError("");
    setStatus("Memuat mesin FFmpeg. Unduhan awal sekitar 31 MB.");
    try {
      // @ts-expect-error FFmpeg is loaded lazily from its pinned browser ESM distribution.
      const remote = await import(/* webpackIgnore: true */ "https://esm.sh/@ffmpeg/ffmpeg@0.12.10");
      const engine = new remote.FFmpeg() as FFmpegInstance;
      engine.on("log", ({ message }) => {
        if (message && /error|invalid|failed/i.test(message)) setStatus(message.slice(0, 180));
      });
      engine.on("progress", ({ progress: value }) => setProgress(Math.max(0, Math.min(100, Math.round(value * 100)))));
      await engine.load({
        coreURL: await toBlobURL(`${CORE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${CORE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      ffmpegRef.current = engine;
      setLoaded(true);
      setStatus("Mesin siap. File diproses langsung di perangkat.");
    } catch (e) {
      setError("Mesin gagal dimuat. Periksa koneksi internet lalu coba lagi. Jika memakai browser bawaan aplikasi, coba Chrome.");
      setStatus(String(e).slice(0, 220));
    } finally {
      setLoading(false);
    }
  }

  async function toBlobURL(url: string, mime: string) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Gagal mengambil mesin FFmpeg");
    return URL.createObjectURL(new Blob([await response.arrayBuffer()], { type: mime }));
  }

  async function processFile() {
    if (!file || !ffmpegRef.current || busy) return;
    setBusy(true);
    setError("");
    setProgress(0);
    setStatus("Menyiapkan file...");
    const engine = ffmpegRef.current;
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const input = `input.${ext}`;
    const base = safeName(file.name);
    let output = "";
    let mime = "application/octet-stream";
    try {
      await engine.writeFile(input, new Uint8Array(await file.arrayBuffer()));
      let args: string[] = [];
      if (mode === "mp3") {
        output = `${base}.mp3`; mime = "audio/mpeg";
        args = ["-i", input, "-vn", "-c:a", "libmp3lame", "-b:a", "192k", output];
      } else if (mode === "compress") {
        output = `${base}-compressed.mp4`; mime = "video/mp4";
        args = ["-i", input, "-vf", "scale=w='min(1280,iw)':h=-2", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "28", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", output];
      } else if (mode === "mp4") {
        output = `${base}.mp4`; mime = "video/mp4";
        args = ["-i", input, "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", output];
      } else if (mode === "webm") {
        output = `${base}.webm`; mime = "video/webm";
        args = ["-i", input, "-c:v", "libvpx", "-crf", "30", "-b:v", "0", "-c:a", "libvorbis", output];
      } else {
        const from = seconds(start);
        const to = seconds(end);
        if (to <= from) throw new Error("Waktu akhir harus lebih besar dari waktu mulai.");
        output = `${base}-potong.mp4`; mime = "video/mp4";
        args = ["-ss", String(from), "-i", input, "-t", String(to - from), "-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-c:a", "aac", "-movflags", "+faststart", output];
      }
      setStatus("Memproses media. Jangan tutup halaman...");
      const code = await engine.exec(args);
      if (code !== 0) throw new Error("FFmpeg tidak dapat memproses format atau codec file ini.");
      const data = await engine.readFile(output);
      if (typeof data === "string") throw new Error("Hasil file tidak dapat dibaca.");
      const blob = new Blob([new Uint8Array(data).buffer as ArrayBuffer], { type: mime });
      const url = URL.createObjectURL(blob);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = url;
      setResult({ url, name: output, size: blob.size, type: mime });
      setStatus("Selesai. Hasil siap diunduh.");
      await engine.deleteFile(input).catch(() => undefined);
      await engine.deleteFile(output).catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Proses gagal. Coba file atau format lain.");
      setStatus("Proses belum berhasil.");
    } finally {
      setBusy(false);
    }
  }

  const isVideo = !!file && (file.type.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(file.name));
  const isAudio = !!file && (file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name));

  return (
    <main className="container min-h-screen py-8 pb-16">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Media Studio · Audio & Video</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Olah media tanpa aplikasi tambahan.</h1>
        <p className="mt-4 text-base leading-7 text-muted">Konversi video ke MP3, perkecil video, ubah format, dan potong klip. File diproses di browser perangkat kamu, bukan diunggah ke server TUNTAS.</p>
      </header>

      <section className="surface mt-8 rounded-3xl p-5 sm:p-8">
        <h2 className="text-lg font-extrabold">1. Pilih file dari perangkat</h2>
        <label className="mt-4 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center hover:border-brand/60">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl font-black text-brand shadow-sm">↥</span>
          <span className="mt-3 text-sm font-extrabold">{file ? "Pilih file lain" : "Ketuk untuk memilih audio atau video"}</span>
          <span className="mt-1 text-xs text-muted">MP4 · MOV · WebM · MKV · MP3 · WAV · M4A · AAC</span>
          <input type="file" accept="video/*,audio/*,.mkv,.avi,.m4v,.flac" className="sr-only" onChange={e => chooseFile(e.target.files?.[0] ?? null)} />
        </label>
        {file && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-white/80 p-3"><div className="min-w-0"><p className="break-all text-sm font-bold">{file.name}</p><p className="mt-1 text-xs text-muted">{formatBytes(file.size)} · {file.type || "Format tidak terdeteksi"}</p></div><button onClick={() => chooseFile(null)} className="rounded-full border border-ink/15 px-3 py-2 text-xs font-bold">Hapus</button></div>}
      </section>

      <section className="surface mt-4 rounded-3xl p-5 sm:p-8">
        <h2 className="text-lg font-extrabold">2. Pilih pekerjaan</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {([
            ["mp3", "Video → MP3", "Ambil audio dari video atau ubah audio ke MP3."],
            ["compress", "Kompres video", "Encode ulang MP4, batas lebar 1280 px."],
            ["mp4", "Konversi ke MP4", "Buat video H.264 + audio AAC."],
            ["webm", "Konversi ke WebM", "Buat video WebM."],
            ["trim", "Potong video", "Ambil bagian video berdasarkan waktu."],
          ] as [Mode, string, string][]).map(([value, title, desc]) => <button key={value} onClick={() => setMode(value)} className={`rounded-2xl border p-4 text-left transition ${mode === value ? "border-brand bg-brand/5 ring-1 ring-brand/20" : "border-ink/10 bg-white/70 hover:border-brand/30"}`}><span className="text-sm font-extrabold">{title}</span><span className="mt-1 block text-xs leading-5 text-muted">{desc}</span></button>)}
        </div>
        {mode === "trim" && <div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs font-bold text-muted">Mulai (detik)<input type="number" min="0" step="0.1" value={start} onChange={e => setStart(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label><label className="text-xs font-bold text-muted">Akhir (detik)<input type="number" min="0.1" step="0.1" value={end} onChange={e => setEnd(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm text-ink" /></label></div>}
        {file && ((mode === "mp3" && !isVideo && !isAudio) || (mode !== "mp3" && !isVideo)) && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Pilih file audio atau video yang sesuai dengan pekerjaan ini.</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!loaded ? <button disabled={loading} onClick={loadEngine} className="rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50">{loading ? "Memuat mesin..." : "Muat mesin media (~31 MB)"}</button> : <span className="rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-800">Mesin siap</span>}
          <button disabled={!file || !loaded || busy || (mode !== "mp3" && !isVideo) || (mode === "mp3" && !isVideo && !isAudio)} onClick={processFile} className="rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Sedang memproses..." : "Mulai proses"}</button>
        </div>
        {(loading || busy || status) && <div className="mt-4 rounded-xl bg-brand/5 p-3"><p className="text-xs leading-5 text-muted">{status}</p>{(loading || busy) && <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${loading ? 35 : progress}%` }} /></div>}</div>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {result && <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4"><p className="text-sm font-extrabold text-green-900">Hasil selesai</p><p className="mt-1 break-all text-xs text-green-800">{result.name} · {formatBytes(result.size)}</p><a href={result.url} download={result.name} className="mt-3 inline-flex rounded-full bg-green-800 px-5 py-3 text-sm font-extrabold text-white">Unduh hasil →</a></div>}
      </section>

      <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950">
        <strong>Catatan penting:</strong> mesin FFmpeg perlu diunduh sekali (sekitar 31 MB) dan proses berat bisa lambat atau kehabisan memori di HP. Video besar lebih cocok diproses di komputer. Kompresi tidak selalu membuat file lebih kecil, terutama jika sumbernya sudah efisien. Gunakan hanya file yang kamu miliki atau berhak olah. Modul ini tidak mengunduh video dari tautan YouTube.
      </section>
    </main>
  );
}
