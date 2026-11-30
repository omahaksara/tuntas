"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type Product = { id:string; name:string; category:string; description:string; price:number; cost:number; stock:number; image:string; active:boolean };
const KEY="tuntas.catalog.v1";
const fmt=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number.isFinite(n)?n:0);
const makeId=()=>typeof crypto!=="undefined"&&"randomUUID"in crypto?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);
const blank=():Product=>({id:makeId(),name:"",category:"Menu utama",description:"",price:0,cost:0,stock:0,image:"",active:true});

export default function CatalogMaker(){
 const [items,setItems]=useState<Product[]>([]);
 const [ready,setReady]=useState(false);
 const [form,setForm]=useState<Product>(blank());
 const [editing,setEditing]=useState<string|null>(null);
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("Semua");
 const [showInactive,setShowInactive]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const data=JSON.parse(raw);if(Array.isArray(data.items))setItems(data.items);}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)localStorage.setItem(KEY,JSON.stringify({version:1,items}));},[ready,items]);
 const categories=useMemo(()=>["Semua",...Array.from(new Set(items.map(x=>x.category).filter(Boolean)))],[items]);
 const filtered=useMemo(()=>items.filter(x=>(showInactive||x.active)&&(category==="Semua"||x.category===category)&&(!query||(x.name+" "+x.description).toLowerCase().includes(query.toLowerCase()))),[items,showInactive,category,query]);
 const total=items.length,active=items.filter(x=>x.active).length;
 function save(e:FormEvent){e.preventDefault();if(!form.name.trim()||form.price<=0)return;const product={...form,name:form.name.trim(),description:form.description.trim(),category:form.category.trim()||"Lainnya"};setItems(v=>editing?v.map(x=>x.id===editing?product:x):[product,...v]);setForm(blank());setEditing(null);}
 function edit(x:Product){setForm({...x});setEditing(x.id);window.scrollTo({top:0,behavior:"smooth"});}
 function backup(){const a=document.createElement("a");const u=URL.createObjectURL(new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),items},null,2)],{type:"application/json"}));a.href=u;a.download="tuntas-katalog-backup.json";a.click();URL.revokeObjectURL(u);}
 async function restore(file?:File){if(!file)return;try{const d=JSON.parse(await file.text());if(!Array.isArray(d.items)||!d.items.every((x:Product)=>x&&typeof x.id==="string"&&typeof x.name==="string"&&Number.isFinite(x.price)))throw Error();if(!confirm("Impor akan mengganti seluruh katalog di perangkat ini. Lanjutkan?"))return;setItems(d.items);}catch{alert("File backup katalog tidak valid.");}}
 function exportCsv(){const rows=[["Nama","Kategori","Deskripsi","Harga jual","Modal","Laba kotor/unit","Stok","Status"],...filtered.map(x=>[x.name,x.category,x.description,String(x.price),String(x.cost),String(x.price-x.cost),String(x.stock),x.active?"Aktif":"Nonaktif"])];const csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const a=document.createElement("a");const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.href=u;a.download="tuntas-katalog.csv";a.click();URL.revokeObjectURL(u);}
 return <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
 <a href="/tuntas/" className="text-sm font-bold text-brand hover:underline">← Kembali ke TUNTAS</a>
 <header className="mt-8 max-w-3xl"><p className="eyebrow">Business & Finance · Katalog</p><h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">Susun menu dan katalog produk.</h1><p className="mt-4 text-sm leading-7 text-muted">Kelola daftar produk, harga jual, modal, stok sederhana, dan deskripsi. Cetak katalog atau ekspor data untuk dibagikan dan diolah.</p></header>
 <section className="mt-7 grid grid-cols-3 gap-3"><article className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">Total produk</p><p className="mt-2 text-3xl font-black">{total}</p></article><article className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">Produk aktif</p><p className="mt-2 text-3xl font-black text-brand">{active}</p></article><article className="surface rounded-2xl p-4"><p className="text-xs font-bold text-muted">Ditampilkan</p><p className="mt-2 text-3xl font-black">{filtered.length}</p></article></section>
 <section className="surface mt-6 rounded-3xl p-5 sm:p-7"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold">{editing?"Ubah produk":"Tambah produk / menu"}</h2>{editing&&<button onClick={()=>{setEditing(null);setForm(blank());}} className="text-xs font-bold text-muted">Batal edit</button>}</div>
 <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2">
 <label className="text-sm font-bold">Nama produk / menu<input required maxLength={90} value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="Contoh: Es kopi susu" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold">Kategori<input maxLength={40} value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))} placeholder="Minuman, makanan, jasa..." className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold">Harga jual (Rp)<input required type="number" min="1" step="1" value={form.price||""} onChange={e=>setForm(v=>({...v,price:Number(e.target.value)}))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold">Modal per unit (Rp)<input type="number" min="0" step="1" value={form.cost||""} onChange={e=>setForm(v=>({...v,cost:Number(e.target.value)}))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold">Stok (opsional)<input type="number" min="0" step="1" value={form.stock||""} onChange={e=>setForm(v=>({...v,stock:Number(e.target.value)}))} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold">URL gambar (opsional)<input type="url" value={form.image} onChange={e=>setForm(v=>({...v,image:e.target.value}))} placeholder="https://..." className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="text-sm font-bold sm:col-span-2">Deskripsi<textarea maxLength={280} rows={2} value={form.description} onChange={e=>setForm(v=>({...v,description:e.target.value}))} placeholder="Komposisi, ukuran, varian, atau keterangan produk" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm"/></label>
 <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={form.active} onChange={e=>setForm(v=>({...v,active:e.target.checked}))} className="h-4 w-4 accent-[#176b50]"/>Tampilkan sebagai produk aktif</label>
 <div className="rounded-xl bg-brand/5 p-3 text-sm sm:col-span-2">Estimasi laba kotor per unit: <strong>{fmt(form.price-form.cost)}</strong> · Margin: <strong>{form.price>0?((form.price-form.cost)/form.price*100).toFixed(1):"0.0"}%</strong></div>
 <button className="rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white sm:col-span-2">{editing?"Simpan perubahan":"Tambah ke katalog +"}</button></form></section>
 <div className="mt-6 flex flex-wrap items-center gap-2"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari produk..." className="min-w-[160px] flex-1 rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm"/><select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-xs font-bold">{categories.map(x=><option key={x}>{x}</option>)}</select><label className="flex items-center gap-1 text-xs font-semibold"><input type="checkbox" checked={showInactive} onChange={e=>setShowInactive(e.target.checked)}/>Nonaktif</label><button onClick={exportCsv} className="rounded-full border border-ink/15 bg-white px-3 py-2.5 text-xs font-bold">CSV</button><button onClick={backup} className="rounded-full border border-ink/15 bg-white px-3 py-2.5 text-xs font-bold">Backup</button><label className="cursor-pointer rounded-full border border-ink/15 bg-white px-3 py-2.5 text-xs font-bold">Impor<input type="file" accept=".json,application/json" className="sr-only" onChange={e=>{void restore(e.target.files?.[0]);e.currentTarget.value="";}}/></label><button onClick={()=>window.print()} className="rounded-full bg-brand px-4 py-2.5 text-xs font-bold text-white">Cetak katalog</button></div>
  <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2">
    {filtered.map((x) => (
      <article key={x.id} className="surface overflow-hidden rounded-2xl p-4 print:break-inside-avoid">
        {x.image ? <img src={x.image} alt={x.name} loading="lazy" className="mb-3 h-36 w-full rounded-xl bg-white object-cover" onError={(event) => { event.currentTarget.hidden = true; }} /> : null}
        <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-wider text-brand">{x.category}</p><h3 className="mt-1 break-words text-lg font-extrabold">{x.name}</h3></div><span className={x.active ? "rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800" : "rounded-full bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-500"}>{x.active ? "Aktif" : "Nonaktif"}</span></div>
        {x.description ? <p className="mt-2 text-xs leading-5 text-muted">{x.description}</p> : null}
        <p className="mt-3 text-lg font-black">{fmt(x.price)}</p><p className="text-[11px] text-muted">Modal {fmt(x.cost)} · Laba/unit {fmt(x.price-x.cost)} · Stok {x.stock}</p>
        <div className="mt-3 flex gap-2 print:hidden"><button onClick={() => edit(x)} className="rounded-lg border border-ink/15 px-3 py-2 text-xs font-bold">Edit</button><button onClick={() => setItems((v) => v.map((y) => y.id === x.id ? {...y, active: !y.active} : y))} className="rounded-lg border border-ink/15 px-3 py-2 text-xs font-bold">{x.active ? "Nonaktifkan" : "Aktifkan"}</button><button onClick={() => { if (window.confirm("Hapus produk ini?")) setItems((v) => v.filter((y) => y.id !== x.id)); }} className="rounded-lg px-3 py-2 text-xs font-bold text-red-700">Hapus</button></div>
      </article>
    ))}
  </section>
 {filtered.length===0&&<p className="mt-4 rounded-2xl border border-dashed border-ink/15 p-10 text-center text-sm text-muted">Belum ada produk yang cocok. Tambahkan produk melalui formulir di atas.</p>}
 <p className="mt-6 text-xs leading-5 text-muted">Data katalog tersimpan lokal di browser. Cetak katalog memakai fitur cetak browser (bisa pilih simpan sebagai PDF). Belum ada tautan katalog publik, pemesanan online, sinkronisasi stok otomatis, atau pembayaran.</p>
 <style jsx global>{`@media print { body{background:#fff!important} header>a,main>div,main>section form,main>section:first-of-type,main>section:nth-of-type(2),main>p,button,label,input,select,textarea{ } .container{width:100%;padding:0} .surface{box-shadow:none;border:1px solid #ddd} }`}</style>
 </main>;
}
