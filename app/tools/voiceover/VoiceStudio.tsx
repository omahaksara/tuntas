"use client";

import { useEffect, useMemo, useState } from "react";

const ARBO_API_URL = "https://tuntas-arbotts-api.vercel.app";
const DAILY_DEVICE_LIMIT = 10;
const modes = [
  { value: "unboxing", label: "Unboxing buku", direction: "penasaran, spontan, sedikit antusias; biarkan suara kertas dan paket tetap dominan" },
  { value: "story", label: "Storytelling / refleksi", direction: "hangat, akrab, reflektif; emosi tumbuh perlahan dan tidak melodramatis" },
  { value: "review", label: "Review jujur", direction: "jelas, santai, teliti; seperti teman memberi pertimbangan, bukan sales" },
  { value: "asmr", label: "ASMR / minim narasi", direction: "tenang, sedikit bicara; utamakan suara asli objek dan jangan menambahkan gumaman tanpa alasan" },
  { value: "affiliate", label: "Affiliate / rekomendasi", direction: "informatif, jujur, meyakinkan tanpa mendesak; jangan mengarang pengalaman atau klaim produk" },
];

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function VoiceStudio() {
  const [script, setScript] = useState("Eh, akhirnya datang juga buku yang kemarin aku pesan.\n\nCoba kita buka... hmm, sampulnya bagus juga. Tapi aku paling penasaran sama bagian dalamnya.");
  const [mode, setMode] = useState("unboxing");
  const [copied, setCopied] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [voice, setVoice] = useState("omar");
  const [speed, setSpeed] = useState(0.92);
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState("Masukkan kunci akses server untuk mulai membuat audio.");
  const [busy, setBusy] = useState(false);
  const [usedToday, setUsedToday] = useState(0);
  const selectedMode = modes.find((item) => item.value === mode) ?? modes[0];

  useEffect(() => {
    const savedKey = window.localStorage.getItem("omahaksara-arbo-api-key") || "";
    setApiKey(savedKey);
    try {
      const savedUsage = JSON.parse(window.localStorage.getItem("omahaksara-arbo-daily-usage") || "{}");
      const count = savedUsage.day === todayKey() ? Number(savedUsage.count) || 0 : 0;
      setUsedToday(count);
    } catch {
      setUsedToday(0);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const coachPrompt = useMemo(() => `Kamu adalah Voice Coach Belajar Santuy, pelatih naskah lisan Bahasa Indonesia.

KARAKTER SUARA:
Laki-laki Indonesia dewasa, santai, hangat, akrab seperti teman ngobrol. Bukan penyiar berita, bukan motivator, bukan sales.

JENIS KONTEN: ${selectedMode.label}
ARAH PENYAMPAIAN: ${selectedMode.direction}

TUGAS:
Rapikan naskah agar enak diucapkan dan terdengar manusiawi.
- Pertahankan maksud, fakta, dan pengalaman asli. Jangan mengarang detail buku/produk.
- Gunakan bahasa Indonesia lisan yang wajar, kalimat bervariasi, tidak seperti artikel.
- Sisipkan "eh", "hmm", "nah", jeda, atau tawa kecil hanya jika alami.
- Hindari hiperbola, bahasa iklan, dan CTA yang memaksa.
- Jangan menambahkan klaim atau pengalaman yang tidak diberikan.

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

  async function generateAudio() {
    if (!script.trim()) {
      setStatus("Naskah masih kosong.");
      return;
    }
    if (!apiKey.trim()) {
      setStatus("Masukkan kunci akses server terlebih dahulu.");
      return;
    }
    if (script.trim().length > 1800) {
      setStatus("Naskah terlalu panjang. Batas saat ini 1.800 karakter per proses.");
      return;
    }
    if (usedToday >= DAILY_DEVICE_LIMIT) {
      setStatus("Batas harian perangkat ini sudah tercapai. Coba lagi setelah tanggal berganti.");
      return;
    }

    setBusy(true);
    setStatus("Menghubungi server ArboTTS dan menyiapkan suara. Proses pertama bisa lebih lama karena model perlu dimuat.");
    try {
      const response = await fetch(`${ARBO_API_URL}/v1/audio/speech`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({ input: script.trim(), voice, lang: "id", speed }),
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.detail || `Server merespons ${response.status}`);
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("Server mengembalikan audio kosong.");
      const nextUrl = URL.createObjectURL(blob);
      setAudioUrl((oldUrl) => {
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        return nextUrl;
      });
      const nextCount = usedToday + 1;
      setUsedToday(nextCount);
      window.localStorage.setItem("omahaksara-arbo-daily-usage", JSON.stringify({ day: todayKey(), count: nextCount }));
      setStatus(`Audio siap. Pemakaian perangkat hari ini: ${nextCount}/${DAILY_DEVICE_LIMIT}. Unduh WAV atau dengarkan langsung.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal membuat audio. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function saveApiKey(value: string) {
    setApiKey(value);
    window.localStorage.setItem("omahaksara-arbo-api-key", value);
  }

  return (
    <main className="min-h-screen bg-[#08110f] px-3 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <a href="/tuntas/" className="text-xs font-bold tracking-[.2em] text-emerald-300">TUNTAS / CREATOR TOOLS</a>
        <header className="mt-5">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">Omah Aksara · Natural Voice</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Voice Studio <span className="text-emerald-300">Santuy.</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Tulis naskah, pilih karakter suara, lalu hasilkan audio WAV langsung dari server ArboTTS. Tidak perlu membuka Google AI Studio.</p>
        </header>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-2xl border border-emerald-300/20 bg-white/[.04] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="text-sm font-bold">01 · Naskah Voice Over</p><p className="mt-1 text-xs text-slate-400">Tulis seperti sedang bercerita kepada teman.</p></div>
              <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[11px] font-bold text-emerald-200">Indonesia · natural</span>
            </div>
            <label className="mt-5 block text-xs font-semibold text-slate-300" htmlFor="voice-mode">Jenis konten</label>
            <select id="voice-mode" value={mode} onChange={(event) => setMode(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm text-white outline-none focus:border-emerald-300">
              {modes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <label className="mt-4 block text-xs font-semibold text-slate-300" htmlFor="voice-script">Naskah</label>
            <textarea id="voice-script" value={script} onChange={(event) => setScript(event.target.value)} rows={10} maxLength={1800} placeholder="Tulis naskah VO di sini..." className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-emerald-300" />
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400"><span>Maksimal 1.800 karakter per audio.</span><span>{script.length}/1800</span></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => copyText(coachPrompt, "prompt")} className="rounded-xl bg-emerald-300 px-4 py-3 text-sm font-extrabold text-[#07110d]">{copied === "prompt" ? "Brief tersalin ✓" : "Salin arahan Voice Coach"}</button>
              <button type="button" onClick={() => copyText(script, "script")} className="rounded-xl border border-white/15 px-4 py-3 text-sm font-bold text-slate-200">{copied === "script" ? "Naskah tersalin ✓" : "Salin naskah"}</button>
            </div>
            {copied === "gagal" && <p className="mt-2 text-xs text-amber-300">Clipboard tidak diizinkan browser. Salin teks secara manual.</p>}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4 sm:p-5">
            <p className="text-sm font-bold">02 · Mesin Suara ArboTTS</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">Menggunakan model v3 yang didokumentasikan berlisensi Apache 2.0 untuk penggunaan komersial.</p>
            <label className="mt-5 block text-xs font-semibold text-slate-300" htmlFor="voice-api-key">Kunci akses server</label>
            <input id="voice-api-key" type="password" autoComplete="off" value={apiKey} onChange={(event) => saveApiKey(event.target.value)} placeholder="Tempel kunci akses dari pengelola server" className="mt-2 w-full rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-300" />
            <p className="mt-2 text-[11px] leading-5 text-slate-500">Kunci disimpan di browser ini saja dan tidak dimasukkan ke repository.</p>
            <label className="mt-4 block text-xs font-semibold text-slate-300" htmlFor="voice-choice">Karakter suara</label>
            <select id="voice-choice" value={voice} onChange={(event) => setVoice(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#101d19] px-3 py-3 text-sm text-white outline-none focus:border-emerald-300">
              <option value="omar">Omar v3.1 · laki-laki</option>
              <option value="nina">Nina v3.0 · perempuan</option>
            </select>
            <label className="mt-4 block text-xs font-semibold text-slate-300" htmlFor="voice-speed">Kecepatan: {speed.toFixed(2)}x</label>
            <input id="voice-speed" type="range" min="0.75" max="1.25" step="0.01" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="mt-3 w-full accent-emerald-300" />
            <p className="mt-1 text-[11px] text-slate-500">Tempo santai biasanya cocok di sekitar 0,85–0,95x.</p>
            <div className="mt-5 rounded-xl border border-emerald-300/15 bg-emerald-300/[.05] p-3">
              <div className="flex items-center justify-between text-xs"><span className="font-semibold text-emerald-100">Batas harian perangkat</span><span className="font-bold text-emerald-200">{usedToday}/{DAILY_DEVICE_LIMIT}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-300" style={{ width: `${Math.min(100, (usedToday / DAILY_DEVICE_LIMIT) * 100)}%` }} /></div>
              <p className="mt-2 text-[10px] leading-4 text-slate-500">Penghitung lokal pada browser ini, bukan kuota global server. Batas platform Vercel tetap berlaku terpisah.</p>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-emerald-300/20 bg-[#0d1915] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-sm font-bold">03 · Hasilkan audio</p><p className="mt-1 text-xs text-slate-400">Server mengembalikan file WAV yang bisa diputar dan diunduh.</p></div>
            <button type="button" disabled={busy || !script.trim() || usedToday >= DAILY_DEVICE_LIMIT} onClick={generateAudio} className="rounded-xl bg-emerald-300 px-5 py-3 text-sm font-extrabold text-[#07110d] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Sedang memproses..." : "▶ Buat suara sekarang"}</button>
          </div>
          <p role="status" aria-live="polite" className="mt-4 rounded-lg bg-white/[.04] p-3 text-xs leading-5 text-slate-300">{status}</p>
          {audioUrl && <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3"><audio controls src={audioUrl} className="w-full" /><a href={audioUrl} download="omah-aksara-voiceover.wav" className="mt-3 inline-flex rounded-lg bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15">Unduh audio WAV</a></div>}
        </section>

        <footer className="mt-4 rounded-xl border border-white/10 p-4 text-xs leading-5 text-slate-400">
          Mesin suara menggunakan ArboTTS. Versi Nina v3 dan Omar v3 dipilih untuk penggunaan komersial berdasarkan model card upstream. Voice cloning dan model legacy non-komersial tidak diaktifkan. Jangan masukkan data pribadi atau rekaman suara orang lain tanpa izin.
        </footer>
      </div>
    </main>
  );
}
