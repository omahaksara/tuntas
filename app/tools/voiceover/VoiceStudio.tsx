"use client";

import { useEffect, useMemo, useState } from "react";

type VoiceLike = SpeechSynthesisVoice;

export default function VoiceStudio() {
  const [text, setText] = useState("Selamat datang di Voice Studio TUNTAS. Tempelkan naskah berita, cerita, atau bacaan buku, lalu dengarkan cara browser membacakannya.");
  const [voices, setVoices] = useState<VoiceLike[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(0.94);
  const [pitch, setPitch] = useState(1);
  const [status, setStatus] = useState("Siap digunakan");
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setStatus("Browser ini belum mendukung pembaca suara.");
      return;
    }
    const synth = window.speechSynthesis;
    const load = () => {
      const available = synth.getVoices();
      setVoices(available);
      setVoiceURI((current) => current || available.find((v) => v.lang.toLowerCase().startsWith("id"))?.voiceURI || available[0]?.voiceURI || "");
    };
    load();
    synth.addEventListener("voiceschanged", load);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      synth.cancel();
    };
  }, []);

  const indonesianVoices = useMemo(() => voices.filter((voice) => voice.lang.toLowerCase().startsWith("id")), [voices]);
  const selectedVoice = voices.find((voice) => voice.voiceURI === voiceURI);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  function speak() {
    if (!("speechSynthesis" in window)) {
      setStatus("Browser tidak menyediakan fitur text-to-speech.");
      return;
    }
    if (!text.trim()) {
      setStatus("Masukkan teks terlebih dahulu.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = selectedVoice?.lang || "id-ID";
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onstart = () => { setSpeaking(true); setStatus("Sedang membacakan teks"); };
    utterance.onend = () => { setSpeaking(false); setStatus("Selesai dibacakan"); };
    utterance.onerror = (event) => { setSpeaking(false); setStatus("Pembacaan gagal: " + event.error); };
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setStatus("Pembacaan dihentikan");
  }

  function pause() {
    if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume();
      setStatus("Melanjutkan pembacaan");
    } else {
      window.speechSynthesis?.pause();
      setStatus("Pembacaan dijeda");
    }
  }

  return (
    <main className="min-h-screen bg-[#08110f] px-3 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <a href="/tuntas/" className="text-xs font-bold tracking-[.2em] text-emerald-300">TUNTAS / CREATOR TOOLS</a>
        <header className="mt-5">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">Voice Studio · Text to Speech</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Teks jadi <span className="text-emerald-300">suara.</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Tempel naskah berita, bacaan buku, atau cerita. Dengarkan langsung dari browser HP tanpa API key dan tanpa biaya layanan.</p>
        </header>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="rounded-3xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="voice-text" className="text-sm font-bold">Naskah narasi</label>
              <span className="text-xs text-slate-400">{words.toLocaleString("id-ID")} kata · {text.length.toLocaleString("id-ID")} karakter</span>
            </div>
            <textarea id="voice-text" value={text} onChange={(event) => setText(event.target.value)} rows={13} placeholder="Tempel teks berita, cerita, atau naskah buku di sini..." className="mt-3 w-full resize-y rounded-2xl border border-white/10 bg-[#050b09] p-4 text-sm leading-7 text-white outline-none placeholder:text-slate-500 focus:border-emerald-300/60" />
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={speak} disabled={speaking || !text.trim()} className="rounded-xl bg-emerald-300 px-5 py-3 text-sm font-black text-[#07110d] disabled:opacity-40">▶ Bacakan</button>
              <button onClick={pause} disabled={!speaking} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold disabled:opacity-40">Jeda / lanjut</button>
              <button onClick={stop} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold">■ Berhenti</button>
              <button onClick={() => { setText(""); setStatus("Naskah dikosongkan"); }} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold">Hapus teks</button>
            </div>
            <p aria-live="polite" className="mt-3 text-xs text-emerald-200">{status}</p>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-white/10 bg-white/[.04] p-5">
              <h2 className="text-sm font-black">Pengaturan suara</h2>
              <label htmlFor="voice-choice" className="mt-4 block text-xs font-semibold text-slate-300">Pilih suara</label>
              <select id="voice-choice" value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#050b09] p-3 text-sm text-white">
                {voices.length === 0 && <option value="">Memuat suara perangkat…</option>}
                {indonesianVoices.length > 0 && <optgroup label="Bahasa Indonesia">{indonesianVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}</optgroup>}
                {voices.filter((voice) => !voice.lang.toLowerCase().startsWith("id")).map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
              </select>
              <p className="mt-2 text-xs leading-5 text-slate-400">{indonesianVoices.length ? indonesianVoices.length + " suara Indonesia terdeteksi." : "Belum ada suara Indonesia terdeteksi. Ketersediaan mengikuti suara yang terpasang di HP/browser."}</p>

              <label htmlFor="voice-rate" className="mt-5 flex justify-between text-xs font-semibold text-slate-300"><span>Kecepatan</span><span>{rate.toFixed(2)}×</span></label>
              <input id="voice-rate" type="range" min="0.65" max="1.25" step="0.05" value={rate} onChange={(event) => setRate(Number(event.target.value))} className="mt-3 w-full accent-emerald-300" />
              <label htmlFor="voice-pitch" className="mt-5 flex justify-between text-xs font-semibold text-slate-300"><span>Nada</span><span>{pitch.toFixed(1)}</span></label>
              <input id="voice-pitch" type="range" min="0.7" max="1.3" step="0.1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} className="mt-3 w-full accent-emerald-300" />
            </div>

            <div className="rounded-3xl border border-amber-200/20 bg-amber-200/[.06] p-5">
              <h2 className="text-sm font-black text-amber-100">Catatan kualitas</h2>
              <p className="mt-2 text-xs leading-5 text-slate-300">Versi perbaikan ini memakai suara TTS bawaan perangkat. Kualitas, intonasi, dan pilihan suara berbeda antar-HP. Ini belum setara mesin narasi neural ArboTTS dan belum menyediakan ekspor MP3/WAV.</p>
              <a href="https://github.com/ARBO-TEAM/arboTTS" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold text-emerald-300 underline">Sumber mesin ArboTTS (MIT) ↗</a>
              <a href="https://github.com/ARBO-TEAM/arbotts-demo" target="_blank" rel="noreferrer" className="mt-2 block text-xs font-bold text-emerald-300 underline">Sumber demo browser ↗</a>
            </div>
          </aside>
        </section>
        <footer className="mt-6 border-t border-white/10 pt-4 text-xs leading-5 text-slate-500">Pemrosesan suara dilakukan oleh fitur text-to-speech browser/perangkat. Naskah tidak dikirim ke server TUNTAS.</footer>
      </div>
    </main>
  );
}
