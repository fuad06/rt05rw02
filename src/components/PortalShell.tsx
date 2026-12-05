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
  MoreHorizontal,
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
  const [moreOpen, setMoreOpen] = useState(false);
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
      {/* Top Navbar matching reference layout + ZettBOT mobile overflow */}
      <header className="no-print sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0E909C] to-[#0F2937] flex items-center justify-center text-white shadow-sm">
                <Building2 className="w-5 h-5" />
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

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3.5 py-2 rounded-full text-sm font-semibold transition ${
                      active
                        ? "text-[#0E909C] bg-[#E8F7F9]"
                        : "text-slate-600 hover:text-[#0F2937] hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Overflow Quick Links ("Lainnya") */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className="px-3 py-2 rounded-full text-sm font-semibold text-slate-600 hover:text-[#0F2937] hover:bg-slate-50 inline-flex items-center gap-1 transition"
                >
                  <span>Lainnya</span>
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {moreOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-xl border border-slate-100 p-2 z-50"
                    onMouseLeave={() => setMoreOpen(false)}
                  >
                    <Link
                      href="/keuangan?tab=iuran"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#E8F7F9] hover:text-[#0E909C]"
                    >
                      Iuran Kas Bulanan Warga
                    </Link>
                    <Link
                      href="/keuangan?tab=arisan"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#E8F7F9] hover:text-[#0E909C]"
                    >
                      Arisan & Ketempatan RT
                    </Link>
                    <Link
                      href="/layanan?tab=regulasi"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#E8F7F9] hover:text-[#0E909C]"
                    >
                      Dokumen Regulasi & SK RT
                    </Link>
                    <Link
                      href="/layanan?tab=aspirasi"
                      onClick={() => setMoreOpen(false)}
                      className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#E8F7F9] hover:text-[#0E909C]"
                    >
                      Pojok Warga & Rekap PDF
                    </Link>
                  </div>
                )}
              </div>
            </nav>

            {/* Right CTA & Contact */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <Link
                  href={isAdmin ? "/admin" : "/login"}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold shadow-sm transition"
                >
                  {isAdmin ? (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Dashboard Admin</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk Admin</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Link>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Phone className="w-3 h-3 text-[#0E909C]" />
                  {phone}
                </span>
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 text-[#0F2937] hover:bg-slate-50 transition"
                aria-label="Buka menu navigasi"
              >
                {drawerOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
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
                  className={`block px-4 py-2.5 rounded-xl text-sm font-semibold ${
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
                className="px-3 py-2 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 text-center"
              >
                Arisan & Iuran
              </Link>
              <Link
                href="/layanan?tab=aspirasi"
                onClick={() => setDrawerOpen(false)}
                className="px-3 py-2 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 text-center"
              >
                Pojok Aspirasi
              </Link>
            </div>
            <Link
              href={isAdmin ? "/admin" : "/login"}
              onClick={() => setDrawerOpen(false)}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0E909C] text-white text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isAdmin ? "Buka Dashboard Admin" : "Login Pengurus Admin"}</span>
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Dark Navy Footer matching reference layout */}
      <footer className="no-print bg-[#0F2937] text-slate-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
            <span className="leading-snug">{alamat}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#22D3EE] shrink-0" />
            <span>{phone}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#22D3EE] shrink-0" />
            <span className="truncate">{email}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[#22D3EE] shrink-0" />
            <span>rt05rw02.vercel.app</span>
          </div>
        </div>
        <div className="bg-[#091B26] py-3.5 px-4 text-center text-xs text-slate-400">
          RT 05 RW 02 Desa Ajibarang Kulon &nbsp;|&nbsp; Guyub, Transparan, Melayani Warga.
        </div>
      </footer>
    </div>
  );
}
