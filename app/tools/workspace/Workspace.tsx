"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Task = { id: string; title: string; category: string; due: string; done: boolean; createdAt: number };
type Note = { id: string; title: string; body: string; updatedAt: number };
const STORAGE_KEY = "tuntas.workspace.v1";
const categories = ["Pribadi", "Mengajar", "Konten", "Usaha", "Administrasi", "Lainnya"];

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
}

export default function Workspace() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pribadi");
  const [due, setDue] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("Semua");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { tasks?: Task[]; notes?: Note[] };
        setTasks(Array.isArray(saved.tasks) ? saved.tasks : []);
        setNotes(Array.isArray(saved.notes) ? saved.notes : []);
      }
    } catch {
      // Keep the workspace usable if local browser data is damaged.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, notes }));
  }, [ready, tasks, notes]);

  const remaining = useMemo(() => tasks.filter(task => !task.done).length, [tasks]);
  const visibleTasks = useMemo(() => {
    const filtered = filter === "Selesai" ? tasks.filter(task => task.done)
      : filter === "Belum selesai" ? tasks.filter(task => !task.done)
      : tasks;
    return [...filtered].sort((a, b) => Number(a.done) - Number(b.done) || (a.due || "9999").localeCompare(b.due || "9999") || b.createdAt - a.createdAt);
  }, [tasks, filter]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setTasks(current => [{ id: makeId(), title: title.trim(), category, due, done: false, createdAt: Date.now() }, ...current]);
    setTitle("");
    setDue("");
  }

  function addNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    setNotes(current => [{ id: makeId(), title: noteTitle.trim() || "Catatan baru", body: noteBody.trim(), updatedAt: Date.now() }, ...current]);
    setNoteTitle("");
    setNoteBody("");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), tasks, notes }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tuntas-workspace-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function importData(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { tasks?: Task[]; notes?: Note[] };
        if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.notes)) throw new Error("Format tidak cocok");
        setTasks(parsed.tasks);
        setNotes(parsed.notes);
      } catch {
        window.alert("File cadangan tidak valid atau bukan hasil ekspor TUNTAS.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
      <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
      <header className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Workspace · Ruang kerja pribadi</p><h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Biar kerjaan tertata.</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Kumpulkan tugas, tenggat, dan catatan dalam satu tempat. Data tersimpan di browser perangkat ini, bukan di server.</p></div>
        <button type="button" onClick={exportData} className="rounded-full border border-ink/15 bg-white px-4 py-3 text-sm font-extrabold hover:border-brand/40">Cadangkan data ↓</button>
      </header>

      <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">Semua tugas</p><p className="mt-2 text-3xl font-black">{tasks.length}</p></div>
        <div className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">Belum selesai</p><p className="mt-2 text-3xl font-black text-brand">{remaining}</p></div>
        <div className="surface col-span-2 rounded-2xl p-4 sm:col-span-1"><p className="text-xs font-bold text-muted">Catatan tersimpan</p><p className="mt-2 text-3xl font-black">{notes.length}</p></div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <section className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">Tambah pekerjaan</h2>
          <form onSubmit={addTask} className="mt-4 space-y-4">
            <label className="block text-sm font-bold">Apa yang perlu dikerjakan?<input value={title} onChange={e => setTitle(e.target.value)} required maxLength={140} placeholder="Contoh: siapkan bahan ajar besok" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold">Kategori<select value={category} onChange={e => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm">{categories.map(item => <option key={item}>{item}</option>)}</select></label>
              <label className="block text-sm font-bold">Tenggat<input type="date" value={due} onChange={e => setDue(e.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm" /></label>
            </div>
            <button className="w-full rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white hover:bg-[#12573f]">Tambah ke daftar +</button>
          </form>
          <div className="mt-7 border-t border-ink/10 pt-5">
            <h3 className="text-sm font-extrabold">Pindahkan data antar perangkat</h3>
            <p className="mt-1 text-xs leading-5 text-muted">Ekspor cadangan di perangkat lama, lalu impor file JSON di perangkat baru.</p>
            <label className="mt-3 inline-flex cursor-pointer rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-bold hover:border-brand/40">Impor cadangan<input type="file" accept="application/json,.json" className="sr-only" onChange={e => { importData(e.target.files?.[0]); e.currentTarget.value = ""; }} /></label>
          </div>
        </section>

        <section className="surface rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-extrabold">Daftar pekerjaan</h2><select aria-label="Filter tugas" value={filter} onChange={e => setFilter(e.target.value)} className="rounded-full border border-ink/15 bg-white px-3 py-2 text-xs font-bold"><option>Semua</option><option>Belum selesai</option><option>Selesai</option></select></div>
          <div className="mt-4 space-y-2">
            {visibleTasks.length === 0 && <div className="rounded-2xl border border-dashed border-ink/15 p-8 text-center"><p className="text-sm font-bold">Belum ada pekerjaan di sini.</p><p className="mt-1 text-xs text-muted">Tambahkan tugas pertama dari formulir.</p></div>}
            {visibleTasks.map(task => <article key={task.id} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-3"><input type="checkbox" checked={task.done} onChange={e => setTasks(current => current.map(item => item.id === task.id ? { ...item, done: e.target.checked } : item))} className="mt-1 h-4 w-4 accent-[#176b50]" aria-label={task.done ? "Tandai belum selesai" : "Tandai selesai"} /><div className="min-w-0 flex-1"><p className={`break-words text-sm font-bold ${task.done ? "text-muted line-through" : ""}`}>{task.title}</p><p className="mt-1 text-[11px] text-muted">{task.category}{task.due ? " · Tenggat " + new Date(task.due + "T00:00:00").toLocaleDateString("id-ID") : ""}</p></div><button type="button" onClick={() => setTasks(current => current.filter(item => item.id !== task.id))} className="rounded-lg px-2 py-1 text-xs font-bold text-muted hover:bg-red-50 hover:text-red-700" aria-label="Hapus tugas">Hapus</button></article>)}
          </div>
        </section>
      </div>

      <section className="surface mt-5 rounded-3xl p-5 sm:p-7">
        <div><h2 className="text-lg font-extrabold">Catatan cepat</h2><p className="mt-1 text-xs text-muted">Simpan ide, draf, atau hal yang tidak boleh terlupa.</p></div>
        <form onSubmit={addNote} className="mt-4 grid gap-3 md:grid-cols-[.7fr_1.3fr_auto]">
          <input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} maxLength={100} placeholder="Judul catatan" className="rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          <textarea value={noteBody} onChange={e => setNoteBody(e.target.value)} rows={2} maxLength={4000} placeholder="Tulis catatan di sini..." className="resize-y rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          <button className="rounded-xl bg-ink px-5 py-3 text-sm font-extrabold text-white hover:bg-brand">Simpan</button>
        </form>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {notes.map(note => <article key={note.id} className="rounded-2xl border border-ink/10 bg-white/70 p-4"><div className="flex items-start justify-between gap-3"><h3 className="text-sm font-extrabold">{note.title}</h3><button type="button" onClick={() => setNotes(current => current.filter(item => item.id !== note.id))} className="text-xs font-bold text-muted hover:text-red-700">Hapus</button></div><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted">{note.body}</p></article>)}
        </div>
      </section>
      <p className="mt-5 text-xs leading-6 text-muted">Privasi dan batasan: tugas dan catatan hanya tersimpan pada penyimpanan lokal browser ini. Membersihkan data situs dapat menghapusnya. Gunakan Cadangkan data secara berkala. Sinkronisasi cloud, akun pengguna, dan AI yang dapat menjalankan tindakan belum terhubung.</p>
    </main>
  );
}
