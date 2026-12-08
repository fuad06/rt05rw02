"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { invalidateCache } from "@/lib/client-cache";

interface SuratItem {
  id: number;
  kodetiket: string;
  nomorsurat: string;
  jenissurat: string;
  namapemohon: string;
  nik: string;
  alamat: string;
  keperluan: string;
  nohp: string;
  status: string;
  catatanadmin: string;
  tanggalpengajuan: string;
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
  tanggal: string;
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

export function AdminSuratTab() {
  const { showToast, confirmAction } = useToast();
  const [items, setItems] = useState<SuratItem[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});

  const loadSurat = useCallback(async () => {
    const res = await fetch("/api/surat?limit=30", { cache: "no-store" });
    const data = await res.json();
    setItems(data.items || []);
  }, []);

  useEffect(() => {
    loadSurat();
  }, [loadSurat]);

  const updateStatus = async (item: SuratItem, status: string) => {
    const res = await fetch(`/api/surat/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        catatanadmin: notes[item.id] ?? item.catatanadmin,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || "Gagal memperbarui surat.", "error");
      return;
    }
    invalidateCache("/api/surat");
    invalidateCache("/api/home");
    showToast(
      status === "Disetujui"
        ? `Surat disetujui dengan nomor ${data.item.nomorsurat}`
        : `Status surat diubah menjadi ${status}`,
      "success"
    );
    await loadSurat();
  };

  const deleteSurat = async (item: SuratItem) => {
    const ok = await confirmAction({
      title: "Hapus Pengajuan Surat?",
      message: `Hapus ${item.kodetiket} atas nama ${item.namapemohon}?`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    await fetch(`/api/surat/${item.id}`, { method: "DELETE" });
    showToast("Pengajuan surat dihapus.", "success");
    await loadSurat();
  };

  return (
    <div className="soft-card rounded-2xl p-6 space-y-4">
      <h3 className="font-bold text-[#0F2937] text-lg">
        Persetujuan Layanan Surat Online ({items.length})
      </h3>
      <div className="space-y-4">
        {items.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#0F2937]">
                  {s.kodetiket}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-semibold">
                  {s.jenissurat}
                </span>
                {s.nomorsurat && (
                  <span className="font-mono text-xs font-bold text-[#0E909C]">
                    No: {s.nomorsurat}
                  </span>
                )}
              </div>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                  s.status === "Disetujui"
                    ? "bg-emerald-100 text-emerald-700"
                    : s.status === "Ditolak"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {s.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
              <div>
                <strong>Pemohon:</strong> {s.namapemohon} (NIK: {s.nik})
              </div>
              <div>
                <strong>No. HP:</strong> {s.nohp}
              </div>
              <div>
                <strong>Alamat:</strong> {s.alamat}
              </div>
              <div>
                <strong>Keperluan:</strong> {s.keperluan}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                aria-label={`Catatan untuk ${s.kodetiket}`}
                value={notes[s.id] ?? s.catatanadmin}
                onChange={(e) =>
                  setNotes({ ...notes, [s.id]: e.target.value })
                }
                placeholder="Catatan Admin (opsional)..."
                className="input-field flex-1 min-w-[200px]"
              />
              <button
                type="button"
                onClick={() => updateStatus(s, "Disetujui")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" /> Setujui & Terbitkan No. Surat
              </button>
              <button
                type="button"
                onClick={() => updateStatus(s, "Ditolak")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold transition"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" /> Tolak
              </button>
              <button
                type="button"
                aria-label={`Hapus ${s.kodetiket}`}
                onClick={() => deleteSurat(s)}
                className="w-9 h-9 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-600 inline-flex items-center justify-center"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAspirasiRegulasiTab() {
  const { showToast, confirmAction } = useToast();
  const [aspirasiList, setAspirasiList] = useState<AspirasiItem[]>([]);
  const [replyMap, setReplyMap] = useState<Record<number, string>>({});
  const [statusMap, setStatusMap] = useState<Record<number, string>>({});

  const [regList, setRegList] = useState<RegulasiItem[]>([]);
  const [regForm, setRegForm] = useState({
    jenis: "Peraturan RT",
    nomordokumen: "",
    judul: "",
    tahun: "2026",
    ringkasan: "",
    fileurl: "",
  });

  const loadAll = useCallback(async () => {
    const [aRes, rRes] = await Promise.all([
      fetch("/api/aspirasi?limit=30", { cache: "no-store" }).then((r) =>
        r.json()
      ),
      fetch("/api/regulasi?limit=30", { cache: "no-store" }).then((r) =>
        r.json()
      ),
    ]);
    setAspirasiList(aRes.items || []);
    setRegList(rRes.items || []);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveAspirasi = async (a: AspirasiItem) => {
    await fetch(`/api/aspirasi/${a.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: statusMap[a.id] || a.status,
        tanggapanadmin: replyMap[a.id] ?? a.tanggapanadmin,
      }),
    });
    invalidateCache("/api/aspirasi");
    showToast("Tanggapan aspirasi disimpan.", "success");
    await loadAll();
  };

  const handleDeleteAspirasi = async (a: AspirasiItem) => {
    const ok = await confirmAction({
      title: "Hapus Aspirasi?",
      message: `Hapus ${a.kodeaspirasi}?`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    await fetch(`/api/aspirasi/${a.id}`, { method: "DELETE" });
    invalidateCache("/api/aspirasi");
    await loadAll();
  };

  const handleAddRegulasi = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/regulasi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regForm),
    });
    if (!res.ok) {
      showToast("Gagal menambah regulasi.", "error");
      return;
    }
    invalidateCache("/api/regulasi");
    showToast("Dokumen regulasi ditambahkan.", "success");
    setRegForm({
      jenis: "Peraturan RT",
      nomordokumen: "",
      judul: "",
      tahun: "2026",
      ringkasan: "",
      fileurl: "",
    });
    await loadAll();
  };

  const handleDeleteReg = async (id: number) => {
    await fetch(`/api/regulasi/${id}`, { method: "DELETE" });
    invalidateCache("/api/regulasi");
    showToast("Dokumen regulasi dihapus.", "success");
    await loadAll();
  };

  return (
    <div className="space-y-8">
      <div className="soft-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-[#0F2937] text-lg">
          Kelola Pojok Warga / Aspirasi
        </h3>
        <div className="space-y-4">
          {aspirasiList.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-2xl border border-slate-200 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0E909C]">
                  {a.kodeaspirasi} • {a.kategori} • Oleh {a.namapengirim}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteAspirasi(a)}
                  className="text-rose-600 hover:underline font-semibold"
                >
                  Hapus
                </button>
              </div>
              <h4 className="font-bold text-[#0F2937]">{a.judul}</h4>
              <p className="text-xs text-slate-600">{a.isi}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <select
                  aria-label={`Status ${a.kodeaspirasi}`}
                  value={statusMap[a.id] || a.status}
                  onChange={(e) =>
                    setStatusMap({ ...statusMap, [a.id]: e.target.value })
                  }
                  className="input-field w-auto"
                >
                  <option value="Baru">Baru</option>
                  <option value="Ditinjau">Ditinjau</option>
                  <option value="Selesai">Selesai</option>
                </select>
                <input
                  aria-label={`Tanggapan ${a.kodeaspirasi}`}
                  value={replyMap[a.id] ?? a.tanggapanadmin}
                  onChange={(e) =>
                    setReplyMap({ ...replyMap, [a.id]: e.target.value })
                  }
                  placeholder="Tulis tanggapan resmi pengurus..."
                  className="input-field flex-1 min-w-[200px]"
                />
                <button
                  type="button"
                  onClick={() => handleSaveAspirasi(a)}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-xs font-bold transition"
                >
                  Simpan Tanggapan
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 soft-card rounded-2xl p-5 space-y-3 h-fit">
          <h3 className="font-bold text-[#0F2937]">
            Tambah Peraturan RT / SK RT
          </h3>
          <form onSubmit={handleAddRegulasi} className="space-y-3">
            <div>
              <label htmlFor="reg-jenis" className="field-label">
                Jenis Dokumen
              </label>
              <select
                id="reg-jenis"
                value={regForm.jenis}
                onChange={(e) =>
                  setRegForm({ ...regForm, jenis: e.target.value })
                }
                className="input-field"
              >
                <option value="Peraturan RT">Peraturan RT</option>
                <option value="Surat Keputusan (SK)">Surat Keputusan (SK)</option>
                <option value="Dokumen Kegiatan">Dokumen Kegiatan</option>
              </select>
            </div>
            <div>
              <label htmlFor="reg-nomor" className="field-label">
                Nomor Dokumen *
              </label>
              <input
                id="reg-nomor"
                required
                placeholder="Misal: 03/SK-RT05/2026"
                value={regForm.nomordokumen}
                onChange={(e) =>
                  setRegForm({ ...regForm, nomordokumen: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="reg-judul" className="field-label">
                Judul Dokumen *
              </label>
              <input
                id="reg-judul"
                required
                value={regForm.judul}
                onChange={(e) =>
                  setRegForm({ ...regForm, judul: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="reg-tahun" className="field-label">
                Tahun
              </label>
              <input
                id="reg-tahun"
                value={regForm.tahun}
                onChange={(e) =>
                  setRegForm({ ...regForm, tahun: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="reg-ringkasan" className="field-label">
                Ringkasan Isi
              </label>
              <textarea
                id="reg-ringkasan"
                rows={2}
                value={regForm.ringkasan}
                onChange={(e) =>
                  setRegForm({ ...regForm, ringkasan: e.target.value })
                }
                className="input-field py-2"
              />
            </div>
            <div>
              <label htmlFor="reg-url" className="field-label">
                URL Dokumen PDF / Drive (Opsional)
              </label>
              <input
                id="reg-url"
                placeholder="https://..."
                value={regForm.fileurl}
                onChange={(e) =>
                  setRegForm({ ...regForm, fileurl: e.target.value })
                }
                className="input-field"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold transition"
            >
              <Plus className="w-4 h-4" aria-hidden="true" /> Simpan Regulasi
            </button>
          </form>
        </div>

        <div className="xl:col-span-7 soft-card rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-[#0F2937]">Daftar Dokumen Regulasi</h3>
          {regList.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[#0E909C]">
                  {r.jenis} • {r.nomordokumen} ({r.tahun})
                </div>
                <div className="font-bold text-sm text-[#0F2937]">
                  {r.judul}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Hapus ${r.nomordokumen}`}
                onClick={() => handleDeleteReg(r.id)}
                className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 inline-flex items-center justify-center shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
