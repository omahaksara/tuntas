import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "TUNTAS — Kerjaan digital, beres.", template: "%s | TUNTAS" },
  description: "Satu workspace praktis untuk dokumen, alat digital, pendidikan, dan otomasi kerja.",
  applicationName: "TUNTAS"
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f6f8f5" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
