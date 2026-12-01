"use client";

import { useMemo, useState } from "react";

const idr = (n:number) => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number.isFinite(n)?n:0);
const safe = (v:number) => Number.isFinite(v) ? Math.max(0,v) : 0;

export default function KalkulatorHarian() {
  const [tab,setTab]=useState<"diskon"|"cicilan"|"banding">("diskon");
  const [price,setPrice]=useState(150000);
  const [percent,setPercent]=useState(20);
  const [extra,setExtra]=useState(0);
  const discount=Math.min(safe(price),safe(price)*Math.min(100,safe(percent))/100+safe(extra));
  const finalPrice=Math.max(0,safe(price)-discount);

  const [principal,setPrincipal]=useState(5000000);
  const [months,setMonths]=useState(12);
  const [rate,setRate]=useState(1);
  const [fee,setFee]=useState(0);
  const installment=useMemo(()=>{
    const p=safe(principal),n=Math.max(1,Math.floor(months)),r=safe(rate)/100;
    const interest=p*r*n;
    const total=p+interest+safe(fee);
    return {interest,total,monthly:total/n};
  },[principal,months,rate,fee]);

  const [aName,setAName]=useState("Produk A");
  const [aPrice,setAPrice]=useState(25000);
  const [aQty,setAQty]=useState(500);
  const [bName,setBName]=useState("Produk B");
  const [bPrice,setBPrice]=useState(42000);
  const [bQty,setBQty]=useState(1000);
  const unitA=safe(aPrice)/(safe(aQty)||1),unitB=safe(bPrice)/(safe(bQty)||1);
  const winner=unitA===unitB?"Harga per unit sama":unitA<unitB?aName:bName;

  return <main className="container min-h-screen max-w-5xl pb-16">
    <header className="flex h-20 items-center justify-between"><a href="/tuntas/" className="text-2xl font-black tracking-[-0.07em]">TUNTAS<span className="text-brand">.</span></a><a href="/tuntas/" className="text-sm font-bold text-muted">← Beranda</a></header>
    <section className="pt-8"><p className="eyebrow">Kalkulator sehari-hari</p><h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Hitung sebelum memutuskan.</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Kalkulator diskon, estimasi cicilan bunga flat, dan perbandingan harga per satuan. Semua perhitungan berjalan di perangkat.</p></section>
    <div className="mt-7 flex flex-wrap gap-2">{([{id:"diskon",label:"Diskon"},{id:"cicilan",label:"Cicilan"},{id:"banding",label:"Banding harga"}] as const).map(t=><button key={t.id} onClick={()=>setTab(t.id)} className={`rounded-full px-5 py-3 text-sm font-bold ${tab===t.id?"bg-brand text-white":"border bg-white"}`}>{t.label}</button>)}</div>

    {tab==="diskon"&&<section className="mt-5 grid gap-5 md:grid-cols-[1fr_.8fr]"><div className="surface rounded-3xl p-6"><h2 className="text-xl font-extrabold">Kalkulator diskon</h2><label className="mt-5 block text-sm font-semibold">Harga awal (Rp)<input type="number" min="0" value={price} onChange={e=>setPrice(safe(Number(e.target.value)))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label><label className="mt-4 block text-sm font-semibold">Diskon (%)<input type="number" min="0" max="100" value={percent} onChange={e=>setPercent(Math.min(100,safe(Number(e.target.value))))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label><label className="mt-4 block text-sm font-semibold">Potongan tambahan (Rp)<input type="number" min="0" value={extra} onChange={e=>setExtra(safe(Number(e.target.value)))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label></div><div className="rounded-3xl bg-ink p-6 text-white"><p className="text-sm font-semibold text-white/60">Harga setelah diskon</p><p className="mt-2 text-3xl font-black">{idr(finalPrice)}</p><div className="mt-7 space-y-3 border-t border-white/15 pt-5 text-sm"><div className="flex justify-between gap-3"><span className="text-white/60">Harga awal</span><b>{idr(price)}</b></div><div className="flex justify-between gap-3"><span className="text-white/60">Total potongan</span><b>{idr(discount)}</b></div><div className="flex justify-between gap-3"><span className="text-white/60">Hemat</span><b>{price>0?(discount/price*100).toFixed(1):"0"}%</b></div></div></div></section>}

    {tab==="cicilan"&&<section className="mt-5 grid gap-5 md:grid-cols-[1fr_.8fr]"><div className="surface rounded-3xl p-6"><h2 className="text-xl font-extrabold">Estimasi cicilan bunga flat</h2><p className="mt-2 text-xs leading-5 text-muted">Simulasi sederhana. Bukan penawaran kredit; biaya administrasi dan ketentuan pemberi pinjaman bisa berbeda.</p><label className="mt-5 block text-sm font-semibold">Pokok pinjaman (Rp)<input type="number" min="0" value={principal} onChange={e=>setPrincipal(safe(Number(e.target.value)))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label><label className="mt-4 block text-sm font-semibold">Tenor (bulan)<input type="number" min="1" max="600" value={months} onChange={e=>setMonths(Math.max(1,Math.min(600,Math.floor(Number(e.target.value)||1))))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label><label className="mt-4 block text-sm font-semibold">Bunga flat per bulan (%)<input type="number" min="0" step="0.1" value={rate} onChange={e=>setRate(safe(Number(e.target.value)))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label><label className="mt-4 block text-sm font-semibold">Biaya tambahan total (Rp)<input type="number" min="0" value={fee} onChange={e=>setFee(safe(Number(e.target.value)))} className="mt-2 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink"/></label></div><div className="rounded-3xl bg-ink p-6 text-white"><p className="text-sm font-semibold text-white/60">Perkiraan cicilan per bulan</p><p className="mt-2 text-3xl font-black">{idr(installment.monthly)}</p><div className="mt-7 space-y-3 border-t border-white/15 pt-5 text-sm"><div className="flex justify-between gap-3"><span className="text-white/60">Pokok</span><b>{idr(principal)}</b></div><div className="flex justify-between gap-3"><span className="text-white/60">Total bunga flat</span><b>{idr(installment.interest)}</b></div><div className="flex justify-between gap-3"><span className="text-white/60">Biaya tambahan</span><b>{idr(fee)}</b></div><div className="flex justify-between gap-3 border-t border-white/15 pt-3"><span className="text-white/60">Total pembayaran</span><b>{idr(installment.total)}</b></div></div></div></section>}

    {tab==="banding"&&<section className="mt-5 grid gap-5 md:grid-cols-[1fr_.8fr]"><div className="surface rounded-3xl p-6"><h2 className="text-xl font-extrabold">Bandingkan harga per satuan</h2><p className="mt-2 text-xs leading-5 text-muted">Gunakan satuan yang sama untuk kedua produk, misalnya gram dengan gram atau ml dengan ml.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{[{name:aName,setName:setAName,price:aPrice,setPrice:setAPrice,qty:aQty,setQty:setAQty,label:"Produk A"},{name:bName,setName:setBName,price:bPrice,setPrice:setBPrice,qty:bQty,setQty:setBQty,label:"Produk B"}].map((p,i)=><div key={i} className="rounded-2xl border p-4"><h3 className="text-sm font-extrabold">{p.label}</h3><input value={p.name} onChange={e=>p.setName(e.target.value)} className="mt-3 w-full rounded-lg border px-3 py-2 text-sm text-ink"/><label className="mt-3 block text-xs font-semibold text-muted">Harga total (Rp)<input type="number" min="0" value={p.price} onChange={e=>p.setPrice(safe(Number(e.target.value)))} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm text-ink"/></label><label className="mt-3 block text-xs font-semibold text-muted">Isi / jumlah satuan<input type="number" min="0.001" step="any" value={p.qty} onChange={e=>p.setQty(safe(Number(e.target.value)))} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm text-ink"/></label><p className="mt-3 text-sm font-bold">{idr(p.price/(p.qty||1))} per satuan</p></div>)}</div></div><div className="rounded-3xl bg-ink p-6 text-white"><p className="text-sm font-semibold text-white/60">Lebih hemat per satuan</p><p className="mt-2 text-3xl font-black">{winner}</p><p className="mt-4 text-sm text-white/70">Selisih harga per satuan: {idr(Math.abs(unitA-unitB))}</p><p className="mt-5 text-xs leading-5 text-white/50">Hasil ini hanya membandingkan harga dibagi jumlah isi. Pertimbangkan kualitas, ongkir, masa berlaku, dan kebutuhan sebelum membeli.</p></div></section>}
    <p className="mt-6 text-xs leading-6 text-muted">Catatan cicilan: rumus menggunakan bunga flat sederhana (pokok × bunga bulanan × tenor). Kredit aktual dapat memakai bunga efektif/anuitas, biaya lain, dan jadwal berbeda.</p>
  </main>;
}
