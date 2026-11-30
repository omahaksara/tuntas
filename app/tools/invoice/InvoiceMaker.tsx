"use client";

import { useEffect, useMemo, useState } from "react";

type Kind = "invoice" | "kwitansi" | "nota";
type Item = { id: string; name: string; qty: number; price: number };
const KEY = "tuntas.invoice.v1";
const id = () => `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const today = () => new Date().toISOString().slice(0,10);

export default function InvoiceMaker() {
  const [kind,setKind] = useState<Kind>("invoice");
  const [number,setNumber] = useState("INV-001");
  const [date,setDate] = useState(today());
  const [due,setDue] = useState("");
  const [seller,setSeller] = useState("");
  const [sellerContact,setSellerContact] = useState("");
  const [buyer,setBuyer] = useState("");
  const [buyerContact,setBuyerContact] = useState("");
  const [items,setItems] = useState<Item[]>([{id:id(),name:"Jasa / Produk",qty:1,price:0}]);
  const [discount,setDiscount] = useState(0);
  const [tax,setTax] = useState(0);
  const [paid,setPaid] = useState(0);
  const [payment,setPayment] = useState("Transfer bank");
  const [notes,setNotes] = useState("Terima kasih atas kepercayaan Anda.");
  const [saved,setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && d.version === 1) {
        setKind(d.kind ?? "invoice"); setNumber(d.number ?? "INV-001"); setDate(d.date ?? today());
        setDue(d.due ?? ""); setSeller(d.seller ?? ""); setSellerContact(d.sellerContact ?? "");
        setBuyer(d.buyer ?? ""); setBuyerContact(d.buyerContact ?? "");
        setItems(Array.isArray(d.items) && d.items.length ? d.items : [{id:id(),name:"Jasa / Produk",qty:1,price:0}]);
        setDiscount(Number(d.discount)||0); setTax(Number(d.tax)||0); setPaid(Number(d.paid)||0);
        setPayment(d.payment ?? "Transfer bank"); setNotes(d.notes ?? "");
      }
    } catch { /* Abaikan data lokal yang rusak; pengguna dapat mulai dari dokumen baru. */ }
  }, []);

  const subtotal = useMemo(() => items.reduce((sum,item)=>sum+Math.max(0,item.qty)*Math.max(0,item.price),0),[items]);
  const discountValue = Math.min(subtotal,Math.max(0,discount));
  const taxable = Math.max(0,subtotal-discountValue);
  const taxValue = taxable*Math.max(0,tax)/100;
  const total = kind === "kwitansi" ? subtotal : taxable+taxValue;
  const balance = Math.max(0,total-Math.max(0,paid));

  function updateItem(itemId:string, patch:Partial<Item>) {
    setItems(current=>current.map(item=>item.id===itemId?{...item,...patch}:item));
  }
  function saveDraft() {
    const data={version:1,kind,number,date,due,seller,sellerContact,buyer,buyerContact,items,discount,tax,paid,payment,notes};
    try { localStorage.setItem(KEY,JSON.stringify(data)); setSaved(true); window.setTimeout(()=>setSaved(false),2200); }
    catch { setSaved(false); window.alert("Penyimpanan lokal gagal. Periksa ruang penyimpanan browser."); }
  }
  function reset() {
    if(!window.confirm("Mulai dokumen baru? Data formulir saat ini akan diganti.")) return;
    setNumber(kind==="kwitansi"?"KWT-001":kind==="nota"?"NOTA-001":"INV-001");
    setDate(today());setDue("");setSeller("");setSellerContact("");setBuyer("");setBuyerContact("");
    setItems([{id:id(),name:"Jasa / Produk",qty:1,price:0}]);setDiscount(0);setTax(0);setPaid(0);
    setPayment("Transfer bank");setNotes("Terima kasih atas kepercayaan Anda.");
  }

  return <main className="container min-h-screen max-w-6xl pb-16">
    <style jsx global>{`
      @media print {
        @page { size: A4; margin: 14mm; }
        body { background:#fff !important; color:#111 !important; }
        .no-print { display:none !important; }
        .print-document { border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 !important; }
        .container { max-width:none !important; padding:0 !important; }
      }
    `}</style>
    <header className="no-print flex h-20 items-center justify-between">
      <a href="/tuntas/" className="text-2xl font-black tracking-[-0.07em]">TUNTAS<span className="text-brand">.</span></a>
      <a href="/tuntas/" className="text-sm font-bold text-muted">← Kembali</a>
    </header>
    <section className="no-print pt-7">
      <p className="eyebrow">Business Tools · Dokumen transaksi</p>
      <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Invoice, nota, dan kwitansi.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Buat dokumen transaksi sederhana, hitung total dan sisa pembayaran, lalu cetak atau simpan sebagai PDF. Tidak perlu login.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {([{value:"invoice",label:"Invoice"},{value:"nota",label:"Nota penjualan"},{value:"kwitansi",label:"Kwitansi"}] as const).map(option=><button key={option.value} onClick={()=>{setKind(option.value);setNumber(option.value==="invoice"?"INV-001":option.value==="nota"?"NOTA-001":"KWT-001");}} className={`rounded-full px-5 py-3 text-sm font-bold ${kind===option.value?"bg-brand text-white":"border bg-white"}`}>{option.label}</button>)}
      </div>
    </section>

    <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_.9fr]">
      <section className="no-print surface rounded-3xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold">Isi dokumen</h2><span className="text-xs text-muted">Data tersimpan di perangkat</span></div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-muted">Nomor dokumen<input value={number} onChange={e=>setNumber(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
          <label className="text-xs font-semibold text-muted">Tanggal<input type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
          {kind==="invoice" && <label className="col-span-2 text-xs font-semibold text-muted">Jatuh tempo<input type="date" value={due} onChange={e=>setDue(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div><h3 className="mb-2 text-sm font-extrabold">Dari / Penjual</h3><input value={seller} onChange={e=>setSeller(e.target.value)} placeholder="Nama usaha / penerima uang" className="mb-2 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/><input value={sellerContact} onChange={e=>setSellerContact(e.target.value)} placeholder="Alamat, telepon, atau email" className="w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></div>
          <div><h3 className="mb-2 text-sm font-extrabold">{kind==="kwitansi"?"Diterima dari":"Kepada / Pembeli"}</h3><input value={buyer} onChange={e=>setBuyer(e.target.value)} placeholder="Nama pelanggan" className="mb-2 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/><input value={buyerContact} onChange={e=>setBuyerContact(e.target.value)} placeholder="Alamat / kontak (opsional)" className="w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold">Rincian {kind==="kwitansi"?"pembayaran":"barang / jasa"}</h3><button onClick={()=>setItems(current=>[...current,{id:id(),name:"",qty:1,price:0}])} className="rounded-full border border-brand/30 px-3 py-2 text-xs font-bold text-brand">＋ Tambah baris</button></div>
        <div className="mt-3 space-y-3">
          {items.map((item,index)=><div key={item.id} className="rounded-2xl border border-ink/10 bg-white/70 p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-muted">Item {index+1}</span><button onClick={()=>setItems(current=>current.length>1?current.filter(x=>x.id!==item.id):current)} className="text-xs font-bold text-red-600">Hapus</button></div>
            <input value={item.name} onChange={e=>updateItem(item.id,{name:e.target.value})} placeholder="Nama barang / jasa" className="mt-2 w-full rounded-lg border px-3 py-2.5 text-sm text-ink"/>
            <div className="mt-2 grid grid-cols-2 gap-2"><label className="text-[11px] font-semibold text-muted">Jumlah / Qty<input type="number" min="0" value={item.qty} onChange={e=>updateItem(item.id,{qty:Math.max(0,Number(e.target.value))})} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm text-ink"/></label><label className="text-[11px] font-semibold text-muted">Harga satuan (Rp)<input type="number" min="0" value={item.price} onChange={e=>updateItem(item.id,{price:Math.max(0,Number(e.target.value))})} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm text-ink"/></label></div>
            <p className="mt-2 text-right text-xs font-bold">{money(item.qty*item.price)}</p>
          </div>)}
        </div>

        {kind!=="kwitansi" && <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-muted">Diskon (Rp)<input type="number" min="0" value={discount} onChange={e=>setDiscount(Math.max(0,Number(e.target.value)))} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
          <label className="text-xs font-semibold text-muted">Pajak (%)<input type="number" min="0" max="100" value={tax} onChange={e=>setTax(Math.min(100,Math.max(0,Number(e.target.value))))} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
        </div>}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-muted">Sudah dibayar (Rp)<input type="number" min="0" value={paid} onChange={e=>setPaid(Math.max(0,Number(e.target.value)))} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
          <label className="text-xs font-semibold text-muted">Metode pembayaran<input value={payment} onChange={e=>setPayment(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
        </div>
        <label className="mt-5 block text-xs font-semibold text-muted">Catatan / keterangan<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border bg-white px-3 py-3 text-sm text-ink"/></label>
        <div className="mt-6 flex flex-wrap gap-2"><button onClick={saveDraft} className="flex-1 rounded-full border px-4 py-3 text-sm font-bold">{saved?"Tersimpan ✓":"Simpan draf"}</button><button onClick={()=>window.print()} className="flex-1 rounded-full bg-brand px-4 py-3 text-sm font-extrabold text-white">Cetak / Simpan PDF</button><button onClick={reset} className="rounded-full border px-4 py-3 text-sm font-bold">Baru</button></div>
        <p className="mt-3 text-xs leading-5 text-muted">Simpan draf hanya menyimpan satu dokumen terakhir pada browser/perangkat ini. Untuk PDF, pilih “Simpan sebagai PDF” pada dialog cetak.</p>
      </section>

      <section className="print-document rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-5">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-brand">TUNTAS · Dokumen transaksi</p><h2 className="mt-3 text-3xl font-black tracking-tight">{kind==="invoice"?"INVOICE":kind==="nota"?"NOTA PENJUALAN":"KWITANSI"}</h2><p className="mt-1 text-xs text-gray-500">{number || "—"}</p></div>
          <div className="text-right text-xs text-gray-600"><p>Tanggal</p><p className="font-bold text-gray-900">{date||"—"}</p>{kind==="invoice"&&<><p className="mt-2">Jatuh tempo</p><p className="font-bold text-gray-900">{due||"—"}</p></>}</div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5 text-sm">
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{kind==="kwitansi"?"Penerima":"Penjual"}</p><p className="mt-1 whitespace-pre-wrap font-extrabold text-gray-900">{seller||"Nama usaha"}</p><p className="mt-1 whitespace-pre-wrap text-xs text-gray-600">{sellerContact}</p></div>
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{kind==="kwitansi"?"Diterima dari":"Ditagihkan kepada"}</p><p className="mt-1 whitespace-pre-wrap font-extrabold text-gray-900">{buyer||"Nama pelanggan"}</p><p className="mt-1 whitespace-pre-wrap text-xs text-gray-600">{buyerContact}</p></div>
        </div>
        {kind==="kwitansi"&&<div className="mt-7 rounded-xl bg-gray-50 p-4"><p className="text-xs text-gray-500">Telah diterima uang sebesar</p><p className="mt-1 text-2xl font-black text-gray-900">{money(total)}</p><p className="mt-2 text-sm text-gray-700">Untuk pembayaran: {items.map(x=>x.name).filter(Boolean).join(", ")||"—"}</p></div>}
        {kind!=="kwitansi"&&<div className="mt-8 overflow-hidden rounded-xl border border-gray-200"><table className="w-full text-left text-xs"><thead className="bg-gray-100 text-gray-700"><tr><th className="p-3">Deskripsi</th><th className="p-3 text-right">Qty</th><th className="p-3 text-right">Harga</th><th className="p-3 text-right">Jumlah</th></tr></thead><tbody>{items.map(item=><tr key={item.id} className="border-t border-gray-100"><td className="p-3 font-semibold text-gray-900">{item.name||"—"}</td><td className="p-3 text-right text-gray-700">{item.qty}</td><td className="p-3 text-right text-gray-700">{money(item.price)}</td><td className="p-3 text-right font-bold text-gray-900">{money(item.qty*item.price)}</td></tr>)}</tbody></table></div>}
        <div className="ml-auto mt-6 max-w-xs space-y-2 text-sm">
          {kind!=="kwitansi"&&<><div className="flex justify-between gap-4 text-gray-600"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="flex justify-between gap-4 text-gray-600"><span>Diskon</span><span>− {money(discountValue)}</span></div>{tax>0&&<div className="flex justify-between gap-4 text-gray-600"><span>Pajak ({tax}%)</span><span>{money(taxValue)}</span></div>}</>}
          <div className="flex justify-between gap-4 border-t border-gray-300 pt-3 text-base font-black text-gray-900"><span>{kind==="kwitansi"?"Jumlah diterima":"Total"}</span><span>{money(total)}</span></div>
          {kind!=="kwitansi"&&<><div className="flex justify-between gap-4 text-gray-600"><span>Dibayar</span><span>{money(Math.min(paid,total))}</span></div><div className="flex justify-between gap-4 font-extrabold text-gray-900"><span>Sisa</span><span>{money(balance)}</span></div></>}
        </div>
        <div className="mt-7 border-t border-gray-200 pt-4 text-xs text-gray-600"><p><strong>Metode pembayaran:</strong> {payment||"—"}</p>{notes&&<p className="mt-2 whitespace-pre-wrap">{notes}</p>}</div>
        <div className="mt-12 flex justify-end text-center text-xs text-gray-600"><div className="min-w-40"><p>{seller||"Penerima / Penjual"}</p><div className="mt-20 border-t border-gray-400 pt-2">Tanda tangan</div></div></div>
      </section>
    </div>
    <p className="no-print mt-5 text-xs leading-6 text-muted">Catatan: dokumen ini adalah template administrasi sederhana, bukan faktur pajak resmi. Pastikan tarif pajak dan isi dokumen sesuai ketentuan yang berlaku.</p>
  </main>;
}
