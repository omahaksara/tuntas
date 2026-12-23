"use client";

import { useMemo, useState } from "react";

const ARBO_STUDIO_URL = "https://arbo-team.github.io/arbotts-demo/";
const GEMINI_STUDIO_URL = "https://aistudio.google.com/";
const modes = [
  { value: "unboxing", label: "Unboxing buku", direction: "penasaran, spontan, sedikit antusias; biarkan suara kertas dan paket tetap dominan" },
  { value: "story", label: "Storytelling / refleksi", direction: "hangat, akrab, reflektif; emosi tumbuh perlahan dan tidak melodramatis" },
  { value: "review", label: "Review jujur", direction: "jelas, santai, teliti; seperti teman memberi pertimbangan, bukan sales" },
  { value: "asmr", label: "ASMR / minim narasi", direction: "tenang, sedikit bicara; utamakan suara asli objek dan jangan menambahkan gumaman tanpa alasan" },
  { value: "affiliate", label: "Affiliate / rekomendasi", direction: "informatif, jujur, meyakinkan tanpa mendesak; jangan mengarang pengalaman atau klaim produk" },
];

export default function VoiceStudio() {
  const [script, setScript] = useState("Eh, akhirnya datang juga buku yang kemarin aku pesan.\n\nCoba kita buka... hmm, sampulnya bagus juga. Tapi aku paling penasaran sama bagian dalamnya.");
  const [mode, setMode] = useState("unboxing");
  const [copied, setCopied] = useState("");
  const [speechRate, setSpeechRate] = useState(0.9);
  const [speechPitch, setSpeechPitch] = useState(0.95);
  const [speechStatus, setSpeechStatus] = useState("Preview menggunakan suara bawaan browser/perangkat.");
  function playBrowserSpeech() {
    if (!script.trim() || !( "speechSynthesis" in window)) { setSpeechStatus("Browser belum mendukung atau naskah kosong."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script.trim());
    utterance.lang = "id-ID"; utterance.rate = speechRate; utterance.pitch = speechPitch;
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith("id"));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => setSpeechStatus("Sedang membaca. Suara mengikuti ketersediaan perangkat.");
    utterance.onend = () => setSpeechStatus("Selesai. Preview ini bukan file audio AI.");
    utterance.onerror = () => setSpeechStatus("Pembacaan gagal atau dihentikan browser.");
    window.speechSynthesis.speak(utterance);
  }
  function stopBrowserSpeech() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeechStatus("Pembacaan dihentikan."); }
  const selectedMode = modes.find((item) => item.value === mode) ?? modes[0];

  const coachPrompt = useMemo(() => `Kamu adalah Voice Coach Belajar Santuy, pelatih naskah lisan Bahasa Indonesia.

KARAKTER SUARA:
Laki-laki Indonesia dewasa, santai, hangat, akrab seperti teman ngobrol. Bukan penyiar berita, bukan motivator, bukan sales.

JENIS KONTEN: ${selectedMode.label}
ARAH PENYAMPAIAN: ${selectedMode.direction}

TUGAS:
Ubah naskah di bawah menjadi percakapan yang enak diucapkan dan terdengar manusiawi.
- Pertahankan maksud, fakta, dan pengalaman asli. Jangan mengarang detail buku/produk atau pengalaman kreator.
- Gunakan bahasa Indonesia lisan yang wajar, kalimat bervariasi, tidak terlalu rapi seperti artikel.
- Sisipkan "eh", "hmm", "nah", jeda berpikir, atau tawa kecil hanya jika alami. Jangan menaburkan filler di setiap kalimat.
- Atur tempo dan emosi secara halus. Beri ruang untuk napas dan suara asli unboxing.
- Hindari pembukaan formal, hiperbola, bahasa iklan, dan CTA yang memaksa.
- Jika informasi belum diketahui, tandai untuk diperiksa; jangan menebak.
- Buat durasi sesuai kebutuhan video pendek.

KELUARAN:
1. Naskah final siap diucapkan.
2. Arahan intonasi/jeda secara terpisah.
3. Versi subtitle bersih tanpa arahan audio.
Jangan jelaskan prosesmu.

NASKAH ASLI:
---
${script.trim()}
---`, [script, selectedMode]);

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("gagal");
    }
  }

  return (
    <main className="min-h-screen bg-[#08110f] px-3 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <a href="/tuntas/" className="text-xs font-bold tracking-[.2em] text-emerald-300">TUNTAS / CREATOR TOOLS</a>
        <header className="mt-5">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">Creator Studio · Natural Voice</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Voice Studio <span className="text-emerald-300">Santuy.</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Bikin naskah terdengar seperti orang bercerita, bukan mesin membaca. Siapkan arahan Voice Coach, lalu bawa naskah ke mesin suara pilihanmu.</p>
        </header>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
          <div className="rounded-2xl border border-emerald-300/20 bg-white/[.04] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="text-sm font-bold">01 · Voice Coach</p><p className="mt-1 text-xs text-slate-400">Siapkan brief untuk AI penulis naskah.</p></div>
              <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[11px] font-bold text-emerald-200">Laki-laki · hangat · natural</span>
            </div>
            <label className="mt-5 block text-xs font-semibold text-slate-300" htmlFor="voice-mode">Jenis konten</label>
            <select id="voice-mode" value={mode} onChange={(event) => setMode(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm text-white outline-none focus:border-emerald-300">
              {modes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <label className="mt-4 block text-xs font-semibold text-slate-300" htmlFor="voice-script">Naskah atau ide awal</label>
            <textarea id="voice-script" value={script} onChange={(event) => setScript(event.target.value)} rows={8} placeholder="Tulis seperti kamu sedang cerita ke teman..." className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-emerald-300" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => copyText(coachPrompt, "prompt")} className="rounded-xl bg-emerald-300 px-4 py-3 text-sm font-extrabold text-[#07110d]">{copied === "prompt" ? "Brief tersalin ✓" : "Salin brief Voice Coach"}</button>
              <button type="button" onClick={() => copyText(script, "script")} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold text-slate-200">{copied === "script" ? "Naskah tersalin ✓" : "Salin naskah saja"}</button>
            </div>
            {copied === "gagal" && <p className="mt-2 text-xs text-amber-300">Clipboard tidak diizinkan browser. Pilih dan salin teks secara manual.</p>}
            <p className="mt-3 text-[11px] leading-5 text-slate-400">Panel ini menyusun brief, belum menjalankan model AI atau mengubah naskah otomatis. Tempel brief ke AI penulis yang kamu gunakan, lalu masukkan naskah final ke mesin TTS.</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4 sm:p-5">
            <p className="text-sm font-bold">02 · Pilih mesin suara</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">Mulai dari jalur gratis. Hasil suara tetap perlu didengarkan dan diperiksa.</p>
            <div className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-300/[.06] p-4">
              <div className="flex items-center justify-between gap-2"><p className="font-bold text-emerald-100">ArboTTS · Browser</p><span className="rounded-full bg-emerald-300/10 px-2 py-1 text-[10px] font-bold text-emerald-200">Gratis / lokal</span></div>
              <p className="mt-2 text-xs leading-5 text-slate-300">Jalankan demo resmi di browser. TUNTAS menyematkan studio upstream; model tidak di-host atau disalin oleh TUNTAS.</p>
              <a href={ARBO_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-lg bg-emerald-300 px-3 py-2.5 text-xs font-extrabold text-[#07110d]">Buka ArboTTS ↗</a>
            </div>
            <div className="mt-3 rounded-xl border border-sky-300/20 bg-sky-300/[.05] p-4">
              <div className="flex items-center justify-between gap-2"><p className="font-bold text-sky-100">Google AI Studio · Gemini TTS</p><span className="rounded-full bg-sky-300/10 px-2 py-1 text-[10px] font-bold text-sky-200">Kuota gratis jika tersedia</span></div>
              <p className="mt-2 text-xs leading-5 text-slate-300">Untuk membandingkan ekspresi, jeda, gumaman, dan karakter suara. Pemakaian bergantung kuota gratis dan kebijakan akun Google.</p>
              <a href={GEMINI_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-lg border border-sky-200/30 px-3 py-2.5 text-xs font-bold text-sky-100">Buka Google AI Studio ↗</a>
            </div>
            <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs font-bold text-slate-200">Standar suara Belajar Santuy</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">Laki-laki Indonesia, santai dan hangat. Gumaman, napas, tawa kecil, dan jeda hanya saat konteks mendukung. Jangan terdengar seperti iklan atau pembaca berita.</p>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/[.04] p-4 sm:p-5">
          <p className="text-sm font-bold">03 · Preview suara langsung (gratis)</p>
          <p className="mt-2 text-xs leading-5 text-slate-300">Dengarkan naskah menggunakan suara Bahasa Indonesia bawaan browser/perangkat. Tidak perlu API key. Pilihan suara bergantung perangkat; fitur ini hanya preview, bukan voice cloning atau unduhan WAV/MP3.</p>
          <label className="mt-4 block text-xs font-semibold text-slate-300">Tempo: {speechRate.toFixed(2)}x<input type="range" min="0.65" max="1.25" step="0.05" value={speechRate} onChange={(event) => setSpeechRate(Number(event.target.value))} className="mt-3 w-full accent-amber-300" /></label>
          <label className="mt-4 block text-xs font-semibold text-slate-300">Tinggi nada: {speechPitch.toFixed(2)}<input type="range" min="0.65" max="1.35" step="0.05" value={speechPitch} onChange={(event) => setSpeechPitch(Number(event.target.value))} className="mt-3 w-full accent-amber-300" /></label>
          <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={playBrowserSpeech} className="rounded-xl bg-amber-300 px-4 py-3 text-sm font-extrabold text-[#17120a]">▶ Dengarkan preview</button><button type="button" onClick={stopBrowserSpeech} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold text-slate-200">■ Berhenti</button></div>
          <p role="status" aria-live="polite" className="mt-3 text-xs leading-5 text-slate-400">{speechStatus}</p>
        </section>
        <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101d19] px-4 py-3">
            <div><p className="text-sm font-bold text-white">03 · Studio suara browser</p><p className="text-[11px] text-slate-400">ArboTTS resmi · pemrosesan upstream</p></div>
            <a href={ARBO_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-300">Buka layar penuh ↗</a>
          </div>
          <iframe src={ARBO_STUDIO_URL} title="ArboTTS browser voice studio" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="h-[78vh] min-h-[650px] w-full border-0 bg-white sm:min-h-[760px]" allow="autoplay; clipboard-read; clipboard-write" />
        </section>

        <footer className="mt-4 rounded-xl border border-white/10 p-4 text-xs leading-5 text-slate-400">
          Privasi dan lisensi: teks dan audio yang diproses di studio upstream mengikuti kebijakan layanan tersebut. Jangan masukkan data pribadi atau naskah rahasia. Kode TUNTAS tidak menerima hasil audio dari iframe. Periksa lisensi model dan suara sebelum penggunaan komersial. Tidak ada fallback berbayar yang dikonfigurasi.
        </footer>
      </div>
    </main>
  );
}
