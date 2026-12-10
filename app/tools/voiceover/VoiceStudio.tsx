"use client";

import { useEffect, useState } from "react";

const ARBO_STUDIO_URL = "https://arbo-team.github.io/arbotts-demo/";
const EXAMPLES = {
  berita:
    "Selamat pagi. Berikut informasi hari ini. Pemerintah daerah terus meningkatkan layanan publik agar masyarakat dapat memperoleh informasi dengan lebih cepat, mudah, dan transparan.",
  cerita:
    "Ada buku yang tidak benar-benar selesai ketika halaman terakhir ditutup. Kadang, satu kalimat justru tinggal lebih lama di kepala, menemani kita memahami hal-hal yang sebelumnya sulit dijelaskan.",
};

type ExampleKey = keyof typeof EXAMPLES;

export default function VoiceStudio() {
  const [example, setExample] = useState<ExampleKey>("berita");
  const [text, setText] = useState(EXAMPLES.berita);
  const [copyStatus, setCopyStatus] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(0.95);
  const [previewStatus, setPreviewStatus] = useState("Pratinjau cepat memakai suara bawaan HP.");

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setPreviewStatus("Browser ini tidak menyediakan pratinjau suara bawaan.");
      return;
    }
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const available = synth.getVoices();
      setVoices(available);
      setVoiceURI((current) => current || available.find((voice) => voice.lang.toLowerCase().startsWith("id"))?.voiceURI || "");
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener("voiceschanged", loadVoices);
      synth.cancel();
    };
  }, []);

  const selectedVoice = voices.find((voice) => voice.voiceURI === voiceURI);
  const indonesianVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("id"));

  function previewOnDevice() {
    if (!("speechSynthesis" in window) || !text.trim()) {
      setPreviewStatus("Tidak ada teks atau browser tidak mendukung pratinjau.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = selectedVoice?.lang || "id-ID";
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate;
    utterance.onstart = () => setPreviewStatus("Sedang dibacakan oleh suara bawaan perangkat.");
    utterance.onend = () => setPreviewStatus("Pratinjau selesai.");
    utterance.onerror = (event) => setPreviewStatus("Pratinjau gagal: " + event.error);
    window.speechSynthesis.speak(utterance);
  }

  function pausePreview() {
    if (!("speechSynthesis" in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setPreviewStatus("Pratinjau dilanjutkan.");
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setPreviewStatus("Pratinjau dijeda.");
    }
  }

  function stopPreview() {
    window.speechSynthesis?.cancel();
    setPreviewStatus("Pratinjau dihentikan.");
  }


  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Teks tersalin. Buka studio lalu tempel di kolom naskah.");
    } catch {
      setCopyStatus("Salin manual: tekan lama teks di atas, pilih Salin, lalu tempel di studio.");
    }
  }

  function chooseExample(key: ExampleKey) {
    setExample(key);
    setText(EXAMPLES[key]);
    setCopyStatus("");
  }

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-3 py-5 text-[#17221e] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <a href="/tuntas/" className="text-xs font-extrabold tracking-[.16em] text-[#176b50]">
          ← KEMBALI KE TUNTAS
        </a>

        <header className="mt-5 rounded-3xl bg-[#10251c] p-5 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">
            Creator Studio · Text to Speech
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
            Ubah tulisan jadi <span className="text-emerald-300">suara.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            Buat voice-over berita, cerita buku, materi belajar, atau naskah konten.
            Mesin ArboTTS berjalan di browser perangkatmu, bukan di server TUNTAS.
          </p>
          <a
            href={ARBO_STUDIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-300 px-5 py-3 text-center text-sm font-black text-[#10251c] sm:w-auto"
          >
            Buka mesin TTS sekarang ↗
          </a>
          <p className="mt-2 text-xs text-white/60">
            Membuka studio resmi ArboTTS di tab baru agar lebih leluasa di HP. Untuk teks panjang, proses per paragraf pendek agar tidak membebani memori HP.
          </p>
        </header>

        <section className="mt-4 rounded-2xl border border-[#176b50]/15 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Coba dengan naskah contoh</h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              Siap disalin
            </span>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Pilih contoh, ubah teks bila perlu, salin, lalu tempel ke kolom teks di studio ArboTTS.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => chooseExample("berita")}
              aria-pressed={example === "berita"}
              className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold ${example === "berita" ? "border-[#176b50] bg-emerald-50 text-[#14563f]" : "border-slate-200 bg-white text-slate-600"}`}
            >
              Naskah berita
            </button>
            <button
              type="button"
              onClick={() => chooseExample("cerita")}
              aria-pressed={example === "cerita"}
              className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold ${example === "cerita" ? "border-[#176b50] bg-emerald-50 text-[#14563f]" : "border-slate-200 bg-white text-slate-600"}`}
            >
              Cerita buku
            </button>
          </div>
          <label htmlFor="tts-example" className="mt-4 block text-sm font-bold">
            Naskah yang akan disalin
          </label>
          <textarea
            id="tts-example"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setCopyStatus("");
            }}
            rows={6}
            maxLength={500}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-base leading-7 outline-none focus:border-[#176b50] focus:ring-2 focus:ring-emerald-100"
            placeholder="Tulis atau tempel naskahmu di sini..."
          />
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-extrabold">Pratinjau cepat dari HP</p>
              <span className="text-xs text-slate-500">{indonesianVoices.length} suara Indonesia terdeteksi</span>
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-600">Ini suara bawaan browser/perangkat, bukan model neural. Gunakan untuk mengecek pelafalan sebelum membuat audio utama.</p>
            <label htmlFor="device-voice" className="mt-3 block text-xs font-bold">Suara perangkat</label>
            <select id="device-voice" value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm">
              {voices.length === 0 && <option value="">Memuat suara perangkat…</option>}
              {indonesianVoices.length > 0 && <optgroup label="Bahasa Indonesia">{indonesianVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}</optgroup>}
              {voices.filter((voice) => !voice.lang.toLowerCase().startsWith("id")).map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
            </select>
            <label htmlFor="device-rate" className="mt-3 flex justify-between text-xs font-bold"><span>Kecepatan pratinjau</span><span>{rate.toFixed(2)}×</span></label>
            <input id="device-rate" type="range" min="0.7" max="1.2" step="0.05" value={rate} onChange={(event) => setRate(Number(event.target.value))} className="mt-2 w-full accent-[#176b50]" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={previewOnDevice} disabled={!text.trim()} className="min-h-11 rounded-lg bg-[#176b50] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">▶ Dengarkan</button>
              <button type="button" onClick={pausePreview} className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">Jeda / lanjut</button>
              <button type="button" onClick={stopPreview} className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">Berhenti</button>
            </div>
            <p aria-live="polite" className="mt-2 text-xs text-slate-600">{previewStatus}</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">{text.length.toLocaleString("id-ID")} / 500 karakter</span>
            <button
              type="button"
              onClick={copyText}
              disabled={!text.trim()}
              className="min-h-11 rounded-xl bg-[#176b50] px-5 py-2.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Salin naskah
            </button>
          </div>
          {copyStatus && (
            <p role="status" aria-live="polite" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900">
              {copyStatus}
            </p>
          )}
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-extrabold">Dengarkan contoh suara ArboTTS</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Ini sampel rekaman hasil model ArboTTS Nina dan Omar 22,05 kHz FP32 dari repositori resmi. Sampel ini untuk membandingkan karakter suara; studio browser yang dibuka dari tombol utama memakai model ringkas Paradee-8M.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-sm font-extrabold">Nina · suara perempuan</p>
              <audio controls preload="none" className="mt-2 w-full" src="https://raw.githubusercontent.com/ARBO-TEAM/arbotts-demo/main/samples/nina_fp32_sample01.wav">
                Browser tidak mendukung pemutar audio.
              </audio>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-sm font-extrabold">Omar · suara laki-laki</p>
              <audio controls preload="none" className="mt-2 w-full" src="https://raw.githubusercontent.com/ARBO-TEAM/arbotts-demo/main/samples/omar_fp32_sample01.wav">
                Browser tidak mendukung pemutar audio.
              </audio>
            </div>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-extrabold">Cara membuat audio</h2>
          <ol className="mt-3 space-y-3 text-sm leading-6 text-slate-700">
            <li><strong>1. Salin naskah</strong> dari kotak di atas atau siapkan teks sendiri.</li>
            <li><strong>2. Buka studio ArboTTS</strong>, tempel naskah, lalu pilih suara dan kecepatan.</li>
            <li><strong>3. Tekan tombol sintesis</strong>. Tunggu mesin selesai memproses teks.</li>
            <li><strong>4. Dengarkan hasilnya</strong> dan unduh audio WAV jika sudah sesuai.</li>
          </ol>
        </section>

        <section className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <h2 className="font-extrabold text-amber-950">Yang perlu diketahui sebelum mulai</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-amber-950/85">
            <li>Model browser Paradee-8M berukuran sekitar 9 MB dan perlu diunduh pada pemakaian pertama. Browser dapat menyimpannya di cache untuk pemakaian berikutnya.</li>
            <li>Proses sintesis berjalan di perangkat. Kecepatan dan hasil suara bergantung pada HP, browser, serta kualitas model.</li>
            <li>Studio ini menggunakan mesin dan situs resmi ArboTTS. TUNTAS tidak meng-host mesin atau menyimpan naskah dan audio.</li>
            <li>Gunakan fitur adaptasi suara hanya dengan rekaman milik sendiri atau yang sudah mendapat izin. Fitur itu bukan kloning identitas suara penuh.</li>
          </ul>
        </section>

        <details className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <summary className="cursor-pointer px-4 py-4 text-sm font-extrabold">
            Coba studio langsung di halaman ini (opsional)
          </summary>
          <div className="border-t border-slate-100 p-2 sm:p-3">
            <p className="px-2 py-2 text-xs leading-5 text-slate-500">
              Jika tampilan tertanam terasa sempit di HP, gunakan tombol “Buka mesin TTS sekarang” di bagian atas.
            </p>
            <iframe
              src={ARBO_STUDIO_URL}
              title="Studio TTS resmi ArboTTS"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-[72svh] min-h-[560px] w-full rounded-xl border-0 bg-white"
              allow="autoplay; clipboard-read; clipboard-write"
            />
          </div>
        </details>

        <footer className="mt-5 border-t border-slate-200 pt-4 text-xs leading-6 text-slate-500">
          Mesin: <a className="font-bold text-[#176b50] underline" href="https://github.com/ARBO-TEAM/arbotts-demo" target="_blank" rel="noopener noreferrer">ARBO-TEAM/arbotts-demo</a>
          {" · "}
          Kode demo upstream berlisensi MIT. Model dan aset mengikuti ketentuan lisensi masing-masing; TUNTAS hanya mengakses studio resmi dan tidak mendistribusikan ulang bobot model.
        </footer>
      </div>
    </main>
  );
}
