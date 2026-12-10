"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MODEL_URL = "https://raw.githubusercontent.com/ARBO-TEAM/arbotts-demo/eaaf9f4066f1ef2892b78382d1e63a56fd9cbee9/models/arbo_paradee_8m.onnx";
const VOCAB_URL = "/tuntas/arbo-engine/vocab.json";
const ORT_URL = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.all.min.js";
const ORT_WASM_URL = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
const MAX_TEXT = 12000;
const EXAMPLES = {
  berita: "Selamat pagi. Berikut informasi hari ini. Pemerintah daerah terus meningkatkan layanan publik agar masyarakat dapat memperoleh informasi dengan lebih cepat, mudah, dan transparan.",
  buku: "Ada buku yang tidak benar-benar selesai ketika halaman terakhir ditutup. Kadang, satu kalimat justru tinggal lebih lama di kepala, menemani kita memahami hal-hal yang sebelumnya sulit dijelaskan.",
  edukasi: "Belajar bukan sekadar menghafal jawaban. Belajar adalah proses memahami, mencoba, melakukan kesalahan, lalu menemukan cara yang lebih baik.",
};
type ExampleKey = keyof typeof EXAMPLES;
type EngineModules = {
  textToParadeeTokens: (text: string, vocab: Record<string, number>, lang: string) => { ipa: string; inputIds: BigInt64Array; tokens: number[]; lang: string };
  SPEAKERS: Record<string, { name: string; persona: string; description: string; dsp: Record<string, number> }>;
  applyAcousticDsp: (samples: Float32Array, sampleRate: number, recipe: Record<string, number>) => Promise<Float32Array>;
  peakNormalize: (samples: Float32Array, target?: number) => Float32Array;
  encodeWav: (samples: Float32Array, sampleRate: number) => Blob;
};
type OrtSession = { run: (feeds: Record<string, unknown>) => Promise<{ waveform: { data: Float32Array } }> };
type OrtRuntime = {
  env: { wasm: { numThreads: number; simd: boolean; wasmPaths: string } };
  Tensor: new (type: string, data: BigInt64Array | Float32Array, dims: number[]) => unknown;
  InferenceSession: { create: (model: ArrayBuffer, options: Record<string, unknown>) => Promise<OrtSession> };
};

function splitForSynthesis(input: string, max = 280) {
  const normalized = input.replace(/\r/g, "").trim();
  const sentences = normalized.match(/[^.!?\n]+[.!?]?|\n+/g) || [];
  const chunks: string[] = [];
  let current = "";
  const pushLong = (sentence: string) => {
    const words = sentence.trim().split(/\s+/);
    let part = "";
    for (const word of words) {
      if (part && (part + " " + word).length > max) {
        chunks.push(part);
        part = word;
      } else part = part ? part + " " + word : word;
    }
    if (part) chunks.push(part);
  };
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (sentence.length > max) {
      if (current) { chunks.push(current); current = ""; }
      pushLong(sentence);
      continue;
    }
    if (current && (current + " " + sentence).length > max) {
      chunks.push(current);
      current = sentence;
    } else current = current ? current + " " + sentence : sentence;
  }
  if (current) chunks.push(current);
  return chunks;
}

function openModelDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("TUNTAS_ArboTTS_v1", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("models")) request.result.createObjectStore("models");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readCachedModel(): Promise<ArrayBuffer | null> {
  try {
    const db = await openModelDb();
    return await new Promise((resolve) => {
      const request = db.transaction("models", "readonly").objectStore("models").get("paradee-8m-eaaf9f4");
      request.onsuccess = () => resolve(request.result instanceof ArrayBuffer ? request.result : null);
      request.onerror = () => resolve(null);
    });
  } catch { return null; }
}

async function cacheModel(buffer: ArrayBuffer) {
  try {
    const db = await openModelDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction("models", "readwrite");
      tx.objectStore("models").put(buffer, "paradee-8m-eaaf9f4");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* synthesis remains available for this session */ }
}

async function loadOrt(): Promise<OrtRuntime> {
  const firstRuntime = (window as any).ort as OrtRuntime | undefined;
  if (firstRuntime) return firstRuntime;
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-arbo-ort="true"]');
    if (existing) {
      if ((window as any).ort) return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Gagal memuat ONNX Runtime Web.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = ORT_URL;
    script.async = true;
    script.dataset.arboOrt = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Tidak dapat mengunduh ONNX Runtime Web. Periksa koneksi internet."));
    document.head.appendChild(script);
  });
  const runtime = (window as any).ort as OrtRuntime | undefined;
  if (!runtime) throw new Error("ONNX Runtime Web tidak tersedia setelah dimuat.");
  runtime.env.wasm.wasmPaths = ORT_WASM_URL;
  runtime.env.wasm.simd = true;
  runtime.env.wasm.numThreads = 1; // GitHub Pages tidak dapat mengatur COOP/COEP untuk SharedArrayBuffer.
  return runtime;
}

async function downloadModel(onProgress: (pct: number) => void): Promise<ArrayBuffer> {
  const cached = await readCachedModel();
  if (cached) {
    onProgress(100);
    return cached;
  }
  const response = await fetch(MODEL_URL);
  if (!response.ok) throw new Error("Gagal mengambil model ArboTTS (HTTP " + response.status + ").");
  const total = Number(response.headers.get("content-length")) || 9037971;
  if (!response.body) {
    const buffer = await response.arrayBuffer();
    onProgress(100);
    await cacheModel(buffer);
    return buffer;
  }
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    onProgress(Math.min(100, Math.round((loaded / total) * 100)));
  }
  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  const buffer = bytes.buffer;
  await cacheModel(buffer);
  return buffer;
}

export default function VoiceStudio() {
  const [text, setText] = useState(EXAMPLES.berita);
  const [example, setExample] = useState<ExampleKey>("berita");
  const [speaker, setSpeaker] = useState("arbo");
  const [language, setLanguage] = useState("id");
  const [speed, setSpeed] = useState(0.85);
  const [status, setStatus] = useState("Mesin akan dimuat otomatis saat pertama kali menekan Generate.");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioName, setAudioName] = useState("tuntas-arbotts.wav");
  const [duration, setDuration] = useState(0);
  const [chunkCount, setChunkCount] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const sessionRef = useRef<OrtSession | null>(null);
  const engineRef = useRef<EngineModules | null>(null);
  const vocabRef = useRef<Record<string, number> | null>(null);
  const audioRef = useRef<HTMLElement | null>(null);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  const ensureEngine = useCallback(async () => {
    if (sessionRef.current && engineRef.current && vocabRef.current) return;
    setStatus("Memuat modul pengucapan ArboTTS…");
    const base = "/tuntas/arbo-engine/";
    const [g2p, dsp, wav, vocabResponse] = await Promise.all([
      import(/* webpackIgnore: true */ base + "g2p.js"),
      import(/* webpackIgnore: true */ base + "dsp.js"),
      import(/* webpackIgnore: true */ base + "wav.js"),
      fetch(VOCAB_URL),
    ]);
    if (!vocabResponse.ok) throw new Error("Konfigurasi fonem ArboTTS tidak dapat dimuat.");
    const vocab = await vocabResponse.json() as Record<string, number>;
    const runtime = await loadOrt();
    setStatus("Memeriksa model di penyimpanan browser…");
    const model = await downloadModel((pct) => {
      setProgress(pct);
      setStatus(pct >= 100 ? "Model tersedia. Menyiapkan mesin…" : "Mengunduh model neural: " + pct + "%");
    });
    setStatus("Mengaktifkan mesin neural WebAssembly…");
    const session = await runtime.InferenceSession.create(model, {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "all",
    });
    engineRef.current = {
      textToParadeeTokens: g2p.textToParadeeTokens,
      SPEAKERS: dsp.SPEAKERS,
      applyAcousticDsp: dsp.applyAcousticDsp,
      peakNormalize: dsp.peakNormalize,
      encodeWav: wav.encodeWav,
    };
    vocabRef.current = vocab;
    sessionRef.current = session;
    setStatus("Mesin ArboTTS siap. Teks diproses langsung di perangkat.");
    setProgress(100);
  }, []);

  async function generate() {
    if (!text.trim()) { setStatus("Masukkan teks terlebih dahulu."); return; }
    if (text.length > MAX_TEXT) { setStatus("Teks melewati batas " + MAX_TEXT.toLocaleString("id-ID") + " karakter."); return; }
    setBusy(true);
    setProgress(0);
    try {
      await ensureEngine();
      const engine = engineRef.current!;
      const runtime = (window as any).ort as OrtRuntime;
      const voice = engine.SPEAKERS[speaker] || engine.SPEAKERS.arbo;
      const chunks = splitForSynthesis(text);
      if (!chunks.length) throw new Error("Teks tidak memiliki kalimat yang dapat disintesis.");
      setChunkCount(chunks.length);
      const audioParts: Float32Array[] = [];
      let totalSamples = 0;
      for (let index = 0; index < chunks.length; index++) {
        setStatus("Membuat suara bagian " + (index + 1) + " dari " + chunks.length + "…");
        const encoded = engine.textToParadeeTokens(chunks[index], vocabRef.current!, language);
        if (!encoded.tokens.length) continue;
        const feeds = {
          input_ids: new runtime.Tensor("int64", encoded.inputIds, [1, encoded.inputIds.length]),
          speed: new runtime.Tensor("float32", new Float32Array([speed]), [1]),
        };
        const result = await sessionRef.current!.run(feeds);
        const rawPcm = new Float32Array(result.waveform.data);
        const filteredPcm = await engine.applyAcousticDsp(rawPcm, 24000, voice.dsp);
        const normalizedPcm = engine.peakNormalize(filteredPcm, 0.95);
        const pcm = new Float32Array(normalizedPcm);
        audioParts.push(pcm);
        totalSamples += pcm.length;
        setProgress(Math.round(((index + 1) / chunks.length) * 100));
      }
      if (!audioParts.length) throw new Error("Tidak ada fonem yang dapat diubah menjadi suara.");
      totalSamples += Math.max(0, audioParts.length - 1) * Math.round(24000 * 0.22);
      const combined = new Float32Array(totalSamples);
      let cursor = 0;
      audioParts.forEach((part, index) => {
        combined.set(part, cursor);
        cursor += part.length;
        if (index < audioParts.length - 1) cursor += Math.round(24000 * 0.22);
      });
      const wavBlob = engine.encodeWav(combined, 24000);
      const nextUrl = URL.createObjectURL(wavBlob);
      setAudioUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return nextUrl; });
      const safeSpeaker = voice.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      setAudioName("tuntas-" + safeSpeaker + "-" + Date.now() + ".wav");
      setDuration(combined.length / 24000);
      setStatus("Selesai. Audio WAV sudah dibuat di perangkatmu.");
      window.setTimeout(() => audioRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
      setStatus("Gagal: " + message);
    } finally {
      setBusy(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Teks berhasil disalin.");
    } catch {
      setCopyStatus("Salin manual: tekan lama teks lalu pilih Salin.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-3 py-5 text-[#17221e] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <a href="/tuntas/" className="text-xs font-extrabold tracking-[.16em] text-[#176b50]">← KEMBALI KE TUNTAS</a>
        <header className="mt-5 rounded-3xl bg-[#10251c] p-5 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">TUNTAS · CREATOR STUDIO</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Teks jadi <span className="text-emerald-300">suara.</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">Mesin neural ArboTTS berjalan langsung di browser. Tulis naskah, pilih karakter suara, tekan Generate, lalu dengarkan dan unduh WAV tanpa pindah situs.</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/75">
            <span className="rounded-full bg-white/10 px-3 py-2">Model awal ±9 MB</span>
            <span className="rounded-full bg-white/10 px-3 py-2">Bahasa Indonesia & Inggris</span>
            <span className="rounded-full bg-white/10 px-3 py-2">WAV 24 kHz</span>
            <span className="rounded-full bg-white/10 px-3 py-2">Lokal di perangkat</span>
          </div>
        </header>

        <section className="mt-4 rounded-2xl border border-[#176b50]/15 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">1. Tulis naskah</h2>
            <span className="text-xs text-slate-500">{text.length.toLocaleString("id-ID")} / {MAX_TEXT.toLocaleString("id-ID")} karakter</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([["berita","Berita"],["buku","Cerita buku"],["edukasi","Edukasi"]] as [ExampleKey,string][]).map(([key,label]) => (
              <button key={key} type="button" onClick={() => { setExample(key); setText(EXAMPLES[key]); setCopyStatus(""); }} aria-pressed={example === key} className={"min-h-11 rounded-xl border px-2 py-2 text-xs font-bold sm:text-sm " + (example === key ? "border-[#176b50] bg-emerald-50 text-[#14563f]" : "border-slate-200 bg-white text-slate-600")}>{label}</button>
            ))}
          </div>
          <textarea value={text} onChange={(event) => { setText(event.target.value); setCopyStatus(""); }} maxLength={MAX_TEXT} rows={8} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-base leading-7 outline-none focus:border-[#176b50] focus:ring-2 focus:ring-emerald-100" placeholder="Tulis atau tempel naskah di sini…" />
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={copyText} className="min-h-10 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">Salin teks</button>
            <button type="button" onClick={() => setText("")} className="min-h-10 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">Bersihkan</button>
          </div>
          {copyStatus && <p role="status" className="mt-2 text-xs text-emerald-800">{copyStatus}</p>}
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-extrabold">2. Pilih preset karakter</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">Kelima preset memakai satu model neural dasar. Perbedaan karakter dibuat melalui pengolahan audio seperti pitch dan EQ, bukan lima model suara yang berbeda.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {Object.entries({
              arbo: "Penyiar berita formal dan tegas",
              bimo: "Bariton berat untuk dokumenter",
              dimas: "Pria muda, kasual dan energik",
              danu: "Narator tenang untuk cerita dan buku",
              bayu: "Penyiar radio dinamis",
            }).map(([key, description]) => (
              <button key={key} type="button" onClick={() => setSpeaker(key)} aria-pressed={speaker === key} className={"rounded-xl border p-3 text-left " + (speaker === key ? "border-[#176b50] bg-emerald-50 ring-1 ring-[#176b50]" : "border-slate-200 bg-white")}>
                <span className="block text-sm font-extrabold">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                <span className="mt-1 block text-xs leading-5 text-slate-600">{description}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold">Bahasa pengucapan</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setLanguage("id")} aria-pressed={language === "id"} className={"min-h-11 rounded-lg border text-sm font-bold " + (language === "id" ? "border-[#176b50] bg-emerald-50 text-[#14563f]" : "border-slate-200")}>Indonesia</button>
                <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} className={"min-h-11 rounded-lg border text-sm font-bold " + (language === "en" ? "border-[#176b50] bg-emerald-50 text-[#14563f]" : "border-slate-200")}>English</button>
              </div>
            </div>
            <div>
              <label htmlFor="arbo-speed" className="flex justify-between text-sm font-bold"><span>Kecepatan bicara</span><span>{speed.toFixed(2)}×</span></label>
              <input id="arbo-speed" type="range" min="0.5" max="1.5" step="0.05" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="mt-4 w-full accent-[#176b50]" />
              <div className="flex justify-between text-xs text-slate-500"><span>Pelan</span><span>Cepat</span></div>
            </div>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-extrabold">3. Generate audio</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Pertama kali, browser mengunduh model sekitar 9 MB. Pemakaian berikutnya mencoba memakai cache perangkat. Teks panjang otomatis dibagi menjadi beberapa bagian agar lebih aman untuk memori HP.</p>
          <button type="button" onClick={generate} disabled={busy || !text.trim()} className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#176b50] px-5 py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? "Memproses suara…" : "▶ Generate suara"}
          </button>
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold"><span>Status mesin</span><span>{progress}%</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#176b50] transition-all" style={{ width: progress + "%" }} /></div>
            <p role="status" aria-live="polite" className="mt-2 text-sm leading-6 text-slate-700">{status}</p>
          </div>
        </section>

        {audioUrl && (
          <section ref={audioRef} className="mt-4 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-extrabold">4. Dengarkan dan unduh</h2>
            <p className="mt-1 text-sm text-slate-600">{duration.toFixed(1)} detik · {chunkCount} bagian · WAV mono 24 kHz</p>
            <audio controls preload="metadata" src={audioUrl} className="mt-4 w-full">Browser tidak mendukung pemutar audio.</audio>
            <a href={audioUrl} download={audioName} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#10251c] px-5 py-3 text-sm font-extrabold text-white">⬇ Unduh audio WAV</a>
          </section>
        )}

        <section className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          <strong>Catatan penggunaan:</strong> sintesis berjalan di HP atau komputer, bukan di server TUNTAS. Kualitas dan kecepatan bergantung pada kemampuan perangkat. Model diambil dari repositori resmi ArboTTS; runtime ONNX Web dimuat dari jsDelivr. Tidak ada API berbayar atau akun yang diperlukan.
        </section>
        <footer className="mt-5 border-t border-slate-200 pt-4 text-xs leading-6 text-slate-500">
          Mesin browser: <a className="font-bold text-[#176b50] underline" href="https://github.com/ARBO-TEAM/arbotts-demo" target="_blank" rel="noopener noreferrer">ARBO-TEAM/arbotts-demo</a> ·
          <a className="ml-1 font-bold text-[#176b50] underline" href="https://github.com/ARBO-TEAM/arboTTS" target="_blank" rel="noopener noreferrer">Proyek ArboTTS</a>.
          Kode engine yang disertakan mengikuti atribusi dan lisensi MIT ArboTTS. Model ONNX dan ONNX Runtime Web dimuat dari sumber masing-masing.
        </footer>
      </div>
    </main>
  );
}
