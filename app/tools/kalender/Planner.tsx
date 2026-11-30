"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Category = "Planner" | "Tabungan" | "Challenge" | "Diet" | "Olahraga" | "Kebiasaan" | "Konten" | "Akademik" | "Keuangan";
type Entry = { id: string; title: string; date: string; category: Category; note: string; done: boolean };
type Goal = { name: string; target: number; saved: number };

const KEY = "tuntas-calendar-v1";
const categories: Category[] = ["Planner", "Tabungan", "Challenge", "Diet", "Olahraga", "Kebiasaan", "Konten", "Akademik", "Keuangan"];
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const icsEscape = (value: string) => value.replace(/\\\\/g, "\\\\\\\\").replace(/;/g, "\\\\;").replace(/,/g, "\\\\,").replace(/\\r?\\n/g, "\\\\n");
const calendarDate = (value: string) => value.replace(/-/g, "");
const nextDate = (value: string) => { const d = new Date(value + "T12:00:00"); d.setDate(d.getDate() + 1); return calendarDate([d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-")); };
const googleCalendarUrl = (entry: Entry) => {
  const params = new URLSearchParams({ action: "TEMPLATE", text: entry.title, dates: `${calendarDate(entry.date)}/${nextDate(entry.date)}`, details: [entry.category, entry.note].filter(Boolean).join(" — ") });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

export default function Planner() {
  const [tab, setTab] = useState<"agenda"|"tabungan"|"kebiasaan">("agenda");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [goal, setGoal] = useState<Goal>({ name: "Target tabungan", target: 1000000, saved: 0 });
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today());
  const [category, setCategory] = useState<Category>("Planner");
  const [note, setNote] = useState("");
  const [deposit, setDeposit] = useState("");
  const [filter, setFilter] = useState("Semua");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
        if (parsed.goal && typeof parsed.goal === "object") setGoal(parsed.goal);
      }
    } catch { /* corrupted local data is ignored; user can restore from a JSON backup */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ entries, goal }));
  }, [entries, goal, ready]);

  const visible = useMemo(() => entries
    .filter(e => filter === "Semua" || e.category === filter)
    .sort((a,b) => a.date.localeCompare(b.date)), [entries, filter]);
  const habits = visible.filter(e => ["Kebiasaan","Diet","Olahraga","Challenge"].includes(e.category));
  const progress = goal.target > 0 ? Math.min(100, Math.round(goal.saved / goal.target * 100)) : 0;

  function addEntry(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setEntries(current => [...current, { id: crypto.randomUUID(), title: title.trim(), date, category, note: note.trim(), done: false }]);
    setTitle(""); setNote("");
  }

  function exportCalendar() {
    const events = entries.map(item => [
      "BEGIN:VEVENT",
      `UID:${item.id}@tuntas.local`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\\.\\d{3}/, "")}`,
      `DTSTART;VALUE=DATE:${calendarDate(item.date)}`,
      `DTEND;VALUE=DATE:${nextDate(item.date)}`,
      `SUMMARY:${icsEscape(item.title)}`,
      `DESCRIPTION:${icsEscape([item.category, item.note, item.done ? "Status: selesai" : "Status: belum selesai"].filter(Boolean).join(" — "))}`,
      "END:VEVENT"
    ].join("\\r\\n")).join("\\r\\n");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TUNTAS//Calendar//ID", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", events, "END:VCALENDAR"].join("\\r\\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "tuntas-agenda.ics"; a.click(); URL.revokeObjectURL(url);
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify({ version: 1, entries, goal }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "tuntas-kalender-backup.json"; a.click(); URL.revokeObjectURL(url);
  }
  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.entries) || !data.goal) throw new Error("Format backup tidak sesuai.");
      setEntries(data.entries); setGoal(data.goal);
    } catch { alert("File backup tidak valid."); }
  }

  return <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
    <a href="/tuntas/" className="inline-flex text-sm font-bold text-muted hover:text-brand">← Kembali ke TUNTAS</a>
    <header className="mt-8 max-w-3xl">
      <p className="eyebrow">Calendar & Productivity</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Kalender & Planner.</h1>
      <p className="mt-4 text-sm leading-7 text-muted sm:text-base">Atur agenda, tabungan, challenge, kebiasaan, olahraga, diet, konten, akademik, dan keuangan dalam satu tempat. Data tersimpan di browser perangkat ini.</p>
    </header>

    <div className="mt-7 flex flex-wrap gap-2">
      {([["agenda","Agenda"],["tabungan","Tabungan"],["kebiasaan","Kebiasaan & challenge"]] as const).map(([id,label]) =>
        <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2.5 text-sm font-bold ${tab===id ? "bg-brand text-white" : "border border-ink/15 bg-white text-ink"}`}>{label}</button>
      )}
      <span className="flex-1" />
      <button onClick={exportCalendar} className="rounded-full border border-brand/30 bg-brand/5 px-4 py-2.5 text-xs font-bold text-brand">Ekspor Google Calendar (.ics)</button><button onClick={exportBackup} className="rounded-full border border-ink/15 px-4 py-2.5 text-xs font-bold">Ekspor backup</button>
      <label className="cursor-pointer rounded-full border border-ink/15 px-4 py-2.5 text-xs font-bold">Impor backup<input type="file" accept="application/json,.json" className="hidden" onChange={e => importBackup(e.target.files?.[0])}/></label>
    </div>

    {tab === "agenda" && <section className="mt-6 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <form onSubmit={addEntry} className="surface h-fit rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">Tambah agenda</h2>
        <label className="mt-5 block text-sm font-bold">Nama kegiatan<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Contoh: Rekam video produk" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal outline-none focus:border-brand"/></label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">Tanggal<input type="date" required value={date} onChange={e=>setDate(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal"/></label>
          <label className="block text-sm font-bold">Kategori<select value={category} onChange={e=>setCategory(e.target.value as Category)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal">{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        </div>
        <label className="mt-4 block text-sm font-bold">Catatan (opsional)<textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} placeholder="Detail atau pengingat..." className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal outline-none"/></label>
        <button className="mt-5 w-full rounded-xl bg-brand px-5 py-3 font-extrabold text-white">Simpan agenda</button>
      </form>
      <div className="surface rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Daftar agenda</h2><p className="mt-1 text-xs text-muted">{entries.length} kegiatan tersimpan</p></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm"><option>Semua</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="mt-5 space-y-3">
          {visible.length===0 ? <p className="rounded-2xl bg-slate-50 p-5 text-sm text-muted">Belum ada agenda. Tambahkan kegiatan pertama.</p> : visible.map(item=><article key={item.id} className="flex gap-3 rounded-2xl border border-ink/10 p-4">
            <input type="checkbox" checked={item.done} onChange={e=>setEntries(v=>v.map(x=>x.id===item.id?{...x,done:e.target.checked}:x))} className="mt-1 h-4 w-4 accent-emerald-700"/>
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-brand">{item.date}</span><span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand">{item.category}</span></div><p className={`mt-1 font-bold ${item.done?"line-through text-muted":""}`}>{item.title}</p>{item.note&&<p className="mt-1 text-xs leading-5 text-muted">{item.note}</p>}</div>
            <div className="flex shrink-0 flex-col items-end gap-2"><a href={googleCalendarUrl(item)} target="_blank" rel="noreferrer" className="rounded-lg border border-brand/20 px-2 py-1 text-[10px] font-bold text-brand">Google Calendar ↗</a><button aria-label="Hapus agenda" onClick={()=>setEntries(v=>v.filter(x=>x.id!==item.id))} className="px-2 text-lg text-muted hover:text-red-600">×</button></div>
          </article>)}
        </div>
      </div>
    </section>}

    {tab === "tabungan" && <section className="surface mt-6 max-w-3xl rounded-3xl p-5 sm:p-7">
      <p className="eyebrow">Savings tracker</p><h2 className="mt-2 text-2xl font-black">Bangun target tabungan.</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">Nama target<input value={goal.name} onChange={e=>setGoal(g=>({...g,name:e.target.value}))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal"/></label>
        <label className="text-sm font-bold">Target nominal (Rp)<input type="number" min="1" value={goal.target} onChange={e=>setGoal(g=>({...g,target:Math.max(0,Number(e.target.value)||0)}))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 font-normal"/></label>
      </div>
      <div className="mt-6 rounded-2xl bg-brand/5 p-5"><div className="flex items-end justify-between gap-3"><div><p className="text-xs text-muted">Terkumpul</p><p className="mt-1 text-2xl font-black">{money(goal.saved)}</p></div><p className="text-sm font-extrabold text-brand">{progress}%</p></div><div className="mt-4 h-3 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-brand transition-all" style={{width:progress+"%"}}/></div><p className="mt-2 text-xs text-muted">Sisa target: {money(Math.max(0,goal.target-goal.saved))}</p></div>
      <form className="mt-5 flex flex-wrap gap-3" onSubmit={e=>{e.preventDefault();const n=Math.max(0,Number(deposit)||0);if(n){setGoal(g=>({...g,saved:g.saved+n}));setDeposit("");}}}><input type="number" min="1" value={deposit} onChange={e=>setDeposit(e.target.value)} placeholder="Nominal setoran" className="min-w-0 flex-1 rounded-xl border border-ink/15 bg-white px-3 py-3"/><button className="rounded-xl bg-brand px-5 py-3 font-bold text-white">Tambah setoran</button></form>
      <p className="mt-4 text-xs leading-5 text-muted">Catatan: versi awal mencatat total tabungan, belum terhubung ke rekening atau transaksi bank.</p>
    </section>}

    {tab === "kebiasaan" && <section className="surface mt-6 rounded-3xl p-5 sm:p-7">
      <p className="eyebrow">Habit & challenge tracker</p><h2 className="mt-2 text-2xl font-black">Kebiasaan kecil, konsisten.</h2><p className="mt-2 text-sm text-muted">Buat agenda kategori Kebiasaan, Diet, Olahraga, atau Challenge melalui tab Agenda. Tandai checklist saat selesai.</p>
      <div className="mt-5 space-y-3">{habits.map(item=><div key={item.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 p-4"><input type="checkbox" checked={item.done} onChange={e=>setEntries(v=>v.map(x=>x.id===item.id?{...x,done:e.target.checked}:x))} className="h-4 w-4 accent-emerald-700"/><div className="min-w-0 flex-1"><p className={`font-bold ${item.done?"line-through text-muted":""}`}>{item.title}</p><p className="mt-1 text-xs text-muted">{item.date} · {item.category}</p></div></div>)}{habits.length===0&&<p className="rounded-2xl bg-slate-50 p-5 text-sm text-muted">Belum ada checklist kebiasaan. Tambahkan melalui Agenda.</p>}</div>
    </section>}
    <p className="mt-6 text-xs leading-5 text-muted">Privasi: data tersimpan di localStorage browser ini, tidak tersinkron otomatis ke perangkat lain. Gunakan ekspor backup untuk menyimpan salinan. Agenda dapat dikirim satu per satu ke Google Calendar atau diimpor sekaligus melalui file .ics. Ini bukan sinkronisasi otomatis dua arah.</p>
  </main>;
}
