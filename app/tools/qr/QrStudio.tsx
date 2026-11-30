"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

type QrMode = "url" | "whatsapp" | "text";

function normalizeWhatsAppNumber(value: string) {
  let digits = value.replace(/\\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  return digits;
}

export default function QrStudio() {
  const [mode, setMode] = useState<QrMode>("url");
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const payload = useMemo(() => {
    if (mode === "whatsapp") {
      const number = normalizeWhatsAppNumber(value);
      if (!/^\\d{8,15}$/.test(number)) return "";
      const params = new URLSearchParams();
      if (message.trim()) params.set("text", message.trim());
      return `https://wa.me/${number}${params.size ? `?${params.toString()}` : ""}`;
    }

    const content = value.trim();
    if (!content) return "";
    if (mode === "url") {
      try {
        const url = new URL(content);
        if (url.protocol !== "http:" && url.protocol !== "https:") return "";
        return url.toString();
      } catch {
        return "";
      }
    }
    return content;
  }, [mode, value, message]);

  useEffect(() => {
    let active = true;
    setQrDataUrl("");
    setError("");
    if (!payload) {
      if (value.trim()) {
        setError(mode === "url"
          ? "Masukkan tautan lengkap yang diawali http:// atau https://."
          : mode === "whatsapp"
            ? "Masukkan nomor WhatsApp yang valid, termasuk kode negara bila perlu."
            : "Tulis isi teks yang ingin dimasukkan ke QR.");
      }
      return () => { active = false; };
    }

    QRCode.toDataURL(payload, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#17221e", light: "#ffffff" },
    }).then((dataUrl) => {
      if (active) setQrDataUrl(dataUrl);
    }).catch(() => {
      if (active) setError("QR belum bisa dibuat. Coba kurangi panjang teks atau periksa isinya.");
    });

    return () => { active = false; };
  }, [payload, value, mode]);

  async function copyPayload() {
    if (!payload || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Browser tidak mengizinkan penyalinan otomatis. Salin isi QR dari kolom input.");
    }
  }

  return (
    <main className="container min-h-screen pb-20 pt-8 sm:pt-12">
      <a href="/tuntas/" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-brand">← Kembali ke TUNTAS</a>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_.82fr] lg:items-start">
        <section>
          <p className="eyebrow">QR & Berbagi</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Buat QR Code.</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">Ubah tautan, nomor WhatsApp, atau teks menjadi QR Code yang siap dipindai. Proses dibuat langsung di browser; isi yang kamu masukkan tidak dikirim ke server TUNTAS.</p>

          <div className="surface mt-8 rounded-3xl p-5 sm:p-7">
            <p className="text-sm font-extrabold">Pilih jenis QR</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {([
                ["url", "Tautan"],
                ["whatsapp", "WhatsApp"],
                ["text", "Teks"],
              ] as const).map(([key, label]) => (
                <button key={key} type="button" onClick={() => { setMode(key); setValue(""); setMessage(""); }}
                  className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${mode === key ? "border-brand bg-brand-soft text-brand" : "border-ink/10 bg-white text-muted hover:border-brand/30"}`}>
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="qr-value" className="mt-6 block text-sm font-bold">
              {mode === "url" ? "Tautan tujuan" : mode === "whatsapp" ? "Nomor WhatsApp" : "Isi teks"}
            </label>
            {mode === "text" ? (
              <textarea id="qr-value" value={value} onChange={(event) => setValue(event.target.value)} rows={5}
                placeholder="Tulis pesan, alamat, atau informasi yang ingin dibagikan..."
                className="mt-2 w-full resize-y rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
            ) : (
              <input id="qr-value" value={value} onChange={(event) => setValue(event.target.value)}
                inputMode={mode === "whatsapp" ? "tel" : "url"}
                placeholder={mode === "url" ? "https://contoh.com" : "08xxxxxxxxxx"}
                className="mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
            )}
            {mode === "whatsapp" && (
              <>
                <p className="mt-2 text-xs leading-5 text-muted">Nomor Indonesia boleh diawali 08, 8, atau 62. Kode negara akan disesuaikan otomatis.</p>
                <label htmlFor="qr-message" className="mt-5 block text-sm font-bold">Pesan otomatis <span className="font-normal text-muted">(opsional)</span></label>
                <textarea id="qr-message" value={message} onChange={(event) => setMessage(event.target.value)} rows={3}
                  placeholder="Halo, saya ingin bertanya..."
                  className="mt-2 w-full resize-y rounded-2xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10" />
              </>
            )}
            {error && <p role="status" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">{error}</p>}
            <p className="mt-5 text-xs leading-5 text-muted">Tips: QR yang berisi teks sangat panjang akan lebih padat dan mungkin lebih sulit dipindai. Uji hasilnya sebelum dicetak atau dibagikan.</p>
          </div>
        </section>

        <aside className="surface rounded-3xl p-5 sm:p-7 lg:sticky lg:top-6">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-sm font-extrabold">Pratinjau QR</p><p className="mt-1 text-xs text-muted">Hasil akan muncul otomatis</p></div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">PNG</span>
          </div>
          <div className="mt-5 flex aspect-square items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-white p-5">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR Code hasil generator" className="h-full w-full max-w-[360px] object-contain" />
            ) : (
              <div className="max-w-[220px] text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-soft text-3xl font-black text-brand">QR</div>
                <p className="mt-4 text-sm font-bold">QR akan tampil di sini</p>
                <p className="mt-1 text-xs leading-5 text-muted">Isi kolom di sebelah kiri untuk mulai membuat kode.</p>
              </div>
            )}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a href={qrDataUrl || undefined} download="tuntas-qr.png" aria-disabled={!qrDataUrl}
              className={`rounded-xl px-4 py-3 text-center text-sm font-extrabold transition ${qrDataUrl ? "bg-brand text-white hover:bg-[#12573f]" : "pointer-events-none bg-ink/10 text-muted"}`}>Unduh PNG</a>
            <button type="button" onClick={copyPayload} disabled={!payload}
              className="rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm font-extrabold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40">
              {copied ? "Tersalin ✓" : "Salin isi QR"}
            </button>
          </div>
          <p className="mt-4 text-center text-[11px] leading-5 text-muted">Gratis digunakan. Tidak perlu login. Unduh gambar PNG untuk dibagikan atau dicetak.</p>
        </aside>
      </div>
    </main>
  );
}
