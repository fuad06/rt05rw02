import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Portal Digital RT 05 RW 02 — Desa Ajibarang Kulon",
  description:
    "Sistem informasi warga, transparansi kas & iuran RT, arisan, agenda, galeri, serta layanan surat pengantar online RT 05 RW 02 Desa Ajibarang Kulon.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#0F2937]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
