"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Globe,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";

export interface PortalProfilShort {
  namart: string;
  desa: string;
  alamatsekretariat: string;
  notelepon: string;
  email: string;
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil & Data" },
  { href: "/keuangan", label: "Keuangan & Arisan" },
  { href: "/informasi", label: "Informasi & Galeri" },
  { href: "/layanan", label: "Layanan & Aspirasi" },
];

export function PortalShell({
  children,
  profil,
}: {
  children: React.ReactNode;
  profil?: PortalProfilShort | null;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setIsAdmin(Boolean(d?.admin)))
      .catch(() => setIsAdmin(false));
  }, [pathname]);

  const phone = profil?.notelepon || "0812-2650-0502";
  const email = profil?.email || "rt05rw02.ajibarangkulon@gmail.com";
  const alamat =
    profil?.alamatsekretariat ||
    "RT 05 RW 02, Desa Ajibarang Kulon, Kec. Ajibarang";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0F2937] focus:text-white focus:text-sm focus:font-semibold"
      >
        Langsung ke konten utama
      </a>

      {/* Top Sticky Navbar */}
      <header className="no-print sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="h-[76px] flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0E909C] to-[#0F2937] flex items-center justify-center text-white shadow-sm group-hover:scale-[1.03] transition">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <span className="block text-base sm:text-lg font-extrabold tracking-tight text-[#0F2937]">
                  RT 05 RW 02
                </span>
                <span className="block text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-[#0E909C] uppercase">
                  Ajibarang Kulon
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1.5">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3.5 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap ${
                      active
                        ? "text-[#0E909C] bg-[#E8F7F9]"
                        : "text-slate-600 hover:text-[#0F2937] hover:bg-slate-100/70"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right CTA & Contact */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <Link
                  href={isAdmin ? "/admin" : "/login"}
                  className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold shadow-sm transition"
                >
                  {isAdmin ? (
                    <>
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Dashboard Admin</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk Admin</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </Link>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Phone className="w-3 h-3 text-[#0E909C]" aria-hidden="true" />
                  {phone}
                </span>
              </div>

              {/* Mobile Menu Button (>= 44px touch target) */}
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 text-[#0F2937] hover:bg-slate-50 transition"
                aria-label={drawerOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                aria-expanded={drawerOpen}
              >
                {drawerOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1.5 shadow-lg">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? "bg-[#E8F7F9] text-[#0E909C]"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <Link
                href="/keuangan?tab=arisan"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 text-center"
              >
                Arisan & Iuran
              </Link>
              <Link
                href="/layanan?tab=aspirasi"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 text-center"
              >
                Pojok Aspirasi
              </Link>
            </div>
            <Link
              href={isAdmin ? "/admin" : "/login"}
              onClick={() => setDrawerOpen(false)}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[#0E909C] text-white text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{isAdmin ? "Buka Dashboard Admin" : "Login Pengurus Admin"}</span>
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Structured 3-Column Dark Navy Footer */}
      <footer className="no-print bg-[#0F2937] text-slate-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0E909C] flex items-center justify-center text-white">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-extrabold text-base text-white">
                  RT 05 RW 02
                </div>
                <div className="text-[11px] font-semibold tracking-[0.16em] text-[#22D3EE] uppercase">
                  Desa Ajibarang Kulon
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
              Portal resmi layanan administrasi warga, transparansi anggaran kas
              & iuran, kocok arisan, serta penyaluran aspirasi lingkungan.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
              Tautan Cepat
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
              <li>
                <Link href="/profil" className="hover:text-white transition">
                  Profil & Kependudukan
                </Link>
              </li>
              <li>
                <Link href="/keuangan" className="hover:text-white transition">
                  Bank Data & Iuran Kas
                </Link>
              </li>
              <li>
                <Link href="/keuangan?tab=arisan" className="hover:text-white transition">
                  Arisan & Ketempatan
                </Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-white transition">
                  Layanan Surat Online
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-xs sm:text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
              Kontak Sekretariat
            </h3>
            <div className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{alamat}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Phone className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span>{phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Mail className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span className="truncate">{email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Globe className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span>rt05rw02.vercel.app</span>
            </div>
          </div>
        </div>
        <div className="bg-[#091B26] py-3.5 px-4 text-center text-xs text-slate-400">
          RT 05 RW 02 Desa Ajibarang Kulon &nbsp;|&nbsp; Guyub, Transparan, Melayani Warga.
        </div>
      </footer>
    </div>
  );
}
