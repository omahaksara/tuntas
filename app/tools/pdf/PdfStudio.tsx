"use client";

import { useMemo, useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";

type Mode = "merge" | "extract" | "rotate" | "organize";
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_FILES = 10;

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function parsePageRanges(value: string, pageCount: number) {
  const selected = new Set<number>();
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Masukkan nomor halaman, contoh: 1,3-5.");

  for (const part of parts) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error("Format halaman tidak valid. Gunakan contoh 1,3-5.");
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error("Rentang halaman harus antara 1 dan " + pageCount + ".");
    }
    for (let page = start; page <= end; page += 1) selected.add(page - 1);
  }
  return [...selected].sort((a, b) => a - b);
}

function parsePageOrder(value: string, pageCount: number) {
  const ordered: number[] = [];
  const seen = new Set<number>();
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Masukkan urutan halaman, contoh: 3,1,2.");
  for (const part of parts) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error("Format urutan tidak valid. Gunakan contoh 3,1,4-6.");
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount) throw new Error("Nomor halaman harus antara 1 dan " + pageCount + ".");
    for (let page = start; page <= end; page += 1) {
      if (seen.has(page)) throw new Error("Halaman " + page + " tercantum lebih dari sekali.");
      seen.add(page);
      ordered.push(page - 1);
    }
  }
  return ordered;
}

function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function PdfStudio() {
  const [mode, setMode] = useState<Mode>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [ranges, setRanges] = useState("1-1");
  const [pageOrder, setPageOrder] = useState("");
  const [rotation, setRotation] = useState("90");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pageCount, setPageCount] = useState<number | null>(null);

  const totalSize = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files]);

  function changeMode(next: Mode) {
    setMode(next);
    setError("");
    setSuccess("");
    setPageCount(null);
    setFiles([]);
    setRanges("1-1");
    setPageOrder("");
  }

  function selectFiles(list: FileList | null) {
    if (!list) return;
    const selected = Array.from(list);
    setError("");
    setSuccess("");
    if (selected.some((file) => file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      setError("Hanya file PDF yang dapat diproses.");
      return;
    }
    if (selected.some((file) => file.size > MAX_FILE_SIZE)) {
      setError("Ukuran maksimal setiap file adalah 50 MB.");
      return;
    }
    if (selected.length > MAX_FILES) {
      setError("Maksimal 10 file dalam satu proses.");
      return;
    }
    setFiles(selected);
    setPageCount(null);
    setPageOrder("");
    if (mode === "organize" && selected.length === 1) {
      void selected[0].arrayBuffer().then(buffer => PDFDocument.load(buffer)).then(doc => {
        const count = doc.getPageCount();
        setPageCount(count);
        setPageOrder(Array.from({ length: count }, (_, i) => String(i + 1)).join(","));
      }).catch(() => setError("PDF tidak dapat dibaca. Pastikan file tidak rusak atau terenkripsi."));
    }
  }

  async function run() {
    setError("");
    setSuccess("");
    if (!files.length) {
      setError("Pilih file PDF terlebih dahulu.");
      return;
    }
    if (mode === "merge" && files.length < 2) {
      setError("Untuk menggabungkan, pilih minimal 2 file PDF.");
      return;
    }
    if (mode !== "merge" && files.length !== 1) {
      setError("Pilih tepat 1 file PDF untuk operasi ini.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "merge") {
        const output = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await output.copyPages(source, source.getPageIndices());
          pages.forEach((page) => output.addPage(page));
        }
        const bytes = await output.save();
        downloadPdf(bytes, "tuntas-gabungan.pdf");
        setSuccess(files.length + " file berhasil digabung menjadi satu PDF.");
      } else {
        const source = await PDFDocument.load(await files[0].arrayBuffer());
        const count = source.getPageCount();
        setPageCount(count);
        if (mode === "extract") {
          const indices = parsePageRanges(ranges, count);
          const output = await PDFDocument.create();
          const pages = await output.copyPages(source, indices);
          pages.forEach((page) => output.addPage(page));
          const bytes = await output.save();
          downloadPdf(bytes, "tuntas-hasil-ekstrak.pdf");
          setSuccess(indices.length + " halaman berhasil diekstrak.");
        } else if (mode === "rotate") {
          const angle = Number(rotation);
          if (![90, 180, 270].includes(angle)) throw new Error("Pilih rotasi 90°, 180°, atau 270°.");
          source.getPages().forEach((page) => {
            page.setRotation(degrees((page.getRotation().angle + angle) % 360));
          });
          const bytes = await source.save();
          downloadPdf(bytes, "tuntas-rotasi.pdf");
          setSuccess(count + " halaman berhasil diputar " + angle + "°.");
        } else {
          const indices = parsePageOrder(pageOrder, count);
          if (!indices.length) throw new Error("Pilih setidaknya satu halaman.");
          const output = await PDFDocument.create();
          const pages = await output.copyPages(source, indices);
          pages.forEach((page) => output.addPage(page));
          const bytes = await output.save();
          downloadPdf(bytes, "tuntas-urutan-halaman.pdf");
          setSuccess(indices.length + " halaman berhasil disusun ulang. Halaman yang tidak dicantumkan dihapus dari hasil.");
        }
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      if (message.toLowerCase().includes("encrypt") || message.toLowerCase().includes("password")) {
        setError("PDF ini dilindungi kata sandi. Buka proteksinya terlebih dahulu, lalu coba lagi.");
      } else {
        setError(message || "PDF tidak dapat diproses. Pastikan file tidak rusak atau terenkripsi.");
      }
    } finally {
      setBusy(false);
    }
  }

  const modes: { id: Mode; title: string; description: string }[] = [
    { id: "merge", title: "Gabung PDF", description: "Satukan beberapa file PDF." },
    { id: "extract", title: "Ekstrak halaman", description: "Ambil halaman yang diperlukan." },
    { id: "rotate", title: "Putar halaman", description: "Rotasi seluruh halaman PDF." },
    { id: "organize", title: "Atur halaman", description: "Susun urutan atau hapus halaman." },
  ];

  return (
    <main className="min-h-screen pb-16">
      <header className="container flex h-20 items-center justify-between">
        <a href="/tuntas/" className="text-2xl font-black tracking-[-0.07em]">TUNTAS<span className="text-brand">.</span></a>
        <a href="/tuntas/" className="text-sm font-bold text-muted hover:text-brand">← Kembali ke beranda</a>
      </header>

      <section className="container max-w-4xl pt-8">
        <p className="eyebrow">Document Studio</p>
        <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Atur PDF tanpa ribet.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          Gabungkan dokumen, ambil halaman, putar, susun ulang, atau hapus halaman PDF. File diproses langsung di browser dan tidak diunggah ke server TUNTAS.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {modes.map((item) => (
            <button key={item.id} type="button" onClick={() => changeMode(item.id)}
              className={`rounded-2xl border p-4 text-left transition ${mode === item.id ? "border-brand bg-brand-soft ring-2 ring-brand/10" : "border-ink/10 bg-white/70 hover:border-brand/30"}`}>
              <span className="text-sm font-extrabold">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-muted">{item.description}</span>
            </button>
          ))}
        </div>

        <section className="surface mt-5 rounded-3xl p-5 sm:p-8">
          <div>
            <h2 className="text-lg font-extrabold">{mode === "merge" ? "Pilih beberapa PDF" : "Pilih satu file PDF"}</h2>
            <p className="mt-1 text-xs leading-5 text-muted">Maksimal 50 MB per file, maksimal 10 file. PDF terenkripsi belum didukung.</p>
          </div>

          <label className="mt-5 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand/25 bg-brand/5 px-5 py-7 text-center transition hover:border-brand/50 hover:bg-brand/10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-lg font-black text-brand shadow-sm">PDF</span>
            <span className="mt-3 text-sm font-extrabold">Ketuk untuk memilih file</span>
            <span className="mt-1 text-xs text-muted">Format PDF · Maksimal 50 MB per file</span>
            <input className="sr-only" type="file" accept="application/pdf,.pdf" multiple={mode === "merge"} onChange={(event) => selectFiles(event.target.files)} />
          </label>

          {files.length > 0 && (
            <div className="mt-4 rounded-2xl border border-ink/10 bg-white/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold">{files.length} file dipilih</span>
                <span className="text-xs text-muted">{formatSize(totalSize)} total</span>
              </div>
              <ul className="space-y-2">
                {files.map((file, index) => (
                  <li key={file.name + file.lastModified + index} className="flex items-center justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate font-semibold">{file.name}</span>
                    <span className="shrink-0 text-muted">{formatSize(file.size)}</span>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => { setFiles([]); setPageCount(null); setSuccess(""); }} className="mt-3 text-xs font-bold text-red-600 hover:underline">Hapus pilihan</button>
            </div>
          )}

          {mode === "extract" && (
            <div className="mt-5">
              <label htmlFor="page-ranges" className="text-sm font-bold">Halaman yang diambil</label>
              <input id="page-ranges" value={ranges} onChange={(event) => setRanges(event.target.value)} placeholder="Contoh: 1,3-5,8" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10" />
              <p className="mt-1 text-xs text-muted">Pisahkan nomor halaman dengan koma. Rentang ditulis dengan tanda hubung.</p>
            </div>
          )}

          {mode === "organize" && (
            <div className="mt-5">
              <label htmlFor="page-order" className="text-sm font-bold">Urutan halaman hasil</label>
              <input id="page-order" value={pageOrder} onChange={(event) => setPageOrder(event.target.value)} placeholder="Contoh: 3,1,2,5-7" className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10" />
              <p className="mt-1 text-xs leading-5 text-muted">Tulis nomor halaman sesuai urutan hasil. Contoh 3,1,2 akan memindahkan halaman 3 ke depan. Halaman yang tidak ditulis akan dihapus dari hasil akhir.{pageCount ? " Total halaman sumber: " + pageCount + "." : ""}</p>
            </div>
          )}

          {mode === "rotate" && (
            <div className="mt-5">
              <label htmlFor="rotation" className="text-sm font-bold">Putar searah jarum jam</label>
              <select id="rotation" value={rotation} onChange={(event) => setRotation(event.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-brand">
                <option value="90">90°</option><option value="180">180°</option><option value="270">270°</option>
              </select>
            </div>
          )}

          {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          {success && <p role="status" className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{success}</p>}

          <button type="button" disabled={busy || !files.length} onClick={run} className="mt-6 flex w-full items-center justify-center rounded-full bg-brand px-6 py-4 text-sm font-extrabold text-white transition hover:bg-[#12573f] disabled:cursor-not-allowed disabled:opacity-45">
            {busy ? "Sedang memproses..." : mode === "merge" ? "Gabungkan PDF" : mode === "extract" ? "Ekstrak halaman" : mode === "organize" ? "Terapkan urutan halaman" : "Putar PDF"}
          </button>
          <p className="mt-3 text-center text-[11px] leading-5 text-muted">Proses berlangsung di perangkat ini. Jangan tutup tab sampai unduhan dimulai.</p>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-ink/10 bg-white/55 p-4"><p className="text-xs font-extrabold">Privasi</p><p className="mt-1 text-xs leading-5 text-muted">File tidak dikirim ke server aplikasi untuk tiga operasi ini.</p></div>
          <div className="rounded-2xl border border-ink/10 bg-white/55 p-4"><p className="text-xs font-extrabold">Batasan</p><p className="mt-1 text-xs leading-5 text-muted">PDF dengan password, tanda tangan digital, atau struktur kompleks mungkin tidak dapat diproses dengan benar.</p></div>
        </div>
      </section>
    </main>
  );
}
