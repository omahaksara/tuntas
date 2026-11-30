import InvoiceMaker from "./InvoiceMaker";

export const metadata = {
  title: "Invoice, Nota & Kwitansi — TUNTAS",
  description: "Buat invoice, nota penjualan, dan kwitansi dengan perhitungan otomatis. Cetak atau simpan PDF langsung di browser.",
};

export default function InvoicePage() {
  return <InvoiceMaker />;
}
