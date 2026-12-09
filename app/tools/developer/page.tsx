"use client";

import { useMemo, useState } from "react";

const AGENT_OFFICE = "https://agent-office-rose.vercel.app/repository-lab";

export default function DeveloperToolsHandoff() {
  const [mode, setMode] = useState<"scout" | "bug-hunt">("scout");
  const [query, setQuery] = useState("Indonesian text to speech browser wasm");
  const [repository, setRepository] = useState("");
  const href = useMemo(() => {
    const params = new URLSearchParams();
    params.set("tool", mode);
    if (mode === "scout") params.set("task", query.trim());
    else if (repository.trim()) params.set("repo", repository.trim());
    return AGENT_OFFICE + "?" + params.toString();
  }, [mode, query, repository]);

  return <main className="min-h-screen px-4 py-10 sm:px-8">
    <div className="mx-auto max-w-3xl">
      <a href="/tuntas/" className="text-sm font-bold text-brand">← Kembali ke TUNTAS</a>
      <div className="mt-6 surface rounded-3xl p-6 sm:p-9">
        <p className="eyebrow">Developer tools · Agent Office</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Cari kode. Temukan bug. Lebih cepat selesai.</h1>
        <p className="mt-3 text-sm leading-7 text-muted">TUNTAS terhubung ke pusat Repository Scout dan Bug Hunter di Agent Office. Proses analisis berlangsung di ruang privat setelah kamu masuk.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setMode("scout")} className={"rounded-2xl border p-4 text-left " + (mode === "scout" ? "border-brand bg-brand-soft" : "border-ink/10 bg-white")}><strong className="block">Repository Scout</strong><span className="mt-1 block text-xs leading-5 text-muted">Cari repositori, library, model, dan lisensinya.</span></button>
          <button type="button" onClick={() => setMode("bug-hunt")} className={"rounded-2xl border p-4 text-left " + (mode === "bug-hunt" ? "border-brand bg-brand-soft" : "border-ink/10 bg-white")}><strong className="block">Bug Hunter</strong><span className="mt-1 block text-xs leading-5 text-muted">Analisis log, konfigurasi, dan status GitHub Actions.</span></button>
        </div>
        {mode === "scout" ? <label className="mt-6 block text-sm font-bold">Apa yang ingin dicari?<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Contoh: image compression wasm" className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3 font-normal" /></label> : <label className="mt-6 block text-sm font-bold">Repositori yang akan diperiksa<input value={repository} onChange={event => setRepository(event.target.value)} placeholder="pemilik/nama" className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3 font-normal" /></label>}
        <a href={href} target="_blank" rel="noreferrer" className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white hover:bg-[#12573f]">Lanjutkan di Agent Office ↗</a>
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950"><strong>Privasi:</strong> Jangan tempel API key, token, password, atau log yang berisi data pribadi. TUNTAS hanya mengirim kata kunci pencarian atau nama repositori. Untuk analisis bug, tempel log yang sudah disamarkan setelah masuk ke Agent Office.</div>
        <p className="mt-4 text-xs leading-5 text-muted">Tahap ini menganalisis repositori publik. Diagnosis bug belum otomatis mengubah file atau membuat pull request. Tidak ada API berbayar yang dipanggil.</p>
      </div>
    </div>
  </main>;
}
