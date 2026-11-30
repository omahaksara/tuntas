"use client";

import { useRef, useState } from "react";

const APP = "TUNTAS";
const VERSION = 1;
const STORAGE: { key: string; label: string }[] = [
  { key: "tuntas.cashbook.v1", label: "Buku Kas" },
  { key: "tuntas.catalog.v1", label: "Katalog Produk" },
  { key: "tuntas.inventory.v1", label: "Stok & Pembelian" },
  { key: "tuntas.receivables.v1", label: "Piutang & Utang" },
  { key: "tuntas.rab.v1", label: "RAB" },
  { key: "tuntas.workspace.v1", label: "Ruang Kerja" },
  { key: "tuntas-calendar-v1", label: "Kalender & Planner" },
];

type Archive = { app: string; schemaVersion: number; exportedAt: string; data: Record<string, unknown> };

function download(name: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export default function BackupCenter() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [archive, setArchive] = useState<Archive | null>(null);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const currentCount = typeof window === "undefined" ? 0 : STORAGE.filter(item => localStorage.getItem(item.key) !== null).length;
  const includedCount = archive ? Object.keys(archive.data).length : 0;

  function exportAll() {
    try {
      const data: Record<string, unknown> = {};
      for (const item of STORAGE) {
        const raw = localStorage.getItem(item.key);
        if (raw !== null) data[item.key] = JSON.parse(raw);
      }
      const result: Archive = { app: APP, schemaVersion: VERSION, exportedAt: new Date().toISOString(), data };
      download(`tuntas-backup-${new Date().toISOString().slice(0, 10)}.json`, result);
      setMessage(`Cadangan dibuat. ${Object.keys(data).length} dari ${STORAGE.length} modul memiliki data.`);
    } catch {
      setMessage("Ekspor gagal. Ada data browser yang tidak dapat dibaca sebagai JSON.");
    }
  }

  async function readFile(file?: File) {
    setArchive(null); setMessage("");
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { setMessage("File terlalu besar. Batas impor 20 MB."); return; }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isRecord(parsed) || parsed.app !== APP || parsed.schemaVersion !== VERSION || !isRecord(parsed.data)) {
        throw new Error("Struktur arsip tidak cocok.");
      }
      const allowed = new Set(STORAGE.map(item => item.key));
      const keys = Object.keys(parsed.data);
      if (!keys.length || keys.some(key => !allowed.has(key))) throw new Error("Arsip kosong atau memuat kunci data yang tidak dikenal.");
      for (const key of keys) {
        const value = parsed.data[key];
        if (value === undefined || typeof value === "function") throw new Error("Ada isi arsip yang tidak valid.");
        JSON.stringify(value);
      }
      setArchive({ app: APP, schemaVersion: VERSION, exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "Tidak diketahui", data: parsed.data });
      setFileName(file.name);
      setMessage("Arsip valid. Periksa daftar modul sebelum memulihkan data.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "File cadangan tidak valid.");
    }
  }

  function restore() {
    if (!archive || busy) return;
    const labels = STORAGE.filter(item => Object.prototype.hasOwnProperty.call(archive.data, item.key)).map(item => item.label);
    if (!window.confirm(`Pulihkan ${labels.length} modul dari arsip ini? Data saat ini pada modul yang tercantum akan diganti. Modul yang tidak ada di arsip tidak diubah.`)) return;
    setBusy(true);
    const rollback = new Map<string, string | null>();
    try {
      for (const item of STORAGE) if (Object.prototype.hasOwnProperty.call(archive.data, item.key)) rollback.set(item.key, localStorage.getItem(item.key));
      for (const [key, value] of Object.entries(archive.data)) localStorage.setItem(key, JSON.stringify(value));
      setMessage(`Pemulihan selesai untuk ${labels.length} modul. Muat ulang halaman agar semua modul membaca data terbaru.`);
      setArchive(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      for (const [key, value] of rollback) {
        try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* best-effort rollback */ }
      }
      setMessage("Pemulihan gagal karena kapasitas penyimpanan atau izin browser. Perubahan dibatalkan sebisa mungkin.");
    } finally { setBusy(false); }
  }

  return <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
    <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
    <header className="mt-8 max-w-3xl">
      <p className="eyebrow">Data protection · Local backup</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Pusat Backup & Restore.</h1>
      <p className="mt-4 text-sm leading-7 text-muted">Cadangkan atau pulihkan data modul TUNTAS dalam satu file JSON. Proses berjalan di browser; file tidak dikirim ke server.</p>
    </header>

    <section className="surface mt-7 rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm font-extrabold">Status data lokal</p><p className="mt-1 text-xs text-muted">{currentCount} dari {STORAGE.length} modul memiliki data tersimpan di browser ini.</p></div>
        <span className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">Penyimpanan perangkat</span>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {STORAGE.map(item => {
          const exists = typeof window !== "undefined" && localStorage.getItem(item.key) !== null;
          return <div key={item.key} className="flex items-center justify-between rounded-xl border border-ink/10 bg-white/70 px-4 py-3"><span className="text-sm font-semibold">{item.label}</span><span className={`text-xs font-bold ${exists ? "text-brand" : "text-muted"}`}>{exists ? "Ada data" : "Belum ada"}</span></div>;
        })}
      </div>
      <button type="button" onClick={exportAll} className="mt-5 w-full rounded-full bg-brand px-5 py-3.5 text-sm font-extrabold text-white hover:bg-[#12573f]">Unduh Backup Semua Modul ↓</button>
    </section>

    <section className="surface mt-5 rounded-3xl p-5 sm:p-7">
      <h2 className="text-lg font-extrabold">Pulihkan dari file cadangan</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Pilih file JSON hasil ekspor TUNTAS. Data hanya akan diganti pada modul yang tercantum di dalam arsip.</p>
      <label className="mt-4 inline-flex cursor-pointer rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-bold hover:border-brand/40">Pilih file JSON<input ref={inputRef} type="file" accept="application/json,.json" className="sr-only" onChange={e => { void readFile(e.target.files?.[0]); }} /></label>
      {archive && <div className="mt-5 rounded-2xl border border-brand/20 bg-brand/5 p-4">
        <p className="text-sm font-extrabold">Arsip siap dipulihkan</p>
        <p className="mt-1 text-xs text-muted">{fileName} · Dibuat: {archive.exportedAt} · {includedCount} modul</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{STORAGE.filter(item => Object.prototype.hasOwnProperty.call(archive.data, item.key)).map(item => <li key={item.key} className="text-sm font-semibold">✓ {item.label}</li>)}</ul>
        <button type="button" disabled={busy} onClick={restore} className="mt-4 w-full rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50">{busy ? "Memulihkan..." : "Pulihkan data terpilih"}</button>
      </div>}
      {message && <p role="status" className="mt-4 rounded-xl bg-black/5 px-4 py-3 text-sm leading-6">{message}</p>}
    </section>

    <aside className="mt-5 rounded-2xl border border-amber-500/25 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
      <strong>Penting:</strong> simpan file backup di tempat aman (misalnya penyimpanan pribadi). Memulihkan arsip akan mengganti data lokal pada modul yang ada di arsip. Modul lain yang tidak tercantum tidak disentuh. Backup ini tidak mencakup file media asli atau data yang belum pernah disimpan oleh modul.
    </aside>
    <p className="mt-5 text-xs leading-6 text-muted">Batasan: backup hanya mencakup kunci data TUNTAS yang didaftarkan pada versi ini. Data antarperangkat tetap dipindahkan secara manual melalui file JSON; belum ada sinkronisasi cloud.</p>
  </main>;
}
