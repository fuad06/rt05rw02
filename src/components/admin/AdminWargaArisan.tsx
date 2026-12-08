"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Edit3,
  Upload,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { invalidateCache } from "@/lib/client-cache";
import {
  ParsedCsvWargaRow,
  parseWargaCsv,
  WARGA_CSV_TEMPLATE,
} from "@/lib/csv-warga";
import { formatRupiah, getJakartaNowParts } from "@/lib/format";

interface WargaItem {
  id: number;
  kodewarga: string;
  nik: string;
  nokk: string;
  namalengkap: string;
  jeniskelamin: string;
  nohp: string;
  alamatblok: string;
  statushunian: string;
  pesertaarisan: boolean;
  statusaktif: boolean;
}

interface ArisanItem {
  id: number;
  kodearisan: string;
  putaran: number;
  periodebulan: string;
  tanggalundi: string;
  namapemenang: string;
  namaketempatan: string;
  nominalarisan: number;
  catatan: string;
}

export function AdminWargaTab() {
  const { showToast, confirmAction } = useToast();
  const [items, setItems] = useState<WargaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    namalengkap: "",
    nik: "",
    nokk: "",
    jeniskelamin: "Laki-laki",
    nohp: "",
    alamatblok: "",
    statushunian: "Tetap",
    pesertaarisan: true,
    statusaktif: true,
  });
  const [saving, setSaving] = useState(false);

  // Import CSV state
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const [csvFileName, setCsvFileName] = useState("");
  const [csvRows, setCsvRows] = useState<ParsedCsvWargaRow[]>([]);
  const [importingCsv, setImportingCsv] = useState(false);
  const [importNotes, setImportNotes] = useState<string[]>([]);

  const loadWarga = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({
        search,
        page: String(page),
        limit: "12",
      });
      const res = await fetch(`/api/warga?${q.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadWarga();
  }, [loadWarga]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      namalengkap: "",
      nik: "",
      nokk: "",
      jeniskelamin: "Laki-laki",
      nohp: "",
      alamatblok: "",
      statushunian: "Tetap",
      pesertaarisan: true,
      statusaktif: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/warga/${editingId}` : "/api/warga";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal menyimpan data warga.");
      showToast(
        editingId ? "Data warga diperbarui." : "Warga baru ditambahkan.",
        "success"
      );
      invalidateCache("/api/statistik");
      invalidateCache("/api/home");
      invalidateCache("/api/arisan");
      resetForm();
      await loadWarga();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (w: WargaItem) => {
    const ok = await confirmAction({
      title: "Hapus Data Warga?",
      message: `Data warga "${w.namalengkap}" (${w.kodewarga}) akan dihapus permanen.`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/warga/${w.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus warga.");
      showToast("Data warga dihapus.", "success");
      invalidateCache("/api/statistik");
      invalidateCache("/api/home");
      await loadWarga();
    } catch {
      showToast("Gagal menghapus warga.", "error");
    }
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob(["\uFEFF" + WARGA_CSV_TEMPLATE], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-warga-rt05rw02.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportNotes([]);
    try {
      const text = await file.text();
      const parsed = parseWargaCsv(text);
      if (parsed.length === 0) {
        showToast("File CSV kosong atau tidak terbaca.", "error");
        return;
      }
      setCsvFileName(file.name);
      setCsvRows(parsed);
    } catch {
      showToast("Gagal membaca file CSV.", "error");
    }
  };

  const handleResetCsv = () => {
    setCsvFileName("");
    setCsvRows([]);
    if (csvInputRef.current) csvInputRef.current.value = "";
  };

  const handleImportCsv = async () => {
    if (csvRows.length === 0) return;
    setImportingCsv(true);
    setImportNotes([]);
    try {
      const res = await fetch("/api/warga/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: csvRows }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (Array.isArray(data?.skippedReasons) && data.skippedReasons.length > 0) {
          setImportNotes(data.skippedReasons);
        }
        throw new Error(data?.error || "Gagal mengimpor file CSV.");
      }

      const msg =
        data.skippedCount > 0
          ? `${data.importedCount} warga berhasil diimpor, ${data.skippedCount} baris dilewati.`
          : `${data.importedCount} data warga berhasil diimpor dari CSV!`;
      showToast(msg, "success");
      if (Array.isArray(data?.skippedReasons) && data.skippedReasons.length > 0) {
        setImportNotes(data.skippedReasons);
      }
      handleResetCsv();
      invalidateCache("/api/statistik");
      invalidateCache("/api/home");
      invalidateCache("/api/arisan");
      await loadWarga();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal import CSV.", "error");
    } finally {
      setImportingCsv(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 12));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-5 soft-card rounded-2xl p-5 h-fit space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-[#0F2937] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0E909C]" aria-hidden="true" />
            {editingId ? "Edit Data Warga" : "Tambah Warga Baru"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="warga-nama" className="field-label">
              Nama Lengkap *
            </label>
            <input
              id="warga-nama"
              required
              placeholder="Contoh: H. Ahmad Suhardi"
              value={form.namalengkap}
              onChange={(e) =>
                setForm({ ...form, namalengkap: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="warga-nik" className="field-label">
                NIK (16 Digit)
              </label>
              <input
                id="warga-nik"
                placeholder="3302..."
                value={form.nik}
                onChange={(e) => setForm({ ...form, nik: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="warga-kk" className="field-label">
                Nomor KK (Hitungan KK)
              </label>
              <input
                id="warga-kk"
                placeholder="3302..."
                value={form.nokk}
                onChange={(e) => setForm({ ...form, nokk: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="warga-hp" className="field-label">
                No. HP / WhatsApp
              </label>
              <input
                id="warga-hp"
                placeholder="08..."
                value={form.nohp}
                onChange={(e) => setForm({ ...form, nohp: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="warga-rumah" className="field-label">
                Nomor Rumah *
              </label>
              <input
                id="warga-rumah"
                required
                placeholder="Misal: Blok B No. 05"
                value={form.alamatblok}
                onChange={(e) =>
                  setForm({ ...form, alamatblok: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="warga-jk" className="field-label">
                Jenis Kelamin
              </label>
              <select
                id="warga-jk"
                value={form.jeniskelamin}
                onChange={(e) =>
                  setForm({ ...form, jeniskelamin: e.target.value })
                }
                className="input-field"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label htmlFor="warga-hunian" className="field-label">
                Status Hunian
              </label>
              <select
                id="warga-hunian"
                value={form.statushunian}
                onChange={(e) =>
                  setForm({ ...form, statushunian: e.target.value })
                }
                className="input-field"
              >
                <option value="Tetap">Tetap</option>
                <option value="Kontrak">Kontrak</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 pt-1">
            <input
              type="checkbox"
              checked={form.pesertaarisan}
              onChange={(e) =>
                setForm({ ...form, pesertaarisan: e.target.checked })
              }
            />
            Ikut Peserta Arisan RT
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold disabled:opacity-60 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {saving
                ? "Menyimpan..."
                : editingId
                ? "Simpan Perubahan"
                : "Tambah Data Warga"}
            </span>
          </button>
        </form>

        {/* Import CSV Massal */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F2937] flex items-center gap-1.5">
              <FileSpreadsheet
                className="w-4 h-4 text-[#0E909C]"
                aria-hidden="true"
              />
              Import CSV Massal
            </span>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E909C] hover:underline"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Unduh Template
            </button>
          </div>

          <label className="w-full flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-dashed border-cyan-300 bg-[#F4FBFB] hover:bg-[#E8F7F9] text-xs font-semibold text-[#0F2937] cursor-pointer transition">
            <Upload className="w-4 h-4 text-[#0E909C]" aria-hidden="true" />
            <span>Pilih File CSV (.csv)</span>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleCsvSelect}
            />
          </label>

          {csvRows.length > 0 && (
            <div className="p-3 rounded-xl bg-[#EEF9FB] border border-cyan-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0F2937] truncate">
                  {csvFileName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#0E909C] font-bold whitespace-nowrap">
                  {csvRows.length} Baris
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={importingCsv}
                  onClick={handleImportCsv}
                  className="flex-1 min-h-[36px] px-3 py-1.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-bold disabled:opacity-60 transition"
                >
                  {importingCsv ? "Mengimpor..." : "Mulai Import CSV"}
                </button>
                <button
                  type="button"
                  disabled={importingCsv}
                  onClick={handleResetCsv}
                  className="min-h-[36px] px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 font-semibold"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {importNotes.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1 max-h-28 overflow-y-auto">
              <div className="font-bold">Catatan Baris Dilewati:</div>
              {importNotes.map((note, idx) => (
                <div key={idx}>• {note}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="xl:col-span-7 soft-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-[#0F2937]">
            Data Warga & No. HP ({total} Terdaftar)
          </h3>
          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-3"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari nama, NIK, nomor HP, atau nomor rumah"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama, NIK, no HP, nomor rumah..."
              className="input-field pl-9"
            />
          </div>
        </div>

        <div className="table-frame">
          <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Nama & Kode</th>
                <th className="py-2.5 px-3 font-semibold">No. HP</th>
                <th className="py-2.5 px-3 font-semibold">Nomor Rumah & NIK</th>
                <th className="py-2.5 px-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-[#0F2937]">
                      {w.namalengkap}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {w.kodewarga} • {w.jeniskelamin}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-[#0E909C] font-semibold whitespace-nowrap">
                    {w.nohp}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">
                    <div className="font-medium text-[#0F2937]">
                      {w.alamatblok}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      NIK: {w.nik || "-"}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      KK: {w.nokk || "-"}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(w.id);
                          setForm({
                            namalengkap: w.namalengkap,
                            nik: w.nik === "-" ? "" : w.nik || "",
                            nokk: w.nokk === "-" ? "" : w.nokk || "",
                            jeniskelamin: w.jeniskelamin,
                            nohp: w.nohp,
                            alamatblok: w.alamatblok,
                            statushunian: w.statushunian,
                            pesertaarisan: w.pesertaarisan,
                            statusaktif: w.statusaktif,
                          });
                        }}
                        className="w-8 h-8 rounded-lg bg-cyan-50 text-[#0E909C] hover:bg-cyan-100 inline-flex items-center justify-center"
                        aria-label={`Edit ${w.namalengkap}`}
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(w)}
                        className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 inline-flex items-center justify-center"
                        aria-label={`Hapus ${w.namalengkap}`}
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Data warga tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs pt-2">
            <span>
              Halaman {page} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminArisanTab() {
  const { showToast, confirmAction } = useToast();
  const { yearNum, monthNum } = getJakartaNowParts();
  const [history, setHistory] = useState<ArisanItem[]>([]);
  const [eligibleCount, setEligibleCount] = useState(0);
  const [eligibleHostCount, setEligibleHostCount] = useState(0);
  const [activePutaran, setActivePutaran] = useState(1);
  const [pesertaNames, setPesertaNames] = useState<string[]>([]);

  const [periodebulan, setPeriodebulan] = useState(
    `${yearNum}-${String(monthNum).padStart(2, "0")}`
  );
  const [nominalarisan, setNominalarisan] = useState("400000");
  const [catatan, setCatatan] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [previewWinner, setPreviewWinner] = useState("");
  const [lastResult, setLastResult] = useState<ArisanItem | null>(null);

  const loadArisan = useCallback(async () => {
    const res = await fetch("/api/arisan", { cache: "no-store" });
    const data = await res.json();
    setHistory(data.history || []);
    setActivePutaran(data.activePutaran || 1);
    setEligibleCount((data.eligiblePemenang || []).length);
    setEligibleHostCount((data.eligibleKetempatan || []).length);
    setPesertaNames(
      (data.eligiblePemenang || []).map(
        (p: { namalengkap: string }) => p.namalengkap
      )
    );
  }, []);

  useEffect(() => {
    loadArisan();
  }, [loadArisan]);

  const handleKocok = async () => {
    setSpinning(true);
    setLastResult(null);
    const pool =
      pesertaNames.length > 0 ? pesertaNames : ["Mengacak Peserta..."];
    const timer = setInterval(() => {
      setPreviewWinner(pool[Math.floor(Math.random() * pool.length)]);
    }, 85);

    try {
      await new Promise((r) => setTimeout(r, 1400));
      const res = await fetch("/api/arisan/kocok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          periodebulan,
          nominalarisan: Number(nominalarisan) || 0,
          catatan,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal mengocok arisan.");
      setLastResult(data.item);
      invalidateCache("/api/arisan");
      invalidateCache("/api/home");
      showToast(
        `Arisan berhasil dikocok! Pemenang: ${data.item.namapemenang}`,
        "success"
      );
      setCatatan("");
      await loadArisan();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal kocok arisan.",
        "error"
      );
    } finally {
      clearInterval(timer);
      setSpinning(false);
    }
  };

  const handleDelete = async (item: ArisanItem) => {
    const ok = await confirmAction({
      title: "Hapus Hasil Arisan?",
      message: `Hapus catatan arisan ${item.kodearisan} (${item.namapemenang})?`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    await fetch(`/api/arisan/${item.id}`, { method: "DELETE" });
    invalidateCache("/api/arisan");
    showToast("Catatan arisan dihapus.", "success");
    await loadArisan();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-5 soft-card rounded-2xl p-6 space-y-5 bg-gradient-to-br from-[#F4FBFB] to-white h-fit">
        <div className="space-y-1">
          <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-bold">
            Putaran Aktif: Ke-{activePutaran}
          </span>
          <h3 className="text-xl font-extrabold text-[#0F2937] pt-1">
            Kocok Arisan & Ketempatan RT
          </h3>
          <p className="text-xs text-slate-600">
            Peserta belum menang: <strong>{eligibleCount}</strong> • Belum
            ketempatan: <strong>{eligibleHostCount}</strong>
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="arisan-periode" className="field-label">
              Periode Bulan (YYYY-MM)
            </label>
            <input
              id="arisan-periode"
              value={periodebulan}
              onChange={(e) => setPeriodebulan(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="arisan-nominal" className="field-label">
              Total Nominal Arisan (Rp)
            </label>
            <input
              id="arisan-nominal"
              type="number"
              value={nominalarisan}
              onChange={(e) => setNominalarisan(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="arisan-catatan" className="field-label">
              Catatan Kumpulan (Opsional)
            </label>
            <input
              id="arisan-catatan"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: Kumpulan jam 19.30 WIB"
              className="input-field"
            />
          </div>
        </div>

        {spinning && (
          <div className="p-4 rounded-2xl bg-[#0F2937] text-white text-center animate-pulse">
            <div className="text-xs text-cyan-300">Mengundi Secara Acak...</div>
            <div className="text-xl font-extrabold mt-1">{previewWinner}</div>
          </div>
        )}

        {lastResult && !spinning && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-sm">
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
              <Sparkles className="w-4 h-4" aria-hidden="true" /> Hasil Undian
              Tersimpan!
            </div>
            <div>
              Pemenang Arisan:{" "}
              <strong className="text-[#0F2937]">
                {lastResult.namapemenang}
              </strong>
            </div>
            <div>
              Ketempatan Kumpulan:{" "}
              <strong className="text-[#0E909C]">
                {lastResult.namaketempatan}
              </strong>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={spinning}
          onClick={handleKocok}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] py-3 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-bold text-sm shadow-md disabled:opacity-60 transition"
        >
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>
            {spinning
              ? "Sedang Mengocok..."
              : "Kocok Arisan & Ketempatan Sekarang"}
          </span>
        </button>
      </div>

      <div className="xl:col-span-7 soft-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-[#0F2937]">
          Riwayat Hasil Arisan RT ({history.length})
        </h3>
        <div className="table-frame">
          <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Putaran / Periode</th>
                <th className="py-2.5 px-3 font-semibold">Pemenang</th>
                <th className="py-2.5 px-3 font-semibold">Ketempatan</th>
                <th className="py-2.5 px-3 font-semibold">Nominal</th>
                <th className="py-2.5 px-3 font-semibold">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-bold text-violet-700">
                      P{h.putaran}
                    </span>{" "}
                    • {h.periodebulan}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-[#0F2937]">
                    {h.namapemenang}
                  </td>
                  <td className="py-2.5 px-3 text-[#0E909C] font-semibold">
                    {h.namaketempatan}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                    {formatRupiah(h.nominalarisan)}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleDelete(h)}
                      aria-label={`Hapus ${h.kodearisan}`}
                      className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
