"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Kind = "Penjualan" | "Pemasukan" | "Pengeluaran";
type Transaction = { id: string; date: string; kind: Kind; category: string; description: string; amount: number; method: string; source?: string; sourceId?: string; productId?: string; quantity?: number; costOfGoods?: number; unitCostSnapshot?: number };
const KEY = "tuntas.cashbook.v1";
const kinds: Kind[] = ["Penjualan", "Pemasukan", "Pengeluaran"];
const categories: Record<Kind, string[]> = {
  Penjualan: ["Produk", "Jasa", "Affiliate", "Lainnya"],
  Pemasukan: ["Modal", "Bonus", "Komisi", "Pendapatan lain"],
  Pengeluaran: ["Bahan baku", "Operasional", "Transportasi", "Iklan", "Kemasan", "Gaji", "Lainnya"],
};
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
const monthNow = () => today().slice(0,7);
const money = (n: number) => new Intl.NumberFormat("id-ID", { style:"currency", currency:"IDR", maximumFractionDigits:0 }).format(Number.isFinite(n) ? n : 0);
const id = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);

export default function Cashbook() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [ready, setReady] = useState(false);
  const [date, setDate] = useState(today());
  const [kind, setKind] = useState<Kind>("Penjualan");
  const [category, setCategory] = useState("Produk");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Tunai");
  const [period, setPeriod] = useState(monthNow());
  const [filter, setFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed.items)) setItems(parsed.items); }
    } catch { /* corrupted local data is left untouched until user restores a backup */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify({ version:1, items })); }, [ready, items]);

  const visible = useMemo(() => items.filter(x => x.date.startsWith(period) && (filter === "Semua" || x.kind === filter) && (!query || (x.description + " " + x.category + " " + x.method).toLowerCase().includes(query.toLowerCase()))).sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), [items,period,filter,query]);
  const summary = useMemo(() => {
    const rows = items.filter(x => x.date.startsWith(period));
    const sales = rows.filter(x => x.kind === "Penjualan").reduce((s,x) => s+x.amount,0);
    const income = rows.filter(x => x.kind === "Pemasukan").reduce((s,x) => s+x.amount,0);
    const expense = rows.filter(x => x.kind === "Pengeluaran").reduce((s,x) => s+x.amount,0);
    return { sales, income, expense, net: sales + income - expense, count: rows.length };
  }, [items,period]);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(amount);
    if (!description.trim() || !date || !Number.isFinite(value) || value <= 0) return;
    setItems(current => [{ id:id(), date, kind, category, description:description.trim(), amount:value, method }, ...current]);
    setDescription(""); setAmount("");
  }
  function startEdit(item: Transaction) {
    setEditingId(item.id);
    setDate(item.date);
    setKind(item.kind);
    setCategory(item.category);
    setDescription(item.description);
    setAmount(String(item.amount));
    setMethod(item.method || "Tunai");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cancelEdit() {
    setEditingId(null);
    setDate(today());
    setKind("Penjualan");
    setCategory("Produk");
    setDescription("");
    setAmount("");
    setMethod("Tunai");
  }
  function exportCsv() {
    const rows = [["Tanggal","Jenis","Kategori","Keterangan","Nominal","Metode"], ...visible.map(x => [x.date,x.kind,x.category,x.description,String(x.amount),x.method])];
    const csv = "\uFEFF" + rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g,'""') + '"').join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href=url; a.download="tuntas-buku-kas-"+period+".csv"; a.click(); URL.revokeObjectURL(url);
  }
  function exportJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version:1, exportedAt:new Date().toISOString(), items },null,2)], {type:"application/json"}));
    const a=document.createElement("a"); a.href=url; a.download="tuntas-buku-kas-backup.json"; a.click(); URL.revokeObjectURL(url);
  }
  async function importJson(file?: File) {
    if (!file) return;
    try {
      const data=JSON.parse(await file.text());
      if (!Array.isArray(data.items) || !data.items.every((x: Transaction) => x && typeof x.id==="string" && typeof x.date==="string" && kinds.includes(x.kind) && Number.isFinite(x.amount) && x.amount>0)) throw new Error("invalid");
      if (!window.confirm("Impor akan mengganti seluruh catatan buku kas di perangkat ini. Lanjutkan?")) return;
      setItems(data.items);
    } catch { window.alert("File cadangan tidak valid atau formatnya tidak dikenali."); }
  }

  return <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
    <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
    <header className="mt-8 max-w-3xl"><p className="eyebrow">Business & Finance · Buku Kas</p><h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Catat uang masuk dan keluar.</h1><p className="mt-4 text-sm leading-7 text-muted">Catat penjualan, pemasukan, dan pengeluaran usaha atau pribadi. Lihat ringkasan bulanan, cari transaksi, lalu ekspor laporan. Semua data tersimpan di browser perangkat ini.</p></header>
    <section className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[["Penjualan",summary.sales],["Pemasukan lain",summary.income],["Pengeluaran",summary.expense],["Selisih periode",summary.net]].map(([label,value])=><article key={String(label)} className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">{label}</p><p className="mt-2 break-words text-xl font-black sm:text-2xl">{money(Number(value))}</p></article>)}
    </section>
    <div className="mt-5 flex flex-wrap items-center gap-2"><label className="text-xs font-bold text-muted">Periode <input type="month" value={period} onChange={e=>setPeriod(e.target.value)} className="ml-2 rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink"/></label><span className="flex-1"/><button onClick={exportCsv} className="rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-bold">Ekspor CSV</button><button onClick={exportJson} className="rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-bold">Backup JSON</button><label className="cursor-pointer rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-bold">Impor backup<input type="file" accept=".json,application/json" className="sr-only" onChange={e=>{void importJson(e.target.files?.[0]);e.currentTarget.value="";}}/></label></div>
    <div className="mt-6 grid gap-5 lg:grid-cols-[.82fr_1.18fr]">
      <section className="surface h-fit rounded-3xl p-5 sm:p-6"><h2 className="text-lg font-extrabold">{editingId ? "Edit transaksi" : "Tambah transaksi"}</h2><form onSubmit={add} className="mt-4 space-y-4">
        <label className="block text-sm font-bold">Jenis transaksi<select value={kind} onChange={e=>{const v=e.target.value as Kind;setKind(v);setCategory(categories[v][0]);}} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm">{kinds.map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="block text-sm font-bold">Keterangan<input required maxLength={100} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Contoh: Penjualan produk A" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm outline-none focus:border-brand"/></label>
        <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-bold">Tanggal<input required type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-2 py-3 text-sm"/></label><label className="block text-sm font-bold">Nominal (Rp)<input required type="number" min="1" step="1" inputMode="numeric" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0" className="mt-2 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label></div>
        <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-bold">Kategori<select value={category} onChange={e=>setCategory(e.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-2 py-3 text-sm">{categories[kind].map(x=><option key={x}>{x}</option>)}</select></label><label className="block text-sm font-bold">Metode<select value={method} onChange={e=>setMethod(e.target.value)} className="mt-2 w-full min-w-0 rounded-xl border border-ink/15 bg-white px-2 py-3 text-sm">{["Tunai","Transfer","QRIS","E-wallet","Marketplace","Lainnya"].map(x=><option key={x}>{x}</option>)}</select></label></div>
        <div className="flex gap-2"><button className="flex-1 rounded-xl bg-brand px-5 py-3 font-extrabold text-white hover:bg-[#12573f]">{editingId ? "Simpan perubahan" : "Simpan transaksi +"}</button>{editingId&&<button type="button" onClick={cancelEdit} className="rounded-xl border border-ink/15 px-4 py-3 text-sm font-bold">Batal</button>}</div>{editingId&&<p className="text-xs leading-5 text-amber-800">Catatan: mengubah transaksi yang berasal dari Stok tidak mengubah riwayat stok. Pastikan jumlah dan HPP pada kedua modul tetap sesuai.</p>}
      </form><p className="mt-4 text-xs leading-5 text-muted">Selisih periode = penjualan + pemasukan lain − pengeluaran. Ini ringkasan arus kas, bukan laporan laba akuntansi atau saldo rekening bank.</p></section>
      <section className="surface rounded-3xl p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Riwayat transaksi</h2><p className="mt-1 text-xs text-muted">{summary.count} transaksi pada periode ini</p></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs font-bold"><option>Semua</option>{kinds.map(x=><option key={x}>{x}</option>)}</select></div>
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari keterangan, kategori, metode..." className="mt-4 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/>
        <div className="mt-4 space-y-2">{visible.length===0?<p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted">Belum ada transaksi untuk filter ini.</p>:visible.map(x=><article key={x.id} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-3"><div className={`mt-1 h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-sm font-black ${x.kind==="Pengeluaran"?"bg-red-50 text-red-700":"bg-emerald-50 text-emerald-800"}`}>{x.kind==="Pengeluaran"?"−":"+"}</div><div className="min-w-0 flex-1"><p className="break-words text-sm font-bold">{x.description}</p><p className="mt-1 text-[11px] text-muted">{x.date} · {x.category} · {x.method}</p><p className={`mt-1 text-sm font-extrabold ${x.kind==="Pengeluaran"?"text-red-700":"text-emerald-800"}`}>{x.kind==="Pengeluaran"?"−":"+"}{money(x.amount)}</p></div><div className="flex shrink-0 flex-col gap-1"><button type="button" onClick={()=>startEdit(x)} className="rounded-lg px-2 py-1 text-xs font-bold text-brand hover:bg-brand/5">Edit</button><button type="button" onClick={()=>{if(window.confirm("Hapus transaksi ini? Riwayat stok tidak ikut berubah.")){setItems(v=>v.filter(y=>y.id!==x.id));if(editingId===x.id)cancelEdit();}}} className="rounded-lg px-2 py-1 text-xs font-bold text-muted hover:bg-red-50 hover:text-red-700">Hapus</button></div></article>)}</div>
      </section>
    </div>
    <p className="mt-6 text-xs leading-5 text-muted">Privasi: data disimpan di localStorage browser ini. Hapus data browser dapat menghilangkan catatan. Rutin unduh backup JSON. Belum ada sinkronisasi cloud atau integrasi rekening otomatis.</p>
  </main>;
}
