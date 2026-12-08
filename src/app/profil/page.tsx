"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Compass,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { fetchWithCache } from "@/lib/client-cache";

interface ProfilData {
  profil: {
    namart: string;
    desa: string;
    kecamatan: string;
    kabupaten: string;
    visi: string;
    misi: string;
    tipologi: string;
    batasutara: string;
    batasselatan: string;
    batastimur: string;
    batasbarat: string;
    latitude: string;
    longitude: string;
    alamatsekretariat: string;
    notelepon: string;
    email: string;
  } | null;
  pengurus: {
    id: number;
    nama: string;
    jabatan: string;
    bidang: string;
    notelepon: string;
    periode: string;
    urutan: number;
  }[];
}

interface StatistikData {
  summary: {
    totalWarga: number;
    totalKK: number;
    lakiLaki: number;
    perempuan: number;
    tetap: number;
    kontrak: number;
    pesertaArisan: number;
  };
  blokDistribusi: { blok: string; jumlah: number }[];
  daftarPublik: {
    id: number;
    kodewarga: string;
    namalengkap: string;
    jeniskelamin: string;
    alamatblok: string;
    statushunian: string;
    pesertaarisan: boolean;
  }[];
}

export default function ProfilPage() {
  const [profilData, setProfilData] = useState<ProfilData | null>(null);
  const [statData, setStatData] = useState<StatistikData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchWarga, setSearchWarga] = useState("");

  useEffect(() => {
    Promise.all([
      fetchWithCache<ProfilData>("/api/profil"),
      fetchWithCache<StatistikData>("/api/statistik"),
    ])
      .then(([p, s]) => {
        setProfilData(p);
        setStatData(s);
      })
      .finally(() => setLoading(false));
  }, []);

  const profil = profilData?.profil;
  const pengurusList = profilData?.pengurus || [];
  const s = statData?.summary;

  const lat = Number(profil?.latitude || -7.4126);
  const lon = Number(profil?.longitude || 109.0668);
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    lon - 0.006
  }%2C${lat - 0.005}%2C${lon + 0.006}%2C${lat + 0.005}&layer=mapnik&marker=${lat}%2C${lon}`;
  const gmapsUrl = `https://www.google.com/maps?q=${lat},${lon}`;

  const totalGender = (s?.lakiLaki || 0) + (s?.perempuan || 0) || 1;
  const pctL = Math.round(((s?.lakiLaki || 0) / totalGender) * 100);
  const pctP = 100 - pctL;

  const filteredWarga = (statData?.daftarPublik || []).filter(
    (w) =>
      w.namalengkap.toLowerCase().includes(searchWarga.toLowerCase()) ||
      w.alamatblok.toLowerCase().includes(searchWarga.toLowerCase()) ||
      w.kodewarga.toLowerCase().includes(searchWarga.toLowerCase())
  );

  return (
    <PortalShell profil={profil}>
      <PageHeader
        breadcrumbLabel="Profil & Data"
        eyebrow="Profil Wilayah & Kependudukan"
        title={profil?.namart || "RT 05 RW 02"}
        accentTitle={profil?.desa || "Desa Ajibarang Kulon"}
        description={`${profil?.kecamatan || "Kecamatan Ajibarang"}, ${
          profil?.kabupaten || "Kabupaten Banyumas"
        } — Tipologi: ${profil?.tipologi || "Memuat..."}`}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Visi, Misi & Batas Wilayah + Peta */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <div className="soft-card rounded-2xl p-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E909C]">
                <Building2 className="w-4 h-4" aria-hidden="true" /> Visi & Misi RT
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F2937]">Visi</h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {loading ? "Memuat visi..." : profil?.visi}
                </p>
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F2937]">Misi</h2>
                <div className="mt-1 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {loading ? "Memuat misi..." : profil?.misi}
                </div>
              </div>
            </div>

            <div className="soft-card rounded-2xl p-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Compass className="w-4 h-4" aria-hidden="true" /> Batas Wilayah & Tipologi
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">
                    Sebelah Utara
                  </span>
                  <span className="font-semibold text-[#0F2937]">
                    {profil?.batasutara || "-"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">
                    Sebelah Selatan
                  </span>
                  <span className="font-semibold text-[#0F2937]">
                    {profil?.batasselatan || "-"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">
                    Sebelah Timur
                  </span>
                  <span className="font-semibold text-[#0F2937]">
                    {profil?.batastimur || "-"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">
                    Sebelah Barat
                  </span>
                  <span className="font-semibold text-[#0F2937]">
                    {profil?.batasbarat || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Peta Wilayah */}
          <div className="lg:col-span-6">
            <div className="soft-card rounded-2xl p-6 h-full flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E909C]">
                  <MapPin className="w-4 h-4" aria-hidden="true" /> Peta Wilayah RT 05 RW 02
                </div>
                <a
                  href={gmapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E909C] hover:underline"
                >
                  Buka Google Maps <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 h-72 sm:h-80">
                <iframe
                  title="Peta Wilayah RT 05 RW 02 Desa Ajibarang Kulon"
                  src={osmUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>

              <div className="text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
                <span>{profil?.alamatsekretariat}</span>
                <span className="font-mono bg-slate-100 px-2.5 py-1 rounded-md tabular-nums">
                  {lat}, {lon}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Struktur Pemerintahan & Organisasi RT */}
        <section className="space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0E909C]">
              Struktur Pemerintahan & Organisasi
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F2937] mt-1">
              Pengurus RT 05 RW 02 Masa Bakti Aktif
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {pengurusList.map((p) => (
              <div key={p.id} className="soft-card rounded-2xl p-5 flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E6F7F9] text-[#0E909C] font-extrabold text-lg flex items-center justify-center shrink-0">
                  {p.nama
                    .replace(/^(Bpk\.|Ibu|H\.)\s*/gi, "")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F7F9] text-[#0E909C] text-[11px] font-bold">
                    {p.jabatan}
                  </span>
                  <h3 className="font-bold text-[#0F2937] text-base">
                    {p.nama}
                  </h3>
                  <p className="text-xs text-slate-500">{p.bidang}</p>
                  <div className="pt-1 flex items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#0E909C]" aria-hidden="true" />
                      {p.notelepon}
                    </span>
                    <span className="text-slate-400">({p.periode})</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data Statistik & Kependudukan */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0E909C]">
                Data Statistik & Kependudukan
              </span>
              <h2 className="text-2xl font-extrabold text-[#0F2937] mt-1">
                Rekap Warga & Komposisi Penduduk
              </h2>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-slate-100 hover:bg-[#E8F7F9] text-xs font-semibold text-[#0F2937] hover:text-[#0E909C] transition self-start"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Detail No. HP Warga khusus Admin</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="soft-card rounded-2xl p-5">
              <span className="text-xs font-semibold text-slate-500">
                Total Warga Aktif
              </span>
              <div className="mt-1 text-2xl font-extrabold text-[#0F2937] tabular-nums">
                {s?.totalWarga ?? 0} Orang
              </div>
            </div>
            <div className="soft-card rounded-2xl p-5">
              <span className="text-xs font-semibold text-slate-500">
                Jumlah KK
              </span>
              <div className="mt-1 text-2xl font-extrabold text-[#0E909C] tabular-nums">
                {s?.totalKK ?? 0} KK
              </div>
            </div>
            <div className="soft-card rounded-2xl p-5">
              <span className="text-xs font-semibold text-slate-500">
                Laki-laki / Perempuan
              </span>
              <div className="mt-1 text-2xl font-extrabold text-[#0F2937] tabular-nums">
                {s?.lakiLaki ?? 0} / {s?.perempuan ?? 0}
              </div>
            </div>
            <div className="soft-card rounded-2xl p-5">
              <span className="text-xs font-semibold text-slate-500">
                Peserta Arisan Aktif
              </span>
              <div className="mt-1 text-2xl font-extrabold text-violet-600 tabular-nums">
                {s?.pesertaArisan ?? 0} Warga
              </div>
            </div>
          </div>

          {/* Visual Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="soft-card rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-[#0F2937] text-base">
                Komposisi Jenis Kelamin
              </h3>
              <div className="h-4 rounded-full bg-slate-100 overflow-hidden flex">
                <div
                  className="bg-[#0E909C] h-full transition-all"
                  style={{ width: `${pctL}%` }}
                />
                <div
                  className="bg-rose-400 h-full transition-all"
                  style={{ width: `${pctP}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-sm tabular-nums">
                <span className="inline-flex items-center gap-2 font-semibold text-[#0F2937]">
                  <span className="w-3 h-3 rounded-full bg-[#0E909C]" />
                  Laki-laki: {s?.lakiLaki ?? 0} ({pctL}%)
                </span>
                <span className="inline-flex items-center gap-2 font-semibold text-[#0F2937]">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  Perempuan: {s?.perempuan ?? 0} ({pctP}%)
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Warga Tetap: {s?.tetap ?? 0}</span>
                <span>Warga Kontrak: {s?.kontrak ?? 0}</span>
              </div>
            </div>

            <div className="soft-card rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-[#0F2937] text-base">
                Sebaran Warga per Blok / Wilayah
              </h3>
              <div className="space-y-3">
                {(statData?.blokDistribusi || []).map((b) => {
                  const pct = Math.round(
                    (b.jumlah / Math.max(1, s?.totalWarga || 1)) * 100
                  );
                  return (
                    <div key={b.blok} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-600 tabular-nums">
                        <span>{b.blok}</span>
                        <span>
                          {b.jumlah} Warga ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0E909C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Public Resident Directory */}
          <div className="soft-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0E909C]" aria-hidden="true" />
                <h3 className="font-bold text-[#0F2937] text-base">
                  Daftar Anggota Warga RT 05 RW 02
                </h3>
              </div>
              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Cari nama atau nomor rumah warga"
                  value={searchWarga}
                  onChange={(e) => setSearchWarga(e.target.value)}
                  placeholder="Cari nama atau nomor rumah..."
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Demi perlindungan privasi warga, kolom Nomor HP, NIK, dan Nomor KK
              disembunyikan di halaman publik dan hanya dapat diakses oleh
              Pengurus melalui Dashboard Admin.
            </div>

            <div className="table-frame">
              <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">Kode</th>
                    <th className="py-3 px-3.5 font-semibold">Nama Lengkap</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">Jenis Kelamin</th>
                    <th className="py-3 px-3.5 font-semibold">Nomor Rumah</th>
                    <th className="py-3 px-3.5 font-semibold">Hunian</th>
                    <th className="py-3 px-3.5 font-semibold">Arisan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredWarga.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {w.kodewarga}
                      </td>
                      <td className="py-3 px-3.5 font-semibold text-[#0F2937]">
                        {w.namalengkap}
                      </td>
                      <td className="py-3 px-3.5 text-slate-600 whitespace-nowrap">
                        {w.jeniskelamin}
                      </td>
                      <td className="py-3 px-3.5 text-slate-600">
                        {w.alamatblok}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 whitespace-nowrap">
                          {w.statushunian}
                        </span>
                      </td>
                      <td className="py-3 px-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                            w.pesertaarisan
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {w.pesertaarisan ? "Peserta" : "Non-Peserta"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredWarga.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-slate-400"
                      >
                        Tidak ada data warga sesuai pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
