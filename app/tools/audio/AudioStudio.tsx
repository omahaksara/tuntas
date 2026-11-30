"use client";

import { useEffect, useRef, useState } from "react";

const bands = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const presets: Record<string, number[]> = {
  Flat: [0,0,0,0,0,0,0,0,0,0],
  "Bass Boost": [6,5,4,2,0,0,0,0,1,2],
  Vocal: [-3,-2,0,2,4,4,3,1,0,-1],
  "Pop": [2,3,1,0,-1,1,2,3,3,2],
  "Rock": [4,3,1,-1,-2,1,3,4,4,3],
  "Jazz": [3,2,1,2,-1,-1,0,2,3,4],
  "Dangdut": [4,3,1,0,2,3,2,3,2,1],
};
type AudioGraph = { context: AudioContext; source: MediaElementAudioSourceNode; filters: BiquadFilterNode[]; analyser: AnalyserNode; gain: GainNode; pan: StereoPannerNode; compressor: DynamicsCompressorNode; recorderDestination: MediaStreamAudioDestinationNode };

export default function AudioStudio() {
  const [file, setFile] = useState<File | null>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [trackIndex, setTrackIndex] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [url, setUrl] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [remoteTitle, setRemoteTitle] = useState("");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [values, setValues] = useState<number[]>(presets.Flat);
  const [preset, setPreset] = useState("Flat");
  const [volume, setVolume] = useState(85);
  const [balance, setBalance] = useState(0);
  const [compressor, setCompressor] = useState(false);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("Pilih file audio untuk memulai.");
  const audioRef = useRef<HTMLAudioElement>(null);
  const graphRef = useRef<AudioGraph | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const urlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    graphRef.current?.context.close();
  }, []);

  useEffect(() => {
    let frame = 0;
    const canvas = canvasRef.current;
    const graph = graphRef.current;
    if (!canvas || !graph) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const data = new Uint8Array(graph.analyser.frequencyBinCount);
      graph.analyser.getByteFrequencyData(data);
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const bars = 64, step = Math.max(1, Math.floor(data.length / bars));
      const gap = 3, bw = (w - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i++) {
        const v = data[i * step] / 255;
        const bh = Math.max(3, v * h);
        const grad = ctx.createLinearGradient(0, h, 0, h - bh);
        grad.addColorStop(0, "#20b486"); grad.addColorStop(1, "#a6f2d5");
        ctx.fillStyle = grad;
        ctx.fillRect(i * (bw + gap), h - bh, bw, bh);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function loadTrack(next: File, index: number) {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const nextUrl = URL.createObjectURL(next);
    urlRef.current = nextUrl;
    setFile(next); setRemoteTitle(""); setTrackIndex(index); setUrl(nextUrl); setPlaying(false);
    setCurrentTime(0); setDuration(0);
    setMessage("Track siap. Tekan putar untuk mengaktifkan mixer.");
  }

  function loadRemoteAudio() {
    const raw = urlInput.trim();
    if (!raw) { setMessage("Tempel URL audio terlebih dahulu."); return; }
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Gunakan URL HTTP atau HTTPS.");
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
      if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
      setFile(null);
      setQueue([]);
      setTrackIndex(0);
      setRemoteTitle(parsed.pathname.split("/").filter(Boolean).pop() || parsed.hostname);
      setUrl(parsed.href);
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setMessage("URL dimuat. Jika server mengizinkan CORS dan formatnya didukung, audio bisa diproses oleh mixer.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "URL audio tidak valid.");
    }
  }

  function selectFiles(list: FileList | null) {
    if (!list?.length) return;
    const tracks = Array.from(list).filter(item => item.type.startsWith("audio/") || /\.(mp3|wav|flac|m4a|ogg|aac|opus)$/i.test(item.name));
    if (!tracks.length) { setMessage("Tidak ada file audio yang dikenali browser."); return; }
    const merged = [...queue, ...tracks.filter(incoming => !queue.some(existing => existing.name === incoming.name && existing.size === incoming.size && existing.lastModified === incoming.lastModified))];
    setQueue(merged);
    if (!queue.length) loadTrack(merged[0], 0);
    setMessage(tracks.length + " file ditambahkan. Playlist berisi " + merged.length + " track.");
  }

  function moveTrack(direction: number) {
    if (!queue.length) return;
    const resumeAfterChange = playing;
    let next = trackIndex + direction;
    if (shuffle && queue.length > 1 && direction > 0) {
      do { next = Math.floor(Math.random() * queue.length); } while (next === trackIndex);
    } else if (next >= queue.length) next = repeat ? 0 : queue.length - 1;
    else if (next < 0) next = repeat ? queue.length - 1 : 0;
    if (next === trackIndex) return;
    loadTrack(queue[next], next);
    if (resumeAfterChange) {
      window.setTimeout(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.playbackRate = speed;
        void audio.play().then(() => setPlaying(true)).catch(() => {
          setPlaying(false);
          setMessage("Track berubah, tetapi browser menolak melanjutkan pemutaran. Tekan Putar.");
        });
      }, 0);
    }
  }

  function handleEnded() {
    if (trackIndex < queue.length - 1 || repeat || shuffle) {
      const next = shuffle && queue.length > 1
        ? (() => { let n = trackIndex; while (n === trackIndex) n = Math.floor(Math.random() * queue.length); return n; })()
        : (trackIndex + 1) % queue.length;
      loadTrack(queue[next], next);
      window.setTimeout(() => { void audioRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }, 0);
    } else setPlaying(false);
  }

  async function ensureGraph() {
    const audio = audioRef.current;
    if (!audio || !url) return null;
    if (graphRef.current) {
      if (graphRef.current.context.state === "suspended") await graphRef.current.context.resume();
      return graphRef.current;
    }
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) throw new Error("Browser ini belum mendukung Web Audio API.");
    const context: AudioContext = new AudioContextClass();
    const source = context.createMediaElementSource(audio);
    const analyser = context.createAnalyser(); analyser.fftSize = 2048;
    const filters = bands.map((frequency, index) => {
      const filter = context.createBiquadFilter();
      filter.type = index === 0 ? "lowshelf" : index === bands.length - 1 ? "highshelf" : "peaking";
      filter.frequency.value = frequency; filter.Q.value = 1;
      filter.gain.value = values[index] || 0;
      return filter;
    });
    const compressorNode = context.createDynamicsCompressor();
    compressorNode.threshold.value = -18; compressorNode.knee.value = 18; compressorNode.ratio.value = compressor ? 3 : 1; compressorNode.attack.value = 0.01; compressorNode.release.value = 0.2;
    const gain = context.createGain(); gain.gain.value = volume / 100;
    const pan = context.createStereoPanner(); pan.pan.value = balance / 100;
    const recorderDestination = context.createMediaStreamDestination();
    let chain: AudioNode = source;
    for (const filter of filters) { chain.connect(filter); chain = filter; }
    chain.connect(compressorNode);
    compressorNode.connect(gain);
    gain.connect(pan);
    pan.connect(analyser); analyser.connect(context.destination);
    pan.connect(recorderDestination);
    graphRef.current = { context, source, filters, analyser, gain, pan, compressor: compressorNode, recorderDestination };
    return graphRef.current;
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  }

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !url) return;
    try {
      if (playing) { audio.pause(); setPlaying(false); return; }
      await ensureGraph();
      audio.playbackRate = speed;
      await audio.play(); setPlaying(true); setMessage("Audio berjalan melalui equalizer dan mixer.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Audio tidak dapat diputar."); }
  }

  function updateBand(index: number, value: number) {
    const next = [...values]; next[index] = value; setValues(next); setPreset("Custom");
    const filter = graphRef.current?.filters[index]; if (filter) filter.gain.setTargetAtTime(value, graphRef.current!.context.currentTime, 0.015);
  }
  function applyPreset(name: string) {
    const next = presets[name]; if (!next) return;
    setPreset(name); setValues(next);
    next.forEach((v, i) => { const g = graphRef.current; if (g) g.filters[i].gain.setTargetAtTime(v, g.context.currentTime, 0.015); });
  }
  function changeVolume(value: number) {
    setVolume(value); const g = graphRef.current;
    if (g) g.gain.gain.setTargetAtTime(value / 100, g.context.currentTime, 0.015);
  }
  function changeBalance(value: number) {
    setBalance(value); const g = graphRef.current;
    if (g) g.pan.pan.setTargetAtTime(value / 100, g.context.currentTime, 0.015);
  }
  function toggleCompressor(enabled: boolean) {
    setCompressor(enabled); const g = graphRef.current;
    if (g) g.compressor.ratio.setTargetAtTime(enabled ? 3 : 1, g.context.currentTime, 0.02);
  }
  function startRecording() {
    const g = graphRef.current;
    if (!g) { setMessage("Putar audio terlebih dahulu sebelum merekam hasil mixing."); return; }
    if (typeof MediaRecorder === "undefined") { setMessage("Perekaman hasil tidak didukung browser ini."); return; }
    const supported = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"].find(type => MediaRecorder.isTypeSupported(type));
    const mime = supported || "";
    chunksRef.current = [];
    try {
      const recorder = mime
        ? new MediaRecorder(g.recorderDestination.stream, { mimeType: mime })
        : new MediaRecorder(g.recorderDestination.stream);
      const outputType = recorder.mimeType || mime || "audio/webm";
      recorder.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onerror = () => {
        setRecording(false);
        setMessage("Perekaman gagal. Browser/perangkat mungkin tidak mendukung format rekaman ini.");
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: outputType });
        if (!blob.size) {
          setRecording(false);
          setMessage("Rekaman kosong. Pastikan audio sedang diputar lalu coba lagi.");
          return;
        }
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = outputType.includes("ogg") ? "tuntas-audio-mix.ogg" : "tuntas-audio-mix.webm";
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
        setRecording(false);
        setMessage("Hasil mixing berhasil diekspor. Format: " + outputType + ".");
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setMessage("Merekam keluaran mixer. Tekan berhenti untuk mengunduh.");
    } catch (error) {
      setRecording(false);
      setMessage(error instanceof Error ? "Tidak bisa memulai rekaman: " + error.message : "Browser gagal memulai perekaman.");
    }
  }

  return <main className="min-h-screen bg-[#080e12] px-3 py-5 text-slate-100 sm:px-6 sm:py-8">
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><a href="/tuntas/" className="text-xs font-bold tracking-[.22em] text-emerald-300">TUNTAS / AUDIO LAB</a><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Audio Studio <span className="text-emerald-300">Pro</span></h1><p className="mt-1 text-sm text-slate-400">Player · 10-band EQ · Mixer · Live Analyzer</p></div>
        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-200">LOCAL PROCESSING</span>
      </header>
      <section className="rounded-3xl border border-white/10 bg-[#111b22] p-4 shadow-2xl sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-[#07110d] hover:bg-emerald-300">＋ Tambah ke playlist<input className="sr-only" type="file" accept="audio/*,.mp3,.wav,.flac,.m4a,.ogg,.aac" multiple onChange={e => selectFiles(e.target.files)} /></label>
          <div className="min-w-0 flex-1 sm:px-3"><p className="truncate text-sm font-bold">{file?.name || remoteTitle || "Belum ada file dipilih"}</p><p className="text-xs text-slate-400">{file ? (file.size / 1024 / 1024).toFixed(2) + " MB · " + (file.type || "Audio") : remoteTitle ? "Audio dari URL online" : "MP3, WAV, M4A, OGG, FLAC (tergantung browser)"}</p></div>
          <button onClick={() => moveTrack(-1)} disabled={!queue.length} className="rounded-xl border border-white/15 px-3 py-3 text-sm disabled:opacity-30" aria-label="Track sebelumnya">|◀</button>
          <button onClick={togglePlayback} disabled={!url} className="rounded-xl border border-emerald-300/40 px-6 py-3 text-sm font-black text-emerald-200 disabled:opacity-40">{playing ? "Ⅱ Jeda" : "▶ Putar"}</button><button onClick={() => moveTrack(1)} disabled={!queue.length} className="rounded-xl border border-white/15 px-3 py-3 text-sm disabled:opacity-30" aria-label="Track berikutnya">▶|</button>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <input value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") loadRemoteAudio(); }} placeholder="Tempel URL langsung ke file MP3 / WAV / OGG..." aria-label="URL audio online" className="min-w-0 rounded-xl border border-white/10 bg-[#071015] px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500" />
          <button type="button" onClick={loadRemoteAudio} className="rounded-xl border border-emerald-300/30 px-4 py-3 text-sm font-bold text-emerald-200">Muat URL</button>
        </div>
        <p className="mt-2 text-[11px] leading-5 text-slate-500">Gunakan URL file audio langsung, bukan tautan halaman YouTube/Spotify. Server sumber harus mengizinkan CORS agar EQ dan rekaman dapat memproses audionya.</p>
        <audio crossOrigin="anonymous" ref={audioRef} src={url || undefined} onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)} onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)} onEnded={handleEnded} onError={() => setMessage("Browser tidak dapat membaca codec file ini. Coba MP3 atau WAV.")} className="hidden" />
        <div className="mt-4 flex items-center gap-3"><span className="w-10 text-right text-[11px] tabular-nums text-slate-400">{formatTime(currentTime)}</span><input aria-label="Posisi audio" className="min-w-0 flex-1 accent-emerald-400" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={e => { const value = Number(e.target.value); if (audioRef.current) audioRef.current.currentTime = value; setCurrentTime(value); }} disabled={!duration} /><span className="w-10 text-[11px] tabular-nums text-slate-400">{formatTime(duration)}</span><select aria-label="Kecepatan audio" value={speed} onChange={e => { const v = Number(e.target.value); setSpeed(v); if (audioRef.current) audioRef.current.playbackRate = v; }} className="rounded-lg border border-white/10 bg-[#071015] px-2 py-1.5 text-xs"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></div>
        {queue.length > 0 && <div className="mt-4 rounded-xl border border-white/10 bg-[#0a141a] p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold text-slate-300">Playlist · {queue.length} track</p><div className="flex gap-2"><button onClick={() => setShuffle(v => !v)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${shuffle ? "bg-emerald-400 text-[#07110d]" : "bg-white/10 text-slate-300"}`}>Acak {shuffle ? "ON" : "OFF"}</button><button onClick={() => setRepeat(v => !v)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${repeat ? "bg-emerald-400 text-[#07110d]" : "bg-white/10 text-slate-300"}`}>Ulang {repeat ? "ON" : "OFF"}</button></div></div>
          <div className="max-h-36 space-y-1 overflow-y-auto">{queue.map((track, index) => <button key={index + track.name} onClick={() => loadTrack(track, index)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs ${index === trackIndex ? "bg-emerald-400/15 text-emerald-200" : "text-slate-400 hover:bg-white/5"}`}><span className="min-w-0 truncate">{index + 1}. {track.name}</span><span className="shrink-0">{index === trackIndex ? "NOW PLAYING" : (track.size / 1024 / 1024).toFixed(1) + " MB"}</span></button>)}</div>
        </div>}
        <canvas ref={canvasRef} width="900" height="140" className="mt-5 h-28 w-full rounded-xl bg-[#071015]" />
        <p className="mt-2 min-h-5 text-xs text-emerald-200" aria-live="polite">{message}</p>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_.8fr]">
        <section className="rounded-3xl border border-white/10 bg-[#111b22] p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">10-Band Equalizer</h2><p className="text-xs text-slate-400">Rentang -12 dB sampai +12 dB</p></div><select value={preset} onChange={e => applyPreset(e.target.value)} className="rounded-xl border border-white/10 bg-[#071015] px-3 py-2 text-sm">{Object.keys(presets).map(p => <option key={p}>{p}</option>)}<option value="Custom">Custom</option></select></div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-3">
            {bands.map((band, i) => <label key={band} className="flex min-w-0 flex-col items-center gap-2"><span className="text-[10px] font-bold text-emerald-200">{values[i] > 0 ? "+" : ""}{values[i]} dB</span><input aria-label={band + " Hz"} type="range" min="-12" max="12" step="1" value={values[i]} onChange={e => updateBand(i, Number(e.target.value))} className="h-32 w-5 cursor-pointer accent-emerald-400 sm:h-40" style={{ writingMode: "vertical-lr", direction: "rtl" }} /><span className="text-[10px] text-slate-400">{band >= 1000 ? band / 1000 + "k" : band}</span></label>)}
          </div>
          <div className="mt-5 flex justify-between border-t border-white/10 pt-3 text-[10px] text-slate-500"><span>LOW</span><span>MID</span><span>HIGH</span></div>
        </section>
        <section className="rounded-3xl border border-white/10 bg-[#111b22] p-4 sm:p-6">
          <h2 className="text-lg font-black">Mixer Control</h2><p className="mb-6 text-xs text-slate-400">Kontrol master output stereo</p>
          <label className="mb-6 block"><span className="mb-2 flex justify-between text-sm"><span>Master volume</span><b className="text-emerald-200">{volume}%</b></span><input className="w-full accent-emerald-400" type="range" min="0" max="100" value={volume} onChange={e => changeVolume(Number(e.target.value))} /></label>
          <label className="mb-6 block"><span className="mb-2 flex justify-between text-sm"><span>Stereo balance</span><b className="text-emerald-200">{balance === 0 ? "Center" : balance < 0 ? "L " + Math.abs(balance) : "R " + balance}</b></span><input className="w-full accent-emerald-400" type="range" min="-100" max="100" value={balance} onChange={e => changeBalance(Number(e.target.value))} /><span className="mt-1 flex justify-between text-[10px] text-slate-500"><span>LEFT</span><span>CENTER</span><span>RIGHT</span></span></label>
          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0a141a] p-3"><span><b className="block text-sm">Compressor</b><small className="text-xs text-slate-400">Kendalikan dinamika output</small></span><input type="checkbox" checked={compressor} onChange={e => toggleCompressor(e.target.checked)} className="h-5 w-5 accent-emerald-400" /></label>
          <div className="mt-4 rounded-xl bg-[#0a141a] p-3"><p className="text-xs font-bold text-slate-300">Export hasil mixer</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Rekam audio yang sedang diputar dengan EQ dan master control, lalu unduh WebM/Opus.</p><button onClick={recording ? () => recorderRef.current?.stop() : startRecording} disabled={!file} className="mt-3 w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-[#07110d] disabled:opacity-40">{recording ? "■ Berhenti & unduh" : "● Rekam output"}</button></div>
        </section>
      </div>
      <footer className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4 text-xs leading-6 text-amber-100/80"><b className="text-amber-200">Batasan versi awal:</b> audio diproses di browser dan tidak diunggah. Dukungan format bergantung browser/perangkat. Playlist mendukung beberapa file secara berurutan; mixing simultan multi-track dan ekspor WAV/MP3 belum tersedia. Ekspor mixer saat ini WebM/Opus. Ini pemroses playback, bukan alat mastering atau pengganti mixer/DSP hardware. Gunakan volume aman untuk telinga dan speaker.</footer>
      <div className="mt-5 text-center text-xs text-slate-600"><a href="/tuntas/" className="hover:text-emerald-300">← Kembali ke TUNTAS</a></div>
    </div>
  </main>;
}
