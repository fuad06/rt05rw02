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
import { PageHeader } from "@/components/PageHeader";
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

  const [kasData, setKasData] = useState<KasResponse | null>(null);
  const [kasSearch, setKasSearch] = useState("");
  const [kasJenis, setKasJenis] = useState("Semua");
  const [kasPage, setKasPage] = useState(1);

  const nowParts = getJakartaNowParts();
  const [iuranBulan, setIuranBulan] = useState(nowParts.monthNum);
  const [iuranTahun, setIuranTahun] = useState(nowParts.yearNum);
  const [iuranStatus, setIuranStatus] = useState("Semua");
  const [iuranData, setIuranData] = useState<IuranResponse | null>(null);

  const [arisanData, setArisanData] = useState<ArisanResponse | null>(null);
  const [arisanSearch, setArisanSearch] = useState("");

  useEffect(() => {
    if (
      initialTab === "iuran" ||
      initialTab === "arisan" ||
      initialTab === "kas"
    ) {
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
    const res = await fetchWithCache<IuranResponse>(
      `/api/iuran?${q.toString()}`
    );
    setIuranData(res);
  }, [iuranBulan, iuranTahun, iuranStatus]);

  const loadArisan = useCallback(async () => {
    const q = new URLSearchParams({ search: arisanSearch });
    const res = await fetchWithCache<ArisanResponse>(
      `/api/arisan?${q.toString()}`
    );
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

      <PageHeader
        breadcrumbLabel="Keuangan & Arisan"
        eyebrow="Bank Data, Iuran & Arisan RT"
        title="Transparansi"
        accentTitle="Keuangan & Kas"
        description="Informasi terbuka Anggaran Pendapatan dan Belanja RT (APB-RT), status iuran warga bulanan, dan hasil kocok arisan RT 05 RW 02."
        action={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0E909C] text-sm font-semibold text-[#0F2937] shadow-2xs transition"
          >
            <Printer className="w-4 h-4 text-[#0E909C]" aria-hidden="true" />
            <span>Cetak / Save PDF</span>
          </button>
        }
        tabs={[
          {
            id: "kas",
            label: "Bank Data & APB-RT",
            icon: <Landmark className="w-4 h-4" aria-hidden="true" />,
          },
          {
            id: "iuran",
            label: "Iuran Kas Warga",
            icon: <Wallet className="w-4 h-4" aria-hidden="true" />,
          },
          {
            id: "arisan",
            label: "Arisan & Ketempatan RT",
            icon: <Shuffle className="w-4 h-4" aria-hidden="true" />,
          },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as "kas" | "iuran" | "arisan")}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: BANK DATA & APB-RT */}
        {tab === "kas" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ArrowUpCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Total Pemasukan
                  </span>
                  <div className="text-xl font-extrabold text-emerald-700 tabular-nums">
                    {formatRupiah(s?.totalPemasukan ?? 0)}
                  </div>
                </div>
              </div>

              <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <ArrowDownCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Total Pengeluaran
                  </span>
                  <div className="text-xl font-extrabold text-rose-700 tabular-nums">
                    {formatRupiah(s?.totalPengeluaran ?? 0)}
                  </div>
                </div>
              </div>

              <div className="soft-card rounded-2xl p-5 flex items-center gap-4 bg-gradient-to-br from-[#F0FBFD] to-white">
                <div className="w-12 h-12 rounded-2xl bg-[#0E909C] text-white flex items-center justify-center shrink-0">
                  <Landmark className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Saldo Kas RT Saat Ini
                  </span>
                  <div className="text-xl font-extrabold text-[#0F2937] tabular-nums">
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
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                            k.jenis === "Pemasukan"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {k.jenis}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-600 tabular-nums">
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
                  <div className="relative flex-1 sm:w-56">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Cari uraian atau kode kas"
                      value={kasSearch}
                      onChange={(e) => {
                        setKasSearch(e.target.value);
                        setKasPage(1);
                      }}
                      placeholder="Cari uraian / kode..."
                      className="input-field pl-9"
                    />
                  </div>
                  <select
                    aria-label="Filter jenis transaksi"
                    value={kasJenis}
                    onChange={(e) => {
                      setKasJenis(e.target.value);
                      setKasPage(1);
                    }}
                    className="input-field sm:w-40"
                  >
                    <option value="Semua">Semua Jenis</option>
                    <option value="Pemasukan">Pemasukan</option>
                    <option value="Pengeluaran">Pengeluaran</option>
                  </select>
                </div>
              </div>

              <div className="table-frame">
                <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-3 px-3.5 font-semibold whitespace-nowrap">
                        Kode & Tanggal
                      </th>
                      <th className="py-3 px-3.5 font-semibold">Jenis & Pos</th>
                      <th className="py-3 px-3.5 font-semibold">
                        Uraian Kegiatan
                      </th>
                      <th className="py-3 px-3.5 font-semibold text-right whitespace-nowrap">
                        Nominal
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(kasData?.items || []).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="font-mono text-xs font-bold text-[#0F2937]">
                            {item.kodekas}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatTanggalIndo(item.tanggal)}
                          </div>
                        </td>
                        <td className="py-3 px-3.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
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
                        <td className="py-3 px-3.5 text-slate-700">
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
                          className={`py-3 px-3.5 text-right font-extrabold whitespace-nowrap tabular-nums ${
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
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 font-semibold"
                    >
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={kasPage >= totalKasPages}
                      onClick={() => setKasPage((p) => p + 1)}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 font-semibold"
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
                <div className="mt-1 text-2xl font-extrabold text-emerald-600 tabular-nums">
                  {iuranData?.summary.totalLunas ?? 0} Warga
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Belum Lunas
                </span>
                <div className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
                  {iuranData?.summary.totalBelumLunas ?? 0} Warga
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Total Iuran Masuk Periode Ini
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0E909C] tabular-nums">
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
                    aria-label="Pilih bulan iuran"
                    value={iuranBulan}
                    onChange={(e) => setIuranBulan(Number(e.target.value))}
                    className="input-field w-auto"
                  >
                    {NAMA_BULAN.map((nama, idx) => (
                      <option key={nama} value={idx + 1}>
                        {nama}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Pilih tahun iuran"
                    value={iuranTahun}
                    onChange={(e) => setIuranTahun(Number(e.target.value))}
                    className="input-field w-auto"
                  >
                    {[2025, 2026, 2027].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter status bayar"
                    value={iuranStatus}
                    onChange={(e) => setIuranStatus(e.target.value)}
                    className="input-field w-auto"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Lunas">Lunas</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                  </select>
                </div>
              </div>

              <div className="table-frame">
                <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-3 px-3.5 font-semibold whitespace-nowrap">Kode Iuran</th>
                      <th className="py-3 px-3.5 font-semibold">Nama Warga</th>
                      <th className="py-3 px-3.5 font-semibold whitespace-nowrap">
                        No. KK (Terlindungi)
                      </th>
                      <th className="py-3 px-3.5 font-semibold whitespace-nowrap">Nominal</th>
                      <th className="py-3 px-3.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(iuranData?.items || []).map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                          {row.kodeiuran}
                        </td>
                        <td className="py-3 px-3.5 font-semibold text-[#0F2937]">
                          {row.namawarga}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-xs text-slate-500 whitespace-nowrap">
                          {row.nokk}
                        </td>
                        <td className="py-3 px-3.5 font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                          {formatRupiah(row.nominal)}
                        </td>
                        <td className="py-3 px-3.5">
                          {row.statusbayar === "Lunas" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Lunas
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold whitespace-nowrap">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Belum Lunas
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
                <div className="mt-1 text-2xl font-extrabold text-violet-700 tabular-nums">
                  Putaran Ke-{arisanData?.activePutaran ?? 1}
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Sisa Peserta Belum Menang
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0E909C] tabular-nums">
                  {arisanData?.eligiblePemenang.length ?? 0} dari{" "}
                  {arisanData?.peserta.length ?? 0} Peserta
                </div>
              </div>
              <div className="soft-card rounded-2xl p-5">
                <span className="text-xs font-semibold text-slate-500">
                  Sisa Belum Ketempatan
                </span>
                <div className="mt-1 text-2xl font-extrabold text-[#0F2937] tabular-nums">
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
                  <div className="relative sm:w-56">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-3"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Cari riwayat arisan"
                      value={arisanSearch}
                      onChange={(e) => setArisanSearch(e.target.value)}
                      placeholder="Cari nama atau periode..."
                      className="no-print input-field pl-9"
                    />
                  </div>
                </div>

                <div className="table-frame">
                  <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <th className="py-3 px-3.5 font-semibold whitespace-nowrap">
                          Putaran / Periode
                        </th>
                        <th className="py-3 px-3.5 font-semibold">
                          Pemenang Arisan
                        </th>
                        <th className="py-3 px-3.5 font-semibold">
                          Ketempatan Kumpulan
                        </th>
                        <th className="py-3 px-3.5 font-semibold text-right whitespace-nowrap">
                          Nominal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(arisanData?.history || []).map((h) => (
                        <tr key={h.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-bold">
                              Putaran {h.putaran}
                            </span>
                            <div className="text-xs font-semibold text-[#0F2937] mt-1">
                              {h.periodebulan}
                            </div>
                          </td>
                          <td className="py-3 px-3.5 font-bold text-[#0F2937]">
                            {h.namapemenang}
                          </td>
                          <td className="py-3 px-3.5 font-semibold text-[#0E909C]">
                            {h.namaketempatan}
                            {h.catatan && (
                              <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                                {h.catatan}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3.5 text-right font-bold text-slate-700 tabular-nums whitespace-nowrap">
                            {formatRupiah(h.nominalarisan)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 soft-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F2937]">
                  <Users className="w-4 h-4 text-[#0E909C]" aria-hidden="true" />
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
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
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
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm text-slate-500">
          Memuat halaman keuangan...
        </div>
      }
    >
      <KeuanganContent />
    </Suspense>
  );
}
