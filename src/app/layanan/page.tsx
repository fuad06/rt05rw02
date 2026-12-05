"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  FileCheck2,
  FileText,
  MessageSquareHeart,
  Printer,
  Scale,
  Search,
  Send,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useToast } from "@/components/ToastProvider";
import { fetchWithCache, invalidateCache } from "@/lib/client-cache";
import {
  formatTanggalIndo,
  getJakartaNowParts,
  getNamaBulan,
  NAMA_BULAN,
} from "@/lib/format";

interface SuratItem {
  id: number;
  kodetiket: string;
  nomorsurat: string;
  jenissurat: string;
  namapemohon: string;
  nik: string;
  nokk: string;
  tempatlahir: string;
  tanggallahir: string;
  jeniskelamin: string;
  pekerjaan: string;
  alamat: string;
  keperluan: string;
  nohp: string;
  status: string;
  catatanadmin: string;
  tanggalpengajuan: string;
  tanggaldisetujui: string;
}

interface RegulasiItem {
  id: number;
  koderegulasi: string;
  jenis: string;
  nomordokumen: string;
  judul: string;
  tahun: string;
  ringkasan: string;
  fileurl: string;
}

interface AspirasiItem {
  id: number;
  kodeaspirasi: string;
  namapengirim: string;
  kategori: string;
  judul: string;
  isi: string;
  status: string;
  tanggapanadmin: string;
  bulan: number;
  tahun: number;
  tanggal: string;
}

interface AspirasiResponse {
  items: AspirasiItem[];
  total: number;
  rekap: {
    total: number;
    saran: number;
    pengaduan: number;
    ide: number;
    baru: number;
    ditinjau: number;
    selesai: number;
  };
}

function LayananContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const { showToast } = useToast();

  const [tab, setTab] = useState<"surat" | "regulasi" | "aspirasi">(
    initialTab === "regulasi"
      ? "regulasi"
      : initialTab === "aspirasi"
      ? "aspirasi"
      : "surat"
  );

  // Surat Form State
  const [suratForm, setSuratForm] = useState({
    jenissurat: "Surat Pengantar Domisili",
    namapemohon: "",
    nik: "",
    nokk: "",
    tempatlahir: "",
    tanggallahir: "",
    jeniskelamin: "Laki-laki",
    pekerjaan: "",
    alamat: "",
    keperluan: "",
    nohp: "",
  });
  const [submittingSurat, setSubmittingSurat] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<string>("");
  const [cekKode, setCekKode] = useState("");
  const [trackedSurat, setTrackedSurat] = useState<SuratItem | null>(null);
  const [searchingTicket, setSearchingTicket] = useState(false);
  const [printMode, setPrintMode] = useState<"none" | "surat" | "aspirasi">("none");

  // Regulasi State
  const [regulasiList, setRegulasiList] = useState<RegulasiItem[]>([]);
  const [regSearch, setRegSearch] = useState("");
  const [regJenis, setRegJenis] = useState("Semua");

  // Aspirasi State
  const nowParts = getJakartaNowParts();
  const [aspBulan, setAspBulan] = useState(nowParts.monthNum);
  const [aspTahun, setAspTahun] = useState(nowParts.yearNum);
  const [aspKategori, setAspKategori] = useState("Semua");
  const [aspData, setAspData] = useState<AspirasiResponse | null>(null);
  const [aspForm, setAspForm] = useState({
    namapengirim: "",
    kategori: "Saran",
    judul: "",
    isi: "",
  });
  const [submittingAsp, setSubmittingAsp] = useState(false);

  useEffect(() => {
    if (
      initialTab === "surat" ||
      initialTab === "regulasi" ||
      initialTab === "aspirasi"
    ) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadRegulasi = useCallback(async () => {
    const q = new URLSearchParams({ search: regSearch, jenis: regJenis });
    const res = await fetchWithCache<{ items: RegulasiItem[] }>(
      `/api/regulasi?${q.toString()}`
    );
    setRegulasiList(res.items || []);
  }, [regSearch, regJenis]);

  const loadAspirasi = useCallback(async (force = false) => {
    const q = new URLSearchParams({
      bulan: String(aspBulan),
      tahun: String(aspTahun),
      kategori: aspKategori,
    });
    const res = await fetchWithCache<AspirasiResponse>(
      `/api/aspirasi?${q.toString()}`,
      force
    );
    setAspData(res);
  }, [aspBulan, aspTahun, aspKategori]);

  useEffect(() => {
    loadRegulasi();
  }, [loadRegulasi]);

  useEffect(() => {
    loadAspirasi();
  }, [loadAspirasi]);

  const handleSubmitSurat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingSurat(true);
    try {
      const res = await fetch("/api/surat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(suratForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal mengirim pengajuan.");
      setCreatedTicket(data.item.kodetiket);
      setCekKode(data.item.kodetiket);
      setTrackedSurat(data.item);
      invalidateCache("/api/surat");
      showToast(
        `Pengajuan surat berhasil dikirim! Kode Tiket: ${data.item.kodetiket}`,
        "success"
      );
      setSuratForm({
        jenissurat: "Surat Pengantar Domisili",
        namapemohon: "",
        nik: "",
        nokk: "",
        tempatlahir: "",
        tanggallahir: "",
        jeniskelamin: "Laki-laki",
        pekerjaan: "",
        alamat: "",
        keperluan: "",
        nohp: "",
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Terjadi kesalahan.",
        "error"
      );
    } finally {
      setSubmittingSurat(false);
    }
  };

  const handleCekTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cekKode.trim()) return;
    setSearchingTicket(true);
    try {
      const res = await fetch(
        `/api/surat?kode=${encodeURIComponent(cekKode.trim().toUpperCase())}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!data?.item) {
        setTrackedSurat(null);
        showToast("Kode tiket tidak ditemukan. Periksa kembali.", "error");
      } else {
        setTrackedSurat(data.item);
      }
    } catch {
      showToast("Gagal memeriksa status surat.", "error");
    } finally {
      setSearchingTicket(false);
    }
  };

  const handleSubmitAspirasi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAsp(true);
    try {
      const res = await fetch("/api/aspirasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aspForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal mengirim aspirasi.");
      showToast(
        `Aspirasi Anda terkirim (${data.item.kodeaspirasi}). Terima kasih!`,
        "success"
      );
      setAspForm({ namapengirim: "", kategori: "Saran", judul: "", isi: "" });
      invalidateCache("/api/aspirasi");
      await loadAspirasi(true);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengirim aspirasi.",
        "error"
      );
    } finally {
      setSubmittingAsp(false);
    }
  };

  const triggerPrintSurat = () => {
    setPrintMode("surat");
    setTimeout(() => window.print(), 120);
  };

  const triggerPrintAspirasi = () => {
    setPrintMode("aspirasi");
    setTimeout(() => window.print(), 120);
  };

  return (
    <PortalShell>
      {/* Print Area: Surat Pengantar Resmi */}
      {printMode === "surat" && trackedSurat && (
        <div className="hidden print-only print-sheet p-4 text-black">
          <div className="border-b-4 border-double border-black pb-3 text-center">
            <p className="text-sm font-bold uppercase">
              PEMERINTAH KABUPATEN BANYUMAS • KECAMATAN AJIBARANG
            </p>
            <p className="text-base font-extrabold uppercase">
              DESA AJIBARANG KULON — RUKUN TETANGGA 05 / RW 02
            </p>
            <p className="text-xs">
              Sekretariat: Balai Pertemuan RT 05 RW 02, Desa Ajibarang Kulon 53163
            </p>
          </div>
          <div className="text-center my-6">
            <h2 className="text-base font-bold underline uppercase">
              {trackedSurat.jenissurat}
            </h2>
            <p className="text-sm mt-1">
              Nomor: {trackedSurat.nomorsurat || trackedSurat.kodetiket}
            </p>
          </div>
          <p className="text-sm leading-relaxed mb-4">
            Yang bertanda tangan di bawah ini Ketua RT 05 RW 02 Desa Ajibarang
            Kulon, Kecamatan Ajibarang, Kabupaten Banyumas, menerangkan bahwa:
          </p>
          <table className="w-full text-sm mb-5">
            <tbody>
              <tr>
                <td className="py-1 w-44">Nama Lengkap</td>
                <td className="py-1">: <strong>{trackedSurat.namapemohon}</strong></td>
              </tr>
              <tr>
                <td className="py-1">NIK / No. KK</td>
                <td className="py-1">: {trackedSurat.nik} / {trackedSurat.nokk}</td>
              </tr>
              <tr>
                <td className="py-1">Tempat, Tgl Lahir</td>
                <td className="py-1">
                  : {trackedSurat.tempatlahir}, {formatTanggalIndo(trackedSurat.tanggallahir)}
                </td>
              </tr>
              <tr>
                <td className="py-1">Jenis Kelamin</td>
                <td className="py-1">: {trackedSurat.jeniskelamin}</td>
              </tr>
              <tr>
                <td className="py-1">Pekerjaan</td>
                <td className="py-1">: {trackedSurat.pekerjaan}</td>
              </tr>
              <tr>
                <td className="py-1">Alamat</td>
                <td className="py-1">: {trackedSurat.alamat}</td>
              </tr>
              <tr>
                <td className="py-1">Keperluan</td>
                <td className="py-1">: {trackedSurat.keperluan}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm leading-relaxed mb-10">
            Demikian surat pengantar ini dibuat dengan sebenarnya untuk dapat
            dipergunakan sebagaimana mestinya.
          </p>
          <div className="flex justify-end">
            <div className="text-center text-sm w-64">
              <p>
                Ajibarang Kulon,{" "}
                {formatTanggalIndo(
                  trackedSurat.tanggaldisetujui || trackedSurat.tanggalpengajuan
                )}
              </p>
              <p className="font-bold mt-1">Ketua RT 05 RW 02</p>
              <div className="h-16" />
              <p className="font-bold underline">H. Ahmad Suhardi</p>
            </div>
          </div>
        </div>
      )}

      {/* Print Area: Rekap Bulanan Pojok Warga / Aspirasi */}
      {printMode === "aspirasi" && (
        <div className="hidden print-only print-sheet p-4 text-black">
          <div className="border-b-2 border-black pb-3 text-center mb-5">
            <h2 className="text-base font-extrabold uppercase">
              REKAPITULASI BULANAN POJOK WARGA & ASPIRASI
            </h2>
            <p className="text-sm font-bold">
              RT 05 RW 02 — DESA AJIBARANG KULON, KEC. AJIBARANG
            </p>
            <p className="text-xs mt-1">
              Periode: {getNamaBulan(aspBulan)} {aspTahun}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3 text-xs border p-3 mb-5">
            <div>Total Aspirasi: <strong>{aspData?.rekap.total ?? 0}</strong></div>
            <div>Saran: <strong>{aspData?.rekap.saran ?? 0}</strong></div>
            <div>Pengaduan: <strong>{aspData?.rekap.pengaduan ?? 0}</strong></div>
            <div>Ide Pembangunan: <strong>{aspData?.rekap.ide ?? 0}</strong></div>
          </div>
          <table className="w-full text-xs border-collapse border border-black">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-black p-2 text-left">Kode / Tgl</th>
                <th className="border border-black p-2 text-left">Pengirim</th>
                <th className="border border-black p-2 text-left">Kategori</th>
                <th className="border border-black p-2 text-left">Judul & Isi</th>
                <th className="border border-black p-2 text-left">Status & Tanggapan</th>
              </tr>
            </thead>
            <tbody>
              {(aspData?.items || []).map((a) => (
                <tr key={a.id}>
                  <td className="border border-black p-2">
                    <div>{a.kodeaspirasi}</div>
                    <div>{formatTanggalIndo(a.tanggal)}</div>
                  </td>
                  <td className="border border-black p-2">{a.namapengirim}</td>
                  <td className="border border-black p-2">{a.kategori}</td>
                  <td className="border border-black p-2">
                    <strong>{a.judul}</strong>
                    <div>{a.isi}</div>
                  </td>
                  <td className="border border-black p-2">
                    <strong>[{a.status}]</strong>
                    <div>{a.tanggapanadmin || "-"}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="no-print bg-gradient-to-b from-[#EFF9FB] to-white py-10 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E909C]">
            Layanan Administrasi Warga
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F2937]">
            Surat Online, Regulasi &{" "}
            <span className="text-[#0E909C]">Pojok Aspirasi</span>
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
            Ajukan surat pengantar mandiri, akses arsip peraturan/SK RT, atau
            kirim saran dan ide pembangunan beserta rekap bulanan siap cetak PDF.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("surat")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "surat"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Layanan Surat Online</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("regulasi")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "regulasi"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>Dokumen Regulasi & SK</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("aspirasi")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "aspirasi"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <MessageSquareHeart className="w-4 h-4" />
              <span>Pojok Warga & Rekap PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="no-print max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: SURAT ONLINE */}
        {tab === "surat" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 soft-card rounded-2xl p-6 space-y-5">
              <h2 className="text-xl font-bold text-[#0F2937]">
                Formulir Pengajuan Surat Pengantar
              </h2>
              {createdTicket && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm space-y-1">
                  <div className="font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Pengajuan Surat Berhasil Diterima!
                  </div>
                  <p>
                    Simpan Kode Tiket Anda:{" "}
                    <strong className="font-mono text-base underline">
                      {createdTicket}
                    </strong>{" "}
                    untuk memantau persetujuan dan cetak PDF.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmitSurat} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jenis Surat Pengantar *
                  </label>
                  <select
                    value={suratForm.jenissurat}
                    onChange={(e) =>
                      setSuratForm({ ...suratForm, jenissurat: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Surat Pengantar Domisili</option>
                    <option>Surat Pengantar KTP / KK</option>
                    <option>Surat Pengantar SKCK</option>
                    <option>Surat Keterangan Usaha</option>
                    <option>Surat Keterangan Tidak Mampu</option>
                    <option>Surat Pengantar Nikah / Kependudukan</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Nama Lengkap Pemohon *
                    </label>
                    <input
                      required
                      value={suratForm.namapemohon}
                      onChange={(e) =>
                        setSuratForm({
                          ...suratForm,
                          namapemohon: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      NIK (16 Digit) *
                    </label>
                    <input
                      required
                      value={suratForm.nik}
                      onChange={(e) =>
                        setSuratForm({ ...suratForm, nik: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Nomor KK
                    </label>
                    <input
                      value={suratForm.nokk}
                      onChange={(e) =>
                        setSuratForm({ ...suratForm, nokk: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      No. HP / WhatsApp *
                    </label>
                    <input
                      required
                      value={suratForm.nohp}
                      onChange={(e) =>
                        setSuratForm({ ...suratForm, nohp: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Tempat Lahir
                    </label>
                    <input
                      value={suratForm.tempatlahir}
                      onChange={(e) =>
                        setSuratForm({
                          ...suratForm,
                          tempatlahir: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={suratForm.tanggallahir}
                      onChange={(e) =>
                        setSuratForm({
                          ...suratForm,
                          tanggallahir: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Jenis Kelamin
                    </label>
                    <select
                      value={suratForm.jeniskelamin}
                      onChange={(e) =>
                        setSuratForm({
                          ...suratForm,
                          jeniskelamin: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Pekerjaan
                    </label>
                    <input
                      value={suratForm.pekerjaan}
                      onChange={(e) =>
                        setSuratForm({
                          ...suratForm,
                          pekerjaan: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Alamat Lengkap di RT 05 RW 02 *
                  </label>
                  <input
                    required
                    value={suratForm.alamat}
                    onChange={(e) =>
                      setSuratForm({ ...suratForm, alamat: e.target.value })
                    }
                    placeholder="Contoh: Blok B No. 08, RT 05 RW 02 Ajibarang Kulon"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Keperluan Pengajuan Surat *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={suratForm.keperluan}
                    onChange={(e) =>
                      setSuratForm({ ...suratForm, keperluan: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingSurat}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-semibold text-sm disabled:opacity-60 transition"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submittingSurat ? "Mengirim Pengajuan..." : "Kirim Pengajuan Surat"}
                  </span>
                </button>
              </form>
            </div>

            {/* Right: Cek Status Tiket & Cetak PDF */}
            <div className="lg:col-span-5 space-y-5">
              <div className="soft-card rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#0F2937]">
                  Cek Status & Cetak PDF Surat
                </h2>
                <p className="text-xs text-slate-500">
                  Masukkan Kode Tiket Anda (contoh:{" "}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded">
                    SRT-202612-001
                  </code>
                  ) untuk mengecek persetujuan Ketua RT.
                </p>

                <form onSubmit={handleCekTicket} className="flex gap-2">
                  <input
                    value={cekKode}
                    onChange={(e) => setCekKode(e.target.value)}
                    placeholder="Kode Tiket SRT-..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase"
                  />
                  <button
                    type="submit"
                    disabled={searchingTicket}
                    className="px-4 py-2.5 rounded-xl bg-[#0F2937] text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {searchingTicket ? "..." : "Cek"}
                  </button>
                </form>

                {trackedSurat && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#0F2937]">
                        {trackedSurat.kodetiket}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          trackedSurat.status === "Disetujui"
                            ? "bg-emerald-100 text-emerald-700"
                            : trackedSurat.status === "Ditolak"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {trackedSurat.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div>
                        <strong>Jenis:</strong> {trackedSurat.jenissurat}
                      </div>
                      <div>
                        <strong>Pemohon:</strong> {trackedSurat.namapemohon}
                      </div>
                      {trackedSurat.nomorsurat && (
                        <div>
                          <strong>No. Surat Resmi:</strong>{" "}
                          <span className="font-mono font-bold text-[#0E909C]">
                            {trackedSurat.nomorsurat}
                          </span>
                        </div>
                      )}
                      {trackedSurat.catatanadmin && (
                        <div>
                          <strong>Catatan RT:</strong>{" "}
                          {trackedSurat.catatanadmin}
                        </div>
                      )}
                    </div>

                    {trackedSurat.status === "Disetujui" ? (
                      <button
                        type="button"
                        onClick={triggerPrintSurat}
                        className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E909C] hover:bg-[#0B7480] text-white text-xs font-bold transition"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Cetak / Save PDF Surat Pengantar Resmi</span>
                      </button>
                    ) : (
                      <p className="text-xs text-amber-700 pt-1">
                        Tombol Cetak PDF otomatis aktif setelah surat disetujui
                        oleh Admin/Ketua RT.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DOKUMEN REGULASI */}
        {tab === "regulasi" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="search"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Cari Peraturan RT atau SK RT..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <select
                value={regJenis}
                onChange={(e) => setRegJenis(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Semua">Semua Jenis Dokumen</option>
                <option value="Peraturan RT">Peraturan RT</option>
                <option value="Surat Keputusan (SK)">Surat Keputusan (SK)</option>
                <option value="Dokumen Kegiatan">Dokumen Kegiatan</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {regulasiList.map((r) => (
                <div key={r.id} className="soft-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E8F7F9] text-[#0E909C] text-xs font-bold">
                      {r.jenis}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      Tahun {r.tahun}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    No: {r.nomordokumen}
                  </div>
                  <h3 className="text-base font-bold text-[#0F2937]">
                    {r.judul}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {r.ringkasan}
                  </p>
                  {r.fileurl && (
                    <a
                      href={r.fileurl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E909C] hover:underline pt-1"
                    >
                      <FileText className="w-4 h-4" /> Buka / Unduh Dokumen
                    </a>
                  )}
                </div>
              ))}
              {regulasiList.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  Belum ada dokumen regulasi sesuai filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: POJOK WARGA / ASPIRASI + REKAP PDF */}
        {tab === "aspirasi" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 soft-card rounded-2xl p-6 space-y-4 h-fit">
              <h2 className="text-xl font-bold text-[#0F2937]">
                Kirim Aspirasi, Saran & Ide
              </h2>
              <form onSubmit={handleSubmitAspirasi} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Nama Pengirim (Boleh Inisial / Blok)
                  </label>
                  <input
                    value={aspForm.namapengirim}
                    onChange={(e) =>
                      setAspForm({ ...aspForm, namapengirim: e.target.value })
                    }
                    placeholder="Contoh: Warga Blok C"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <select
                    value={aspForm.kategori}
                    onChange={(e) =>
                      setAspForm({ ...aspForm, kategori: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Saran">Saran</option>
                    <option value="Pengaduan">Pengaduan Lingkungan</option>
                    <option value="Ide Pembangunan">Ide Pembangunan RT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Judul Singkat *
                  </label>
                  <input
                    required
                    value={aspForm.judul}
                    onChange={(e) =>
                      setAspForm({ ...aspForm, judul: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Uraian Lengkap *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={aspForm.isi}
                    onChange={(e) =>
                      setAspForm({ ...aspForm, isi: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAsp}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold disabled:opacity-60 transition"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submittingAsp ? "Mengirim..." : "Kirim ke Pengurus RT"}
                  </span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {/* Filter Rekap Bulanan & Tombol Save PDF */}
              <div className="soft-card rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F2937]">
                      Rekap Bulanan Aspirasi Warga
                    </h2>
                    <p className="text-xs text-slate-500">
                      Filter per bulan dan cetak atau simpan sebagai PDF resmi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={triggerPrintAspirasi}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F2937] hover:bg-slate-800 text-white text-xs font-bold transition"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Rekap Bulanan: Save PDF / Print</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={aspBulan}
                    onChange={(e) => setAspBulan(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value={0}>Semua Bulan</option>
                    {NAMA_BULAN.map((nama, idx) => (
                      <option key={nama} value={idx + 1}>
                        {nama}
                      </option>
                    ))}
                  </select>
                  <select
                    value={aspTahun}
                    onChange={(e) => setAspTahun(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {[2025, 2026, 2027].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <select
                    value={aspKategori}
                    onChange={(e) => setAspKategori(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Semua">Semua Kategori</option>
                    <option value="Saran">Saran</option>
                    <option value="Pengaduan">Pengaduan</option>
                    <option value="Ide Pembangunan">Ide Pembangunan</option>
                  </select>
                </div>

                {/* Mini Rekap Summary Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <div className="text-lg font-extrabold text-[#0F2937]">
                      {aspData?.rekap.total ?? 0}
                    </div>
                    <div className="text-[11px] text-slate-500">Total Masuk</div>
                  </div>
                  <div className="p-3 rounded-xl bg-cyan-50 text-center">
                    <div className="text-lg font-extrabold text-[#0E909C]">
                      {aspData?.rekap.saran ?? 0}
                    </div>
                    <div className="text-[11px] text-slate-600">Saran</div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-50 text-center">
                    <div className="text-lg font-extrabold text-rose-600">
                      {aspData?.rekap.pengaduan ?? 0}
                    </div>
                    <div className="text-[11px] text-slate-600">Pengaduan</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 text-center">
                    <div className="text-lg font-extrabold text-emerald-600">
                      {aspData?.rekap.ide ?? 0}
                    </div>
                    <div className="text-[11px] text-slate-600">Ide</div>
                  </div>
                </div>
              </div>

              {/* List Aspirasi */}
              <div className="space-y-4">
                {(aspData?.items || []).map((a) => (
                  <div key={a.id} className="soft-card rounded-2xl p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-400">
                          {a.kodeaspirasi}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F7F9] text-[#0E909C] text-[11px] font-bold">
                          {a.kategori}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          a.status === "Selesai"
                            ? "bg-emerald-50 text-emerald-700"
                            : a.status === "Ditinjau"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-[#0F2937] text-base">
                      {a.judul}
                    </h3>
                    <p className="text-sm text-slate-600">{a.isi}</p>
                    <div className="text-xs text-slate-400">
                      Oleh: {a.namapengirim} • {formatTanggalIndo(a.tanggal)}
                    </div>
                    {a.tanggapanadmin && (
                      <div className="mt-2 p-3 rounded-xl bg-[#F2FBFC] border border-cyan-100 text-xs text-[#0F2937]">
                        <strong className="text-[#0E909C]">
                          Tanggapan Pengurus RT:
                        </strong>{" "}
                        {a.tanggapanadmin}
                      </div>
                    )}
                  </div>
                ))}
                {(aspData?.items || []).length === 0 && (
                  <div className="soft-card rounded-2xl p-10 text-center text-slate-400 text-sm">
                    Belum ada aspirasi tercatat pada bulan/filter yang dipilih.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default function LayananPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Memuat layanan warga...</div>}>
      <LayananContent />
    </Suspense>
  );
}
