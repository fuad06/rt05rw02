"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  FileCheck2,
  FileText,
  Home as HomeIcon,
  Landmark,
  MapPinned,
  MessageSquareHeart,
  Newspaper,
  RefreshCw,
  Shuffle,
  Users,
  Wallet,
} from "lucide-react";
import { PortalShell, PortalProfilShort } from "@/components/PortalShell";
import { HeroIllustration } from "@/components/HeroIllustration";
import { fetchWithCache } from "@/lib/client-cache";
import { formatRupiah, formatTanggalIndo } from "@/lib/format";

interface HomeResponse {
  profil:
    | (PortalProfilShort & {
        visi: string;
        tipologi: string;
      })
    | null;
  pengurus: {
    id: number;
    nama: string;
    jabatan: string;
    bidang: string;
  }[];
  metrics: {
    totalWarga: number;
    totalKK: number;
    lakiLaki: number;
    perempuan: number;
    totalPemasukan: number;
    totalPengeluaran: number;
    saldoKas: number;
    agendaMendatang: number;
    suratSelesai: number;
  };
  latestBerita: {
    id: number;
    kodeberita: string;
    judul: string;
    kategori: string;
    ringkasan: string;
    tanggalterbit: string;
    penting: boolean;
  }[];
  latestAgenda: {
    id: number;
    kodeagenda: string;
    judul: string;
    kategori: string;
    tanggal: string;
    waktu: string;
    lokasi: string;
  }[];
  latestArisan: {
    id: number;
    putaran: number;
    periodebulan: string;
    namapemenang: string;
    namaketempatan: string;
  } | null;
}

const SERVICE_CARDS = [
  {
    title: "Profil, Peta & Statistik RT",
    desc: "Visi misi, batas wilayah, tipologi RT, struktur pengurus, dan grafik kependudukan warga.",
    href: "/profil",
    icon: MapPinned,
    iconBg: "bg-[#E0F7F9]",
    iconColor: "text-[#0E909C]",
  },
  {
    title: "Bank Data & Iuran Kas RT",
    desc: "Transparansi APB-RT, laporan penggunaan dana, dokumen kegiatan, dan iuran bulanan KK.",
    href: "/keuangan",
    icon: Wallet,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-emerald-600",
  },
  {
    title: "Arisan & Kumpulan RT",
    desc: "Sistem undian acak transparan untuk pemenang arisan serta jadwal ketempatan tuan rumah.",
    href: "/keuangan?tab=arisan",
    icon: Shuffle,
    iconBg: "bg-[#F5F3FF]",
    iconColor: "text-violet-600",
  },
  {
    title: "Layanan Surat Online",
    desc: "Ajukan surat pengantar secara mandiri, pantau kode tiket, dan cetak PDF bernomor resmi.",
    href: "/layanan",
    icon: FileCheck2,
    iconBg: "bg-[#FFFBEB]",
    iconColor: "text-amber-600",
  },
  {
    title: "Berita, Agenda & Galeri",
    desc: "Publikasi kegiatan warga, jadwal rapat & kerja bakti, serta dokumentasi foto dan video.",
    href: "/informasi",
    icon: Newspaper,
    iconBg: "bg-[#FFF1F2]",
    iconColor: "text-rose-600",
  },
  {
    title: "Regulasi & Pojok Aspirasi",
    desc: "Arsip Peraturan/SK RT serta kotak saran, pengaduan, ide pembangunan & rekap bulanan PDF.",
    href: "/layanan?tab=aspirasi",
    icon: MessageSquareHeart,
    iconBg: "bg-[#F0F9FF]",
    iconColor: "text-sky-600",
  },
];

export default function HomePage() {
  const [data, setData] = useState<HomeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHome = async (force = false) => {
    try {
      setLoading(true);
      setError("");
      const res = await fetchWithCache<HomeResponse>("/api/home", force);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat portal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome(false);
  }, []);

  const m = data?.metrics;

  return (
    <PortalShell profil={data?.profil}>
      {/* Hero Section with soft ice-teal atmospheric backdrop */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF9FB] via-[#F6FCFD] to-white pt-10 pb-22 sm:pt-16 sm:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-cyan-200/80 shadow-2xs text-[11px] font-bold tracking-[0.2em] text-slate-600 uppercase">
                <span>Guyub</span>
                <span className="text-[#0E909C]" aria-hidden="true">•</span>
                <span>Transparan</span>
                <span className="text-[#0E909C]" aria-hidden="true">•</span>
                <span>Melayani</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#0F2937]">
                Portal Warga
                <span className="block text-[#0E909C] mt-1">
                  RT 05 RW 02 Digital
                </span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
                Sistem informasi terpadu{" "}
                <strong className="font-semibold text-[#0F2937]">
                  Desa Ajibarang Kulon
                </strong>{" "}
                untuk pengajuan surat pengantar online, transparansi kas & iuran
                warga, kocok arisan, serta penyaluran aspirasi lingkungan.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-2.5 min-h-[46px] px-6 py-3 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-semibold text-sm shadow-md shadow-cyan-900/15 transition"
                >
                  <span>Ajukan Surat & Layanan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/keuangan"
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-white border border-slate-200 hover:border-[#0E909C] text-[#0F2937] font-semibold text-sm shadow-2xs transition"
                >
                  <span>Lihat Kas & Iuran</span>
                </Link>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="lg:col-span-6">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Floating 4-Column Stat Strip Card */}
      <section className="relative z-10 -mt-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-[0_20px_50px_-15px_rgba(15,41,55,0.12)] border border-slate-100 px-5 py-6 sm:px-8 sm:py-7">
          {error ? (
            <div className="flex items-center justify-between gap-4 text-sm text-rose-600">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadHome(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 font-semibold"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" /> Coba Lagi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-100">
              <div className="flex items-center gap-3.5 lg:pr-5">
                <div className="w-12 h-12 rounded-full bg-[#E6F7F9] ring-4 ring-[#F3FBFC] flex items-center justify-center text-[#0E909C] shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  {loading ? (
                    <div className="h-7 w-12 rounded-lg bg-slate-200/70 animate-pulse mb-1" />
                  ) : (
                    <div className="text-xl sm:text-2xl font-extrabold text-[#0F2937] tabular-nums">
                      {m?.totalWarga ?? 0}
                    </div>
                  )}
                  <div className="text-xs font-medium text-slate-500">
                    Warga Terdaftar
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 lg:px-5">
                <div className="w-12 h-12 rounded-full bg-[#E6F7F9] ring-4 ring-[#F3FBFC] flex items-center justify-center text-[#0E909C] shrink-0">
                  <HomeIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  {loading ? (
                    <div className="h-7 w-12 rounded-lg bg-slate-200/70 animate-pulse mb-1" />
                  ) : (
                    <div className="text-xl sm:text-2xl font-extrabold text-[#0F2937] tabular-nums">
                      {m?.totalKK ?? 0}
                    </div>
                  )}
                  <div className="text-xs font-medium text-slate-500">
                    Kepala Keluarga
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 lg:px-5">
                <div className="w-12 h-12 rounded-full bg-[#E6F7F9] ring-4 ring-[#F3FBFC] flex items-center justify-center text-[#0E909C] shrink-0">
                  <Landmark className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  {loading ? (
                    <div className="h-6 w-24 rounded-lg bg-slate-200/70 animate-pulse mb-1" />
                  ) : (
                    <div className="text-base sm:text-lg font-extrabold text-[#0F2937] leading-tight tabular-nums">
                      {formatRupiah(m?.saldoKas ?? 0)}
                    </div>
                  )}
                  <div className="text-xs font-medium text-slate-500">
                    Saldo Kas RT
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 lg:pl-5">
                <div className="w-12 h-12 rounded-full bg-[#E6F7F9] ring-4 ring-[#F3FBFC] flex items-center justify-center text-[#0E909C] shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  {loading ? (
                    <div className="h-7 w-12 rounded-lg bg-slate-200/70 animate-pulse mb-1" />
                  ) : (
                    <div className="text-xl sm:text-2xl font-extrabold text-[#0F2937] tabular-nums">
                      {(m?.agendaMendatang ?? 0) + (m?.suratSelesai ?? 0)}
                    </div>
                  )}
                  <div className="text-xs font-medium text-slate-500">
                    Agenda & Surat Selesai
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Feature Grid 2x3 */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-xs font-bold tracking-[0.2em] text-slate-500 uppercase">
            Layanan & Transparansi RT 05 RW 02
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F2937] leading-tight">
            Semua Informasi & Administrasi
            <span className="block text-[#0E909C]">
              Dalam Satu Portal Warga
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 pt-1">
            Akses profil wilayah, laporan keuangan kas & iuran, hasil arisan,
            berita kegiatan, hingga surat pengantar resmi dengan mudah.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="soft-card group rounded-2xl p-6 flex flex-col justify-between hover:-translate-y-1 hover:border-[#BEE8EE]"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-2xs`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#0F2937] group-hover:text-[#0E909C] transition">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <span className="w-9 h-9 rounded-full bg-[#E8F7F9] text-[#0E909C] group-hover:bg-[#0E909C] group-hover:text-white inline-flex items-center justify-center transition">
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Highlight Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Berita Terbaru */}
          <div className="soft-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E909C]">
                  <Newspaper className="w-4 h-4" aria-hidden="true" /> Berita & Pengumuman
                </span>
                <Link
                  href="/informasi"
                  className="text-xs font-semibold text-slate-500 hover:text-[#0E909C]"
                >
                  Semua →
                </Link>
              </div>
              <div className="space-y-3">
                {loading && (
                  <div className="space-y-3">
                    <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                    <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                  </div>
                )}
                {!loading && (!data?.latestBerita || data.latestBerita.length === 0) && (
                  <p className="text-sm text-slate-500">Belum ada berita.</p>
                )}
                {data?.latestBerita?.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-100"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#0E909C]">
                      <span className="whitespace-nowrap">{b.kategori}</span>
                      <span className="text-slate-500">
                        {formatTanggalIndo(b.tanggalterbit)}
                      </span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[#0F2937] leading-snug">
                      {b.judul}
                    </h4>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Agenda Mendatang */}
          <div className="soft-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" /> Agenda Kegiatan RT
                </span>
                <Link
                  href="/informasi?tab=agenda"
                  className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
                >
                  Jadwal →
                </Link>
              </div>
              <div className="space-y-3">
                {loading && (
                  <div className="space-y-3">
                    <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                    <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                  </div>
                )}
                {!loading && (!data?.latestAgenda || data.latestAgenda.length === 0) && (
                  <p className="text-sm text-slate-500">Belum ada agenda.</p>
                )}
                {data?.latestAgenda?.map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800">
                      <span className="whitespace-nowrap">{a.kategori}</span>
                      <span>{formatTanggalIndo(a.tanggal)}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[#0F2937] leading-snug">
                      {a.judul}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {a.waktu} • {a.lokasi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Info Arisan Terakhir & Pengurus Inti */}
          <div className="soft-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700">
                  <Shuffle className="w-4 h-4" aria-hidden="true" /> Info Arisan & Ketempatan
                </span>
                <Link
                  href="/keuangan?tab=arisan"
                  className="text-xs font-semibold text-slate-500 hover:text-violet-700"
                >
                  Detail →
                </Link>
              </div>
              {loading ? (
                <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
              ) : data?.latestArisan ? (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-cyan-50 border border-violet-100 space-y-2.5">
                  <div className="text-xs font-bold text-violet-800">
                    Putaran {data.latestArisan.putaran} • Periode{" "}
                    {data.latestArisan.periodebulan}
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Pemenang Arisan:
                    </span>
                    <span className="text-base font-extrabold text-[#0F2937]">
                      {data.latestArisan.namapemenang}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Ketempatan Kumpulan:
                    </span>
                    <span className="text-sm font-bold text-[#0E909C]">
                      {data.latestArisan.namaketempatan}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Belum ada riwayat kocok arisan.
                </p>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Pengurus Inti RT 05
                </span>
                {data?.pengurus?.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-[#0F2937]">
                      {p.nama}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold whitespace-nowrap">
                      {p.jabatan}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner Card */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#E3F6F8] via-[#ECF9FB] to-[#E5F7F9] border border-[#CDECF0] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-sm">
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[280px] bg-white rounded-2xl shadow-lg border border-slate-100 p-4 transform -rotate-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <span className="text-[11px] font-extrabold text-[#0F2937]">
                  RT 05 RW 02
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0E909C] text-white text-[9px] font-bold">
                  ONLINE
                </span>
              </div>
              <div className="space-y-2">
                <div className="h-3 w-3/4 rounded bg-slate-800" />
                <div className="h-2.5 w-1/2 rounded bg-[#0E909C]" />
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-2 rounded-lg bg-[#E6F7F9] text-[10px] font-bold text-[#0E909C]">
                    Surat Online
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 text-[10px] font-bold text-emerald-700">
                    Rekap PDF
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-3 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F2937]">
              Punya Saran atau{" "}
              <span className="text-[#0E909C]">Ide Pembangunan?</span>
            </h3>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl">
              Sampaikan masukan, pengaduan lingkungan, atau usulan kegiatan
              melalui Pojok Warga RT 05 RW 02. Lengkap dengan rekap bulanan siap
              cetak PDF.
            </p>
            <div className="pt-1 flex flex-wrap justify-center md:justify-start gap-3">
              <Link
                href="/layanan?tab=aspirasi"
                className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-3 rounded-full bg-white border border-[#0E909C] text-[#0F2937] hover:bg-[#0E909C] hover:text-white font-semibold text-sm shadow-2xs transition"
              >
                <span>Buka Pojok Warga & Aspirasi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
