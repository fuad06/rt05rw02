"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  Landmark,
  Printer,
  Search,
  Shuffle,
  Users,
  Wallet,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { fetchWithCache } from "@/lib/client-cache";
import {
  formatRupiah,
  formatTanggalIndo,
  getJakartaNowParts,
  getNamaBulan,
  NAMA_BULAN,
} from "@/lib/format";

interface KasResponse {
  items: {
    id: number;
    kodekas: string;
    tanggal: string;
    jenis: string;
    kategori: string;
    uraian: string;
    anggaranrencana: number;
    nominal: number;
    lampiranurl: string;
    sumberref: string;
  }[];
  total: number;
  page: number;
  limit: number;
  summary: {
    totalPemasukan: number;
    totalPengeluaran: number;
    saldoKas: number;
    totalAnggaranPemasukan: number;
    totalAnggaranPengeluaran: number;
    rekapKategori: {
      kategori: string;
      jenis: string;
      anggaran: number;
      realisasi: number;
    }[];
  };
}

interface IuranResponse {
  items: {
    id: number;
    kodeiuran: string;
    namawarga: string;
    nokk: string;
    bulan: number;
    tahun: number;
    nominal: number;
    statusbayar: string;
    tanggalbayar: string;
  }[];
  total: number;
  summary: {
    totalLunas: number;
    totalBelumLunas: number;
    nominalTerkumpul: number;
  };
}

interface ArisanResponse {
  history: {
    id: number;
    kodearisan: string;
    putaran: number;
    periodebulan: string;
    tanggalundi: string;
    namapemenang: string;
    namaketempatan: string;
    nominalarisan: number;
    catatan: string;
  }[];
  peserta: {
    id: number;
    kodewarga: string;
    namalengkap: string;
    alamatblok: string;
  }[];
  activePutaran: number;
  eligiblePemenang: { id: number; namalengkap: string }[];
  eligibleKetempatan: { id: number; namalengkap: string }[];
}

function KeuanganContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState<"kas" | "iuran" | "arisan">(
    initialTab === "iuran"
      ? "iuran"
      : initialTab === "arisan"
      ? "arisan"
      : "kas"
  );

  // Kas state
  const [kasData, setKasData] = useState<KasResponse | null>(null);
  const [kasSearch, setKasSearch] = useState("");
  const [kasJenis, setKasJenis] = useState("Semua");
  const [kasPage, setKasPage] = useState(1);

  // Iuran state
  const nowParts = getJakartaNowParts();
  const [iuranBulan, setIuranBulan] = useState(nowParts.monthNum);
  const [iuranTahun, setIuranTahun] = useState(nowParts.yearNum);
  const [iuranStatus, setIuranStatus] = useState("Semua");
  const [iuranData, setIuranData] = useState<IuranResponse | null>(null);

  // Arisan state
  const [arisanData, setArisanData] = useState<ArisanResponse | null>(null);
  const [arisanSearch, setArisanSearch] = useState("");

  useEffect(() => {
    if (initialTab === "iuran" || initialTab === "arisan" || initialTab === "kas") {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadKas = useCallback(async () => {
    const q = new URLSearchParams({
      search: kasSearch,
      jenis: kasJenis,
      page: String(kasPage),
      limit: "12",
    });
    const res = await fetchWithCache<KasResponse>(`/api/kas?${q.toString()}`);
    setKasData(res);
  }, [kasSearch, kasJenis, kasPage]);

  const loadIuran = useCallback(async () => {
    const q = new URLSearchParams({
      bulan: String(iuranBulan),
      tahun: String(iuranTahun),
      status: iuranStatus,
    });
    const res = await fetchWithCache<IuranResponse>(`/api/iuran?${q.toString()}`);
    setIuranData(res);
  }, [iuranBulan, iuranTahun, iuranStatus]);

  const loadArisan = useCallback(async () => {
    const q = new URLSearchParams({ search: arisanSearch });
    const res = await fetchWithCache<ArisanResponse>(`/api/arisan?${q.toString()}`);
    setArisanData(res);
  }, [arisanSearch]);

  useEffect(() => {
    loadKas();
  }, [loadKas]);

  useEffect(() => {
    loadIuran();
  }, [loadIuran]);

  useEffect(() => {
    loadArisan();
  }, [loadArisan]);

  const s = kasData?.summary;
  const totalKasPages = Math.max(1, Math.ceil((kasData?.total || 0) / 12));

  return (
    <PortalShell>
      {/* Print Kop Surat Header */}
      <div className="hidden print-only mb-6 border-b-2 border-black pb-3 text-center">
        <h2 className="text-lg font-bold uppercase">
          RUKUN TETANGGA 05 / RW 02 DESA AJIBARANG KULON
        </h2>
        <p className="text-xs">
          Kecamatan Ajibarang, Kabupaten Banyumas — Laporan Transparansi Keuangan
          & Kegiatan
        </p>
      </div>

      <div className="no-print bg-gradient-to-b from-[#EFF9FB] to-white py-10 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E909C]">
              Bank Data, Iuran & Arisan RT
            </span>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F2937]">
              Transparansi <span className="text-[#0E909C]">Keuangan & Kas</span>
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
              Informasi terbuka Anggaran Pendapatan dan Belanja RT (APB-RT),
              status iuran warga bulanan, dan hasil kocok arisan RT 05 RW 02.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0E909C] text-sm font-semibold text-[#0F2937] shadow-xs self-start"
          >
            <Printer className="w-4 h-4 text-[#0E909C]" />
            <span>Cetak / Save PDF</span>
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("kas")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
              tab === "kas"
                ? "bg-[#0E909C] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:text-[#0F2937]"
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Bank Data & APB-RT</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("iuran")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
              tab === "iuran"
                ? "bg-[#0E909C] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:text-[#0F2937]"
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Iuran Kas Warga</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("arisan")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
              tab === "arisan"
                ? "bg-[#0E909C] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:text-[#0F2937]"
            }`}
          >
            <Shuffle className="w-4 h-4" />
            <span>Arisan & Ketempatan RT</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: BANK DATA & APB-RT */}
        {tab === "kas" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ArrowUpCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Total Pemasukan
                  </span>
                  <div className="text-xl font-extrabold text-emerald-700">
                    {formatRupiah(s?.totalPemasukan ?? 0)}
                  </div>
                </div>
              </div>

              <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <ArrowDownCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Total Pengeluaran
                  </span>
                  <div className="text-xl font-extrabold text-rose-700">
                    {formatRupiah(s?.totalPengeluaran ?? 0)}
                  </div>
                </div>
              </div>

              <div className="soft-card rounded-2xl p-5 flex items-center gap-4 bg-gradient-to-br from-[#F0FBFD] to-white">
                <div className="w-12 h-12 rounded-2xl bg-[#0E909C] text-white flex items-center justify-center shrink-0">
                  <Landmark className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Saldo Kas RT Saat Ini
                  </span>
                  <div className="text-xl font-extrabold text-[#0F2937]">
                    {formatRupiah(s?.saldoKas ?? 0)}
                  </div>
                </div>
              </div>
            </div>

            {/* Ringkasan APB-RT Per Kategori */}
            <div className="soft-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0F2937]">
                Ringkasan Realisasi APB-RT per Pos Anggaran
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(s?.rekapKategori || []).map((k) => {
                  const ratio = Math.min(
                    100,
                    Math.round((k.realisasi / Math.max(1, k.anggaran)) * 100)
                  );
                  return (
                    <div
                      key={`${k.jenis}-${k.kategori}`}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F2937]">
                          {k.kategori}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            k.jenis === "Pemasukan"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {k.jenis}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Realisasi: {formatRupiah(k.realisasi)}</span>
                        <span>Anggaran: {formatRupiah(k.anggaran)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            k.jenis === "Pemasukan"
                              ? "bg-emerald-500"
                              : "bg-[#0E909C]"
                          }`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tabel Jurnal Kas */}
            <div className="soft-card rounded-2xl p-6 space-y-4">
              <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#0F2937]">
                  Buku Kas & Laporan Penggunaan Dana RT
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="search"
                      value={kasSearch}
                      onChange={(e) => {
                        setKasSearch(e.target.value);
                        setKasPage(1);
                      }}
                      placeholder="Cari uraian / kode..."
                      className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E909C]"
                    />
                  </div>
                  <select
                    value={kasJenis}
                    onChange={(e) => {
                      setKasJenis(e.target.value);
                      setKasPage(1);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Semua">Semua Jenis</option>
                    <option value="Pemasukan">Pemasukan</option>
                    <option value="Pengeluaran">Pengeluaran</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 px-3 font-semibold">Kode & Tanggal</th>
                      <th className="py-3 px-3 font-semibold">Jenis & Pos</th>
                      <th className="py-3 px-3 font-semibold">Uraian Kegiatan</th>
                      <th className="py-3 px-3 font-semibold text-right">
                        Nominal
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(kasData?.items || []).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-mono text-xs font-bold text-[#0F2937]">
                            {item.kodekas}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatTanggalIndo(item.tanggal)}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              item.jenis === "Pemasukan"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {item.jenis}
                          </span>
                          <div className="text-xs text-slate-600 mt-1">
                            {item.kategori}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          {item.uraian}
                          {item.lampiranurl && (
                            <a
                              href={item.lampiranurl}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-xs text-[#0E909C] hover:underline mt-0.5"
                            >
                              Lihat Lampiran Dokumen
                            </a>
                          )}
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-extrabold whitespace-nowrap ${
                            item.jenis === "Pemasukan"
                              ? "text-emerald-700"
                              : "text-rose-700"
                          }`}
                        >
                          {item.jenis === "Pemasukan" ? "+" : "-"}{" "}
                          {formatRupiah(item.nominal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalKasPages > 1 && (
                <div className="no-print flex items-center justify-between pt-2 text-xs">
                  <span className="text-slate-500">
                    Halaman {kasPage} dari {totalKasPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={kasPage <= 1}
                      onClick={() => setKasPage((p) => p - 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={kasPage >= totalKasPages}
                      onClick={() => setKasPage((p) => p + 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: IURAN KAS WARGA */}
        {tab === "iuran" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Sudah Lunas ({getNamaBulan(iuranBulan)} {iuranTahun})
                </span>
                <div className="mt-1 text-2xl font-extrabold text-emerald-600">
                  {iuranData?.summary.totalLunas ?? 0} Warga
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Belum Lunas
                </span>
                <div className="mt-1 text-2xl font-extrabold text-amber-600">
                  {iuranData?.summary.totalBelumLunas ?? 0} Warga
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Total Iuran Masuk Periode Ini
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0E909C]">
                  {formatRupiah(iuranData?.summary.nominalTerkumpul ?? 0)}
                </div>
              </div>
            </div>

            <div className="soft-card rounded-2xl p-6 space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#0F2937]">
                  Daftar Status Iuran Kas Bulanan Warga
                </h2>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={iuranBulan}
                    onChange={(e) => setIuranBulan(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {NAMA_BULAN.map((nama, idx) => (
                      <option key={nama} value={idx + 1}>
                        {nama}
                      </option>
                    ))}
                  </select>
                  <select
                    value={iuranTahun}
                    onChange={(e) => setIuranTahun(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {[2025, 2026, 2027].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <select
                    value={iuranStatus}
                    onChange={(e) => setIuranStatus(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 px-3 font-semibold">Kode Iuran</th>
                      <th className="py-3 px-3 font-semibold">Nama Warga</th>
                      <th className="py-3 px-3 font-semibold">No. KK (Terlindungi)</th>
                      <th className="py-3 px-3 font-semibold">Nominal</th>
                      <th className="py-3 px-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(iuranData?.items || []).map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-mono text-xs text-slate-500">
                          {row.kodeiuran}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#0F2937]">
                          {row.namawarga}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-500">
                          {row.nokk}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          {formatRupiah(row.nominal)}
                        </td>
                        <td className="py-3 px-3">
                          {row.statusbayar === "Lunas" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Lunas
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                              <Clock className="w-3.5 h-3.5" /> Belum Lunas
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {(iuranData?.items || []).length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-center text-slate-400"
                        >
                          Belum ada tagihan iuran tercatat pada periode ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ARISAN RT */}
        {tab === "arisan" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Putaran Arisan Berjalan
                </span>
                <div className="mt-1 text-2xl font-extrabold text-violet-700">
                  Putaran Ke-{arisanData?.activePutaran ?? 1}
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Sisa Peserta Belum Menang
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0E909C]">
                  {arisanData?.eligiblePemenang.length ?? 0} dari{" "}
                  {arisanData?.peserta.length ?? 0} Peserta
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Sisa Belum Ketempatan
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0F2937]">
                  {arisanData?.eligibleKetempatan.length ?? 0} Rumah
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 soft-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-[#0F2937]">
                    Riwayat Kocok Arisan & Ketempatan Kumpulan RT
                  </h2>
                  <input
                    type="search"
                    value={arisanSearch}
                    onChange={(e) => setArisanSearch(e.target.value)}
                    placeholder="Cari nama atau periode..."
                    className="no-print px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-3 px-3 font-semibold">Putaran / Periode</th>
                        <th className="py-3 px-3 font-semibold">Pemenang Arisan</th>
                        <th className="py-3 px-3 font-semibold">Ketempatan Kumpulan</th>
                        <th className="py-3 px-3 font-semibold text-right">
                          Nominal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(arisanData?.history || []).map((h) => (
                        <tr key={h.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-bold">
                              Putaran {h.putaran}
                            </span>
                            <div className="text-xs font-semibold text-[#0F2937] mt-1">
                              {h.periodebulan}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-bold text-[#0F2937]">
                            {h.namapemenang}
                          </td>
                          <td className="py-3 px-3 font-semibold text-[#0E909C]">
                            {h.namaketempatan}
                            {h.catatan && (
                              <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                                {h.catatan}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-slate-700">
                            {formatRupiah(h.nominalarisan)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Daftar Peserta Aktif */}
              <div className="lg:col-span-4 soft-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F2937]">
                  <Users className="w-4 h-4 text-[#0E909C]" />
                  <span>Peserta Arisan Aktif</span>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {(arisanData?.peserta || []).map((p) => {
                    const sudahMenang = !arisanData?.eligiblePemenang.some(
                      (e) => e.id === p.id
                    );
                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0F2937]">
                            {p.namalengkap}
                          </div>
                          <div className="text-slate-500">{p.alamatblok}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sudahMenang
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {sudahMenang ? "Sudah Dapat" : "Menunggu"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default function KeuanganPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Memuat halaman keuangan...</div>}>
      <KeuanganContent />
    </Suspense>
  );
}
