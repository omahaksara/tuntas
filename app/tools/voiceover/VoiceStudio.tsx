"use client";

const ARBO_STUDIO_URL = "https://arbo-team.github.io/arbotts-demo/";

export default function VoiceStudio() {
  return (
    <main className="min-h-screen bg-[#08110f] px-3 py-5 text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <a href="/tuntas/" className="text-xs font-bold tracking-[.2em] text-emerald-300">
          TUNTAS / CREATOR TOOLS
        </a>
        <header className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">
              Voice Studio · ArboTTS
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
              Teks jadi <span className="text-emerald-300">suara.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Mesin suara Indonesia berjalan langsung di browser. Tulis naskah, pilih persona,
              dengarkan hasilnya, lalu unduh audio WAV.
            </p>
          </div>
          <a
            href={ARBO_STUDIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-emerald-300 px-4 py-3 text-sm font-black text-[#07110d]"
          >
            Buka studio penuh ↗
          </a>
        </header>

        <section className="mt-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/[.06] p-4">
          <p className="text-sm font-bold text-emerald-100">Mesin utama: ArboTTS Paradee-8M</p>
          <p className="mt-1 text-xs leading-5 text-slate-300">
            Pemrosesan suara dilakukan di perangkat melalui WebAssembly. Unduhan model pertama
            sekitar 9 MB; model dapat disimpan di cache browser. Tidak perlu memasukkan API key
            atau alamat server sendiri.
          </p>
          <p className="mt-2 text-xs leading-5 text-amber-200">
            Catatan: fitur adaptasi karakter suara pada demo bukan kloning identitas suara penuh.
            Gunakan rekaman milik sendiri atau yang sudah mendapat izin.
          </p>
        </section>

        <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white">
          <iframe
            src={ARBO_STUDIO_URL}
            title="ArboTTS Voice Studio"
            loading="eager"
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-[82vh] min-h-[760px] w-full border-0 bg-white sm:min-h-[820px]"
            allow="autoplay; clipboard-read; clipboard-write"
          />
        </section>

        <p className="mt-3 text-center text-xs leading-5 text-slate-400">
          Jika studio tidak tampil di dalam halaman, tekan “Buka studio penuh”. Pada pemakaian
          pertama, tunggu model selesai dimuat sebelum membuat audio.
        </p>
      </div>
    </main>
  );
}
