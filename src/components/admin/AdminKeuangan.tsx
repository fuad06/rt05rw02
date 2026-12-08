"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { invalidateCache } from "@/lib/client-cache";
import { formatRupiah, getJakartaNowParts, NAMA_BULAN } from "@/lib/format";

interface KasItem {
  id: number;
  kodekas: string;
  tanggal: string;
  jenis: string;
  kategori: string;
  uraian: string;
  anggaranrencana: number;
  nominal: number;
  lampiranurl: string;
}

interface IuranItem {
  id: number;
  kodeiuran: string;
  namawarga: string;
  nokk: string;
  bulan: number;
  tahun: number;
  nominal: number;
  statusbayar: string;
  kasref: string;
}

export function AdminKasTab() {
  const { showToast, confirmAction } = useToast();
  const { dateIso } = getJakartaNowParts();
  const [items, setItems] = useState<KasItem[]>([]);
  const [saldo, setSaldo] = useState(0);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    tanggal: dateIso,
    jenis: "Pemasukan",
    kategori: "Swadaya Warga",
    uraian: "",
    anggaranrencana: "",
    nominal: "",
    lampiranurl: "",
  });

  const loadKas = useCallback(async () => {
    const res = await fetch("/api/kas?limit=30", { cache: "no-store" });
    const data = await res.json();
    setItems(data.items || []);
    setSaldo(data.summary?.saldoKas || 0);
  }, []);

  useEffect(() => {
    loadKas();
  }, [loadKas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/kas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          nominal: Number(form.nominal),
          anggaranrencana: Number(form.anggaranrencana || form.nominal),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal menyimpan kas.");
      showToast(`Transaksi ${data.item.kodekas} berhasil dicatat.`, "success");
      setForm({
        tanggal: dateIso,
        jenis: "Pemasukan",
        kategori: "Swadaya Warga",
        uraian: "",
        anggaranrencana: "",
        nominal: "",
        lampiranurl: "",
      });
      invalidateCache("/api/kas");
      invalidateCache("/api/home");
      await loadKas();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal simpan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: KasItem) => {
    const ok = await confirmAction({
      title: "Hapus Transaksi Kas?",
      message: `Hapus ${item.kodekas} (${item.uraian})?`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    await fetch(`/api/kas/${item.id}`, { method: "DELETE" });
    invalidateCache("/api/kas");
    invalidateCache("/api/home");
    showToast("Transaksi kas dihapus.", "success");
    await loadKas();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-5 soft-card rounded-2xl p-5 space-y-4 h-fit">
        <div>
          <span className="text-xs font-bold text-[#0E909C] tabular-nums">
            Saldo Kas Aktif: {formatRupiah(saldo)}
          </span>
          <h3 className="font-bold text-[#0F2937] text-lg">
            Catat APB-RT / Kas RT
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="kas-tgl" className="field-label">
                Tanggal
              </label>
              <input
                id="kas-tgl"
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="kas-jenis" className="field-label">
                Jenis Transaksi
              </label>
              <select
                id="kas-jenis"
                value={form.jenis}
                onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                className="input-field"
              >
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="kas-kategori" className="field-label">
              Pos Anggaran / Kategori *
            </label>
            <input
              id="kas-kategori"
              required
              placeholder="Misal: Swadaya Warga / Kebersihan"
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="kas-uraian" className="field-label">
              Uraian Transaksi / Kegiatan *
            </label>
            <textarea
              id="kas-uraian"
              required
              rows={2}
              placeholder="Keterangan detail penggunaan atau sumber dana"
              value={form.uraian}
              onChange={(e) => setForm({ ...form, uraian: e.target.value })}
              className="input-field py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="kas-nominal" className="field-label">
                Nominal (Rp) *
              </label>
              <input
                id="kas-nominal"
                required
                type="number"
                placeholder="0"
                value={form.nominal}
                onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="kas-pagu" className="field-label">
                Pagu APB-RT (Rp)
              </label>
              <input
                id="kas-pagu"
                type="number"
                placeholder="Opsional"
                value={form.anggaranrencana}
                onChange={(e) =>
                  setForm({ ...form, anggaranrencana: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="kas-lampiran" className="field-label">
              Link Lampiran LPJ / Nota (Opsional)
            </label>
            <input
              id="kas-lampiran"
              placeholder="https://..."
              value={form.lampiranurl}
              onChange={(e) =>
                setForm({ ...form, lampiranurl: e.target.value })
              }
              className="input-field"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold disabled:opacity-60 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? "Menyimpan..." : "Simpan Transaksi Kas"}</span>
          </button>
        </form>
      </div>

      <div className="xl:col-span-7 soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Riwayat Jurnal Kas RT</h3>
        <div className="table-frame">
          <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Kode & Tgl</th>
                <th className="py-2.5 px-3 font-semibold">Pos & Uraian</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nominal</th>
                <th className="py-2.5 px-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((k) => (
                <tr key={k.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-xs">
                      {k.kodekas}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {k.tanggal}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                        k.jenis === "Pemasukan"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {k.jenis} • {k.kategori}
                    </span>
                    <div className="text-xs text-slate-700 mt-1">
                      {k.uraian}
                    </div>
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-bold whitespace-nowrap tabular-nums ${
                      k.jenis === "Pemasukan"
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {formatRupiah(k.nominal)}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleDelete(k)}
                      aria-label={`Hapus ${k.kodekas}`}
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

export function AdminIuranTab() {
  const { showToast } = useToast();
  const { yearNum, monthNum } = getJakartaNowParts();
  const [bulan, setBulan] = useState(monthNum);
  const [tahun, setTahun] = useState(yearNum);
  const [items, setItems] = useState<IuranItem[]>([]);
  const [wargaOptions, setWargaOptions] = useState<
    { id: number; namalengkap: string; alamatblok: string }[]
  >([]);
  const [selectedWargaId, setSelectedWargaId] = useState("");
  const [nominal, setNominal] = useState("25000");
  const [statusbayar, setStatusbayar] = useState("Lunas");
  const [saving, setSaving] = useState(false);

  const loadIuran = useCallback(async () => {
    const q = new URLSearchParams({
      bulan: String(bulan),
      tahun: String(tahun),
      limit: "50",
    });
    const res = await fetch(`/api/iuran?${q.toString()}`, {
      cache: "no-store",
    });
    const data = await res.json();
    setItems(data.items || []);
    setWargaOptions(data.wargaOptions || []);
  }, [bulan, tahun]);

  useEffect(() => {
    loadIuran();
  }, [loadIuran]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWargaId) {
      showToast("Pilih warga terlebih dahulu.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/iuran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wargaid: Number(selectedWargaId),
          bulan,
          tahun,
          nominal: Number(nominal) || 25000,
          statusbayar,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal menyimpan iuran.");
      showToast("Catatan iuran berhasil disimpan & disinkronkan.", "success");
      invalidateCache("/api/iuran");
      invalidateCache("/api/kas");
      invalidateCache("/api/home");
      await loadIuran();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal simpan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: IuranItem) => {
    const next = item.statusbayar === "Lunas" ? "Belum Lunas" : "Lunas";
    await fetch(`/api/iuran/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusbayar: next }),
    });
    invalidateCache("/api/iuran");
    invalidateCache("/api/kas");
    invalidateCache("/api/home");
    showToast(
      `Status iuran ${item.namawarga} diubah ke ${next} (Kas RT tersinkron).`,
      "success"
    );
    await loadIuran();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-5 soft-card rounded-2xl p-5 space-y-4 h-fit">
        <h3 className="font-bold text-[#0F2937] text-lg">
          Catat Iuran Warga (Auto-Sync Kas RT)
        </h3>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="iuran-bulan" className="field-label">
                Bulan
              </label>
              <select
                id="iuran-bulan"
                value={bulan}
                onChange={(e) => setBulan(Number(e.target.value))}
                className="input-field"
              >
                {NAMA_BULAN.map((n, idx) => (
                  <option key={n} value={idx + 1}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="iuran-tahun" className="field-label">
                Tahun
              </label>
              <select
                id="iuran-tahun"
                value={tahun}
                onChange={(e) => setTahun(Number(e.target.value))}
                className="input-field"
              >
                {[2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="iuran-warga" className="field-label">
              Pilih Warga *
            </label>
            <select
              id="iuran-warga"
              required
              value={selectedWargaId}
              onChange={(e) => setSelectedWargaId(e.target.value)}
              className="input-field"
            >
              <option value="">-- Pilih Warga --</option>
              {wargaOptions.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.namalengkap} ({w.alamatblok})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="iuran-nominal" className="field-label">
              Nominal Iuran (Rp)
            </label>
            <input
              id="iuran-nominal"
              type="number"
              value={nominal}
              onChange={(e) => setNominal(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="iuran-status" className="field-label">
              Status Pembayaran
            </label>
            <select
              id="iuran-status"
              value={statusbayar}
              onChange={(e) => setStatusbayar(e.target.value)}
              className="input-field"
            >
              <option value="Lunas">Lunas (Masuk ke Pemasukan Kas RT)</option>
              <option value="Belum Lunas">Belum Lunas (Tagihan)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold disabled:opacity-60 transition"
          >
            {saving ? "Memproses..." : "Simpan Iuran"}
          </button>
        </form>
      </div>

      <div className="xl:col-span-7 soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">
          Daftar Iuran {NAMA_BULAN[bulan - 1]} {tahun}
        </h3>
        <div className="table-frame">
          <table className="fluid-table w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Warga</th>
                <th className="py-2.5 px-3 font-semibold">Nominal</th>
                <th className="py-2.5 px-3 font-semibold">Status & Ref Kas</th>
                <th className="py-2.5 px-3 font-semibold">Ubah Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-[#0F2937]">
                      {item.namawarga}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {item.kodeiuran}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-semibold tabular-nums whitespace-nowrap">
                    {formatRupiah(item.nominal)}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${
                        item.statusbayar === "Lunas"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.statusbayar}
                    </span>
                    {item.kasref && (
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        Sync: {item.kasref}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full bg-slate-100 hover:bg-[#E8F7F9] text-xs font-semibold text-[#0F2937] whitespace-nowrap transition"
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#0E909C]"
                        aria-hidden="true"
                      />
                      {item.statusbayar === "Lunas"
                        ? "Batalkan Lunas"
                        : "Tandai Lunas"}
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
