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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 soft-card rounded-2xl p-5 space-y-4 h-fit">
        <div>
          <span className="text-xs font-bold text-[#0E909C]">
            Saldo Kas Aktif: {formatRupiah(saldo)}
          </span>
          <h3 className="font-bold text-[#0F2937] text-lg">
            Catat APB-RT / Kas RT
          </h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <input
            type="date"
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={form.jenis}
            onChange={(e) => setForm({ ...form, jenis: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="Pemasukan">Pemasukan</option>
            <option value="Pengeluaran">Pengeluaran</option>
          </select>
          <input
            required
            placeholder="Pos Anggaran / Kategori *"
            value={form.kategori}
            onChange={(e) => setForm({ ...form, kategori: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <textarea
            required
            rows={2}
            placeholder="Uraian Transaksi / Kegiatan *"
            value={form.uraian}
            onChange={(e) => setForm({ ...form, uraian: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="number"
              placeholder="Nominal (Rp) *"
              value={form.nominal}
              onChange={(e) => setForm({ ...form, nominal: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200"
            />
            <input
              type="number"
              placeholder="Pagu APB-RT"
              value={form.anggaranrencana}
              onChange={(e) =>
                setForm({ ...form, anggaranrencana: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <input
            placeholder="Link Lampiran LPJ / Nota (opsional)"
            value={form.lampiranurl}
            onChange={(e) => setForm({ ...form, lampiranurl: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-semibold disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Transaksi Kas"}</span>
          </button>
        </form>
      </div>

      <div className="lg:col-span-8 soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Riwayat Jurnal Kas RT</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">Kode & Tgl</th>
                <th className="py-2.5 px-2">Pos & Uraian</th>
                <th className="py-2.5 px-2 text-right">Nominal</th>
                <th className="py-2.5 px-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((k) => (
                <tr key={k.id}>
                  <td className="py-2.5 px-2">
                    <div className="font-mono font-bold text-xs">
                      {k.kodekas}
                    </div>
                    <div className="text-[11px] text-slate-500">{k.tanggal}</div>
                  </td>
                  <td className="py-2.5 px-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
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
                    className={`py-2.5 px-2 text-right font-bold whitespace-nowrap ${
                      k.jenis === "Pemasukan"
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {formatRupiah(k.nominal)}
                  </td>
                  <td className="py-2.5 px-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(k)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 soft-card rounded-2xl p-5 space-y-4 h-fit">
        <h3 className="font-bold text-[#0F2937] text-lg">
          Catat Iuran Warga (Auto-Sync Kas RT)
        </h3>
        <form onSubmit={handleAdd} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={bulan}
              onChange={(e) => setBulan(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              {NAMA_BULAN.map((n, idx) => (
                <option key={n} value={idx + 1}>
                  {n}
                </option>
              ))}
            </select>
            <select
              value={tahun}
              onChange={(e) => setTahun(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <select
            required
            value={selectedWargaId}
            onChange={(e) => setSelectedWargaId(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="">-- Pilih Warga --</option>
            {wargaOptions.map((w) => (
              <option key={w.id} value={w.id}>
                {w.namalengkap} ({w.alamatblok})
              </option>
            ))}
          </select>
          <input
            type="number"
            value={nominal}
            onChange={(e) => setNominal(e.target.value)}
            placeholder="Nominal Iuran (Rp)"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={statusbayar}
            onChange={(e) => setStatusbayar(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="Lunas">Lunas (Masuk ke Pemasukan Kas RT)</option>
            <option value="Belum Lunas">Belum Lunas (Tagihan)</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-semibold disabled:opacity-60"
          >
            {saving ? "Memproses..." : "Simpan Iuran"}
          </button>
        </form>
      </div>

      <div className="lg:col-span-8 soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">
          Daftar Iuran {NAMA_BULAN[bulan - 1]} {tahun}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">Warga</th>
                <th className="py-2.5 px-2">Nominal</th>
                <th className="py-2.5 px-2">Status & Ref Kas</th>
                <th className="py-2.5 px-2">Ubah Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 px-2">
                    <div className="font-bold text-[#0F2937]">
                      {item.namawarga}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {item.kodeiuran}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 font-semibold">
                    {formatRupiah(item.nominal)}
                  </td>
                  <td className="py-2.5 px-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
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
                  <td className="py-2.5 px-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-[#E8F7F9] text-xs font-semibold text-[#0F2937]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0E909C]" />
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
