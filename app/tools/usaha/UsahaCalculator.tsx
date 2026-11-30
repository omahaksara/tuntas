"use client";

import { useEffect, useMemo, useState } from "react";

const money = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number.isFinite(value) ? value : 0);

function NumberField({ label, value, onChange, suffix, hint }: {
  label: string; value: number; onChange: (value: number) => void; suffix?: string; hint?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => { setDraft(String(value)); }, [value]);

  return (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <div className="mt-2 flex overflow-hidden rounded-xl border border-ink/15 bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        {suffix && <span className="flex items-center border-r border-ink/10 px-3 text-sm font-bold text-muted">{suffix}</span>}
        <input type="text" inputMode="decimal" value={draft}
          onChange={(event) => {
            const next = event.target.value.replace(/[^0-9.,]/g, "").replace(",", ".");
            setDraft(next);
            if (next !== "" && next !== ".") onChange(Math.max(0, Number(next) || 0));
          }}
          onBlur={() => {
            if (!draft || draft === ".") { setDraft("0"); onChange(0); }
            else { const normalized = String(Math.max(0, Number(draft) || 0)); setDraft(normalized); onChange(Number(normalized)); }
          }}
          className="min-w-0 w-full bg-transparent px-3 py-3 text-sm outline-none" />
      </div>
      {hint && <span className="mt-1 block text-xs leading-5 text-muted">{hint}</span>}
    </label>
  );
}

export default function UsahaCalculator() {
  const [material, setMaterial] = useState(8000);
  const [packaging, setPackaging] = useState(1500);
  const [sellingPrice, setSellingPrice] = useState(18000);
  const [quantity, setQuantity] = useState(50);
  const [fixedCost, setFixedCost] = useState(100000);

  const result = useMemo(() => {
    const variableCost = material + packaging;
    const revenue = sellingPrice * quantity;
    const totalVariable = variableCost * quantity;
    const profit = revenue - totalVariable - fixedCost;
    const contribution = sellingPrice - variableCost;
    const breakEven = contribution > 0 ? Math.ceil(fixedCost / contribution) : null;
    const unitCost = quantity > 0 ? variableCost + fixedCost / quantity : variableCost;
    return {
      variableCost, revenue, totalVariable, profit, breakEven, unitCost,
      margin: revenue > 0 ? (profit / revenue) * 100 : 0,
      contribution,
    };
  }, [material, packaging, sellingPrice, quantity, fixedCost]);

  return (
    <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
      <a href="/tuntas/" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-brand">← Kembali ke TUNTAS</a>
      <div className="mt-8 max-w-3xl">
        <p className="eyebrow">Usaha & Keuangan</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Hitung harga dan laba.</h1>
        <p className="mt-4 text-sm leading-7 text-muted sm:text-base">Perkirakan biaya produksi, omzet, keuntungan, dan jumlah minimal produk yang perlu terjual. Semua perhitungan berjalan di perangkatmu.</p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.9fr] lg:items-start">
        <section className="surface rounded-3xl p-5 sm:p-7">
          <h2 className="text-lg font-extrabold">Data produk dan biaya</h2>
          <p className="mt-1 text-xs leading-5 text-muted">Isi biaya untuk satu produk, lalu masukkan biaya operasional untuk satu periode jualan.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <NumberField label="Biaya bahan per produk" suffix="Rp" value={material} onChange={setMaterial} />
            <NumberField label="Kemasan per produk" suffix="Rp" value={packaging} onChange={setPackaging} />
            <NumberField label="Harga jual per produk" suffix="Rp" value={sellingPrice} onChange={setSellingPrice} />
            <NumberField label="Target produk terjual" value={quantity} onChange={setQuantity} suffix="unit" />
            <div className="sm:col-span-2">
              <NumberField label="Biaya operasional tetap" suffix="Rp" value={fixedCost} onChange={setFixedCost}
                hint="Contoh: gas, listrik, sewa, transportasi, atau biaya lain untuk satu periode." />
            </div>
          </div>
          <div className="mt-6 rounded-2xl bg-brand-soft/70 p-4">
            <p className="text-xs font-extrabold text-brand">MODAL PRODUK LANGSUNG</p>
            <p className="mt-1 text-2xl font-black tracking-tight text-ink">{money(result.variableCost)}</p>
            <p className="mt-1 text-xs text-muted">Bahan + kemasan untuk satu produk, belum termasuk biaya tetap.</p>
          </div>
        </section>

        <section className="surface rounded-3xl p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-extrabold">Ringkasan hasil</h2><p className="mt-1 text-xs text-muted">Estimasi untuk satu periode jualan</p></div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">Live</span>
          </div>
          <div className="mt-5 rounded-2xl bg-ink p-5 text-white">
            <p className="text-xs font-bold text-white/60">ESTIMASI LABA / RUGI</p>
            <p className="mt-2 text-3xl font-black tracking-tight">{money(result.profit)}</p>
            <p className="mt-2 text-xs text-white/65">{result.profit >= 0 ? "Target penjualan menghasilkan surplus." : "Target penjualan belum menutup seluruh biaya."}</p>
          </div>
          <dl className="mt-5 divide-y divide-ink/10">
            <div className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">Potensi omzet</dt><dd className="text-right text-sm font-extrabold">{money(result.revenue)}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">Total biaya variabel</dt><dd className="text-right text-sm font-extrabold">{money(result.totalVariable)}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">Biaya operasional tetap</dt><dd className="text-right text-sm font-extrabold">{money(fixedCost)}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">Biaya rata-rata / produk</dt><dd className="text-right text-sm font-extrabold">{money(result.unitCost)}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-sm text-muted">Margin laba</dt><dd className="text-right text-sm font-extrabold">{result.margin.toFixed(1).replace(".", ",")}%</dd></div>
          </dl>
          <div className="mt-5 rounded-2xl border border-brand/20 bg-white p-4">
            <p className="text-xs font-extrabold text-brand">TITIK IMPAS (BEP)</p>
            <p className="mt-1 text-2xl font-black">{result.breakEven === null ? "Belum tercapai" : `${result.breakEven.toLocaleString("id-ID")} unit`}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{result.breakEven === null ? "Harga jual harus lebih tinggi daripada biaya bahan dan kemasan per produk." : "Minimal produk yang perlu terjual agar biaya tetap tertutup, dengan asumsi harga dan biaya per unit tetap."}</p>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-muted">Catatan: hasil adalah estimasi sederhana. Belum mencakup pajak, diskon, barang rusak, biaya platform, atau perubahan harga bahan kecuali kamu memasukkannya ke biaya operasional.</p>
        </section>
      </div>
    </main>
  );
}
