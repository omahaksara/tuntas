"use client";

import { useEffect, useMemo, useState } from "react";

type VoiceOption = { name: string; lang: string; voice: SpeechSynthesisVoice };

export default function VoiceStudio() {
  const [text, setText] = useState("Halo, selamat datang di TUNTAS Voice Studio. Ubah naskahmu menjadi narasi audio dengan lebih praktis.");
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [previewing, setPreviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Pratinjau menggunakan suara yang tersedia di perangkat. Ekspor WAV membutuhkan mesin Laras yang dikonfigurasi.");
  const [audioUrl, setAudioUrl] = useState("");
  const [ttsEndpoint, setTtsEndpoint] = useState("");
  const [audioName, setAudioName] = useState("tuntas-voiceover.wav");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => {
      const available = window.speechSynthesis.getVoices().map(voice => ({ name: voice.name, lang: voice.lang, voice }));
      setVoices(available);
      const preferred = available.find(v => v.lang.toLowerCase().startsWith("id")) || available[0];
      if (preferred && !voiceName) setVoiceName(preferred.name);
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [voiceName]);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  const selectedVoice = useMemo(() => voices.find(v => v.name === voiceName)?.voice, [voices, voiceName]);
  const words = text.trim() ? text.trim().split(/\\s+/).length : 0;

  function preview() {
    if (!text.trim()) { setMessage("Masukkan naskah terlebih dahulu."); return; }
    if (!("speechSynthesis" in window)) { setMessage("Browser ini tidak mendukung pratinjau suara."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedVoice?.lang || "id-ID";
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onstart = () => { setPreviewing(true); setMessage("Memutar pratinjau dari suara perangkat. Ini bukan file AI hasil ekspor."); };
    utterance.onend = () => setPreviewing(false);
    utterance.onerror = () => { setPreviewing(false); setMessage("Pratinjau gagal. Coba pilih suara perangkat lain."); };
    window.speechSynthesis.speak(utterance);
  }

  function stopPreview() {
    window.speechSynthesis?.cancel();
    setPreviewing(false);
    setMessage("Pratinjau dihentikan.");
  }

  async function generate() {
    if (!text.trim()) { setMessage("Masukkan naskah terlebih dahulu."); return; }
    if (text.length > 12000) { setMessage("Naskah maksimal 12.000 karakter per proses."); return; }
    setBusy(true);
    setMessage("Menghubungi server Laras milikmu…");
    try {
      let target: URL;
      try { target = new URL(ttsEndpoint.trim()); } catch { throw new Error("Masukkan alamat HTTPS server Laras terlebih dahulu."); }
      if (target.protocol !== "https:" && target.hostname !== "localhost" && target.hostname !== "127.0.0.1") {
        throw new Error("Alamat mesin TTS harus menggunakan HTTPS.");
      }
      const response = await fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "audio/wav" },
        body: JSON.stringify({ text: text.trim() })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Mesin TTS gagal memproses naskah (HTTP " + response.status + ").");
      }
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("audio/") && !contentType.includes("octet-stream")) {
        throw new Error("Server Laras tidak mengembalikan file audio. Periksa alamat endpoint /tts.");
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("Mesin TTS mengembalikan audio kosong.");
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl(nextUrl);
      setAudioName("tuntas-voiceover-" + new Date().toISOString().slice(0, 10) + ".wav");
      setMessage("Audio berhasil dibuat. Dengarkan lalu unduh file WAV.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal membuat audio.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-[#08110f] px-3 py-6 text-slate-100 sm:px-6 sm:py-10">
    <div className="mx-auto max-w-4xl">
      <a href="/tuntas/" className="text-xs font-bold tracking-[.2em] text-emerald-300">TUNTAS / CREATOR TOOLS</a>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">Voice Studio</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Teks jadi <span className="text-emerald-300">suara.</span></h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Siapkan narasi, dengarkan pratinjau, lalu buat file WAV melalui mesin TTS milik sendiri.</p></div>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-xs font-bold text-emerald-200">Gratis · tanpa API berbayar</span>
      </div>

      <section className="mt-7 rounded-3xl border border-white/10 bg-[#111d19] p-4 shadow-2xl sm:p-6">
        <div className="mb-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/[.06] p-4">
          <label htmlFor="tts-endpoint" className="text-sm font-extrabold">Alamat server Laras · endpoint /tts</label>
          <input id="tts-endpoint" type="url" value={ttsEndpoint} onChange={e => setTtsEndpoint(e.target.value)} placeholder="https://alamat-server-kamu/tts" className="mt-2 w-full rounded-xl border border-white/10 bg-[#07100d] p-3 text-sm text-white outline-none focus:border-emerald-300/60" />
          <p className="mt-2 text-xs leading-5 text-slate-400">Isi hanya jika sudah punya server Laras yang berjalan. Server harus mengizinkan CORS dari domain TUNTAS dan menerima JSON {"{ text }"} lalu mengembalikan audio WAV. Alamat ini hanya dipakai di browser dan tidak disimpan oleh TUNTAS.</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="voice-text" className="text-sm font-extrabold">Naskah narasi</label><span className="text-xs text-slate-400">{text.length.toLocaleString("id-ID")} karakter · {words} kata</span></div>
        <textarea id="voice-text" value={text} onChange={e => setText(e.target.value)} maxLength={12000} rows={10} placeholder="Tempel naskah panjangmu di sini…" className="mt-3 w-full resize-y rounded-2xl border border-white/10 bg-[#07100d] p-4 text-base leading-7 text-white outline-none focus:border-emerald-300/60" />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="text-xs font-bold text-slate-300">Suara perangkat
            <select value={voiceName} onChange={e => setVoiceName(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#07100d] p-3 text-sm text-white">
              {voices.length ? voices.map(v => <option key={v.name + v.lang} value={v.name}>{v.name} ({v.lang})</option>) : <option value="">Memuat suara perangkat…</option>}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-300">Kecepatan pratinjau · {rate.toFixed(2)}×
            <input type="range" min="0.7" max="1.25" step="0.05" value={rate} onChange={e => setRate(Number(e.target.value))} className="mt-4 w-full accent-emerald-300"/>
          </label>
          <label className="text-xs font-bold text-slate-300">Nada pratinjau · {pitch.toFixed(2)}
            <input type="range" min="0.7" max="1.3" step="0.05" value={pitch} onChange={e => setPitch(Number(e.target.value))} className="mt-4 w-full accent-emerald-300"/>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={preview} disabled={previewing || !text.trim()} className="rounded-xl bg-emerald-300 px-5 py-3 text-sm font-black text-[#07110d] disabled:opacity-40">▶ Dengarkan pratinjau</button>
          <button onClick={stopPreview} disabled={!previewing} className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold disabled:opacity-40">Hentikan</button>
          <button onClick={generate} disabled={busy || !text.trim() || !ttsEndpoint.trim()} className="rounded-xl border border-emerald-300/40 px-5 py-3 text-sm font-bold text-emerald-200 disabled:opacity-40">{busy ? "Memproses…" : "Buat audio WAV"}</button>
        </div>
        <p className="mt-4 min-h-6 text-xs leading-5 text-emerald-200" aria-live="polite">{message}</p>
        {audioUrl && <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-[#07100d] p-4">
          <p className="mb-3 text-sm font-bold">Hasil voice-over</p>
          <audio controls src={audioUrl} className="w-full"/>
          <a href={audioUrl} download={audioName} className="mt-3 inline-flex rounded-xl bg-emerald-300 px-4 py-2.5 text-sm font-black text-[#07110d]">Unduh WAV ↓</a>
        </div>}
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><h2 className="font-bold">Pratinjau perangkat</h2><p className="mt-2 text-xs leading-5 text-slate-400">Menggunakan Speech Synthesis bawaan browser/HP. Kualitas dan pilihan suara tergantung perangkat; bukan suara AI studio dan tidak menghasilkan file.</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><h2 className="font-bold">Ekspor WAV</h2><p className="mt-2 text-xs leading-5 text-slate-400">Memerlukan endpoint Laras yang kamu host sendiri. Naskah dikirim langsung dari browser ke alamat yang kamu isi; server harus mengizinkan CORS. TUNTAS tidak menyediakan server inferensi gratis.</p></div>
      </section>
      <p className="mt-6 text-center text-[11px] leading-5 text-slate-500">Kloning suara akan ditambahkan setelah endpoint dan alur persetujuan pemilik suara diuji. Gunakan hanya suara milik sendiri atau yang penggunaannya diizinkan.</p>
    </div>
  </main>;
}
