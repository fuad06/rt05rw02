"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, Save, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { compressImageToDataUrl, invalidateCache } from "@/lib/client-cache";
import { getJakartaNowParts } from "@/lib/format";

export function AdminPublikasiTab() {
  const { showToast } = useToast();
  const { dateIso } = getJakartaNowParts();

  const [beritaList, setBeritaList] = useState<
    { id: number; kodeberita: string; judul: string; kategori: string }[]
  >([]);
  const [agendaList, setAgendaList] = useState<
    { id: number; kodeagenda: string; judul: string; tanggal: string }[]
  >([]);
  const [galeriList, setGaleriList] = useState<
    { id: number; kodegaleri: string; judul: string; tipe: string }[]
  >([]);

  const [beritaForm, setBeritaForm] = useState({
    judul: "",
    kategori: "Pengumuman",
    ringkasan: "",
    isi: "",
    gambarurl: "",
    penting: false,
  });
  const [agendaForm, setAgendaForm] = useState({
    judul: "",
    kategori: "Rapat RT",
    tanggal: dateIso,
    waktu: "19:30 WIB",
    lokasi: "",
    deskripsi: "",
  });
  const [galeriForm, setGaleriForm] = useState({
    judul: "",
    tipe: "Foto",
    kategori: "Kegiatan Warga",
    mediaurl: "",
    deskripsi: "",
  });

  const loadAll = useCallback(async () => {
    const [b, a, g] = await Promise.all([
      fetch("/api/berita?limit=20", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/agenda?limit=20", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/galeri?limit=20", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setBeritaList(b.items || []);
    setAgendaList(a.items || []);
    setGaleriList(g.items || []);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "berita" | "galeri"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (target === "berita") {
        setBeritaForm((f) => ({ ...f, gambarurl: dataUrl }));
      } else {
        setGaleriForm((f) => ({ ...f, mediaurl: dataUrl }));
      }
      showToast("Foto berhasil dikompresi & siap disimpan.", "success");
    } catch {
      showToast("Gagal memproses file gambar.", "error");
    }
  };

  const addBerita = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/berita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(beritaForm),
    });
    if (!res.ok) return showToast("Gagal menerbitkan berita.", "error");
    invalidateCache("/api/berita");
    invalidateCache("/api/home");
    showToast("Berita berhasil diterbitkan!", "success");
    setBeritaForm({
      judul: "",
      kategori: "Pengumuman",
      ringkasan: "",
      isi: "",
      gambarurl: "",
      penting: false,
    });
    await loadAll();
  };

  const addAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/agenda", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(agendaForm),
    });
    if (!res.ok) return showToast("Gagal menambah agenda.", "error");
    invalidateCache("/api/agenda");
    invalidateCache("/api/home");
    showToast("Agenda kegiatan ditambahkan!", "success");
    setAgendaForm({
      judul: "",
      kategori: "Rapat RT",
      tanggal: dateIso,
      waktu: "19:30 WIB",
      lokasi: "",
      deskripsi: "",
    });
    await loadAll();
  };

  const addGaleri = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/galeri", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(galeriForm),
    });
    if (!res.ok) return showToast("Gagal menambah galeri.", "error");
    invalidateCache("/api/galeri");
    showToast("Item galeri ditambahkan!", "success");
    setGaleriForm({
      judul: "",
      tipe: "Foto",
      kategori: "Kegiatan Warga",
      mediaurl: "",
      deskripsi: "",
    });
    await loadAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* BERITA */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Berita / Pengumuman</h3>
        <form onSubmit={addBerita} className="space-y-2.5 text-sm">
          <input
            required
            placeholder="Judul Berita *"
            value={beritaForm.judul}
            onChange={(e) =>
              setBeritaForm({ ...beritaForm, judul: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={beritaForm.kategori}
            onChange={(e) =>
              setBeritaForm({ ...beritaForm, kategori: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="Pengumuman">Pengumuman</option>
            <option value="Berita">Berita</option>
            <option value="Pembangunan">Pembangunan</option>
          </select>
          <textarea
            required
            rows={3}
            placeholder="Isi Berita Lengkap *"
            value={beritaForm.isi}
            onChange={(e) =>
              setBeritaForm({ ...beritaForm, isi: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#0E909C]" />
            <span>Upload Foto (Opsional)</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload(e, "berita")}
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={beritaForm.penting}
              onChange={(e) =>
                setBeritaForm({ ...beritaForm, penting: e.target.checked })
              }
            />
            Sematkan sebagai Pengumuman Penting
          </label>
          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#0E909C] text-white font-semibold"
          >
            Terbitkan Berita
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {beritaList.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between text-xs p-2 rounded bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">{b.judul}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/berita/${b.id}`, { method: "DELETE" });
                  invalidateCache("/api/berita");
                  await loadAll();
                }}
                className="text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* AGENDA */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Agenda Kegiatan</h3>
        <form onSubmit={addAgenda} className="space-y-2.5 text-sm">
          <input
            required
            placeholder="Judul Acara *"
            value={agendaForm.judul}
            onChange={(e) =>
              setAgendaForm({ ...agendaForm, judul: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={agendaForm.kategori}
            onChange={(e) =>
              setAgendaForm({ ...agendaForm, kategori: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="Rapat RT">Rapat RT</option>
            <option value="Kerja Bakti">Kerja Bakti</option>
            <option value="Kumpulan">Kumpulan</option>
            <option value="Hari Besar">Hari Besar</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={agendaForm.tanggal}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, tanggal: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-200"
            />
            <input
              placeholder="Jam (19:30 WIB)"
              value={agendaForm.waktu}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, waktu: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <input
            required
            placeholder="Lokasi Kegiatan *"
            value={agendaForm.lokasi}
            onChange={(e) =>
              setAgendaForm({ ...agendaForm, lokasi: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <textarea
            rows={2}
            placeholder="Keterangan Agenda"
            value={agendaForm.deskripsi}
            onChange={(e) =>
              setAgendaForm({ ...agendaForm, deskripsi: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#0E909C] text-white font-semibold"
          >
            Simpan Agenda
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {agendaList.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between text-xs p-2 rounded bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">{a.judul}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/agenda/${a.id}`, { method: "DELETE" });
                  invalidateCache("/api/agenda");
                  await loadAll();
                }}
                className="text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* GALERI */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Galeri Foto / Video</h3>
        <form onSubmit={addGaleri} className="space-y-2.5 text-sm">
          <input
            required
            placeholder="Judul Dokumentasi *"
            value={galeriForm.judul}
            onChange={(e) =>
              setGaleriForm({ ...galeriForm, judul: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={galeriForm.tipe}
              onChange={(e) =>
                setGaleriForm({ ...galeriForm, tipe: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Foto">Foto</option>
              <option value="Video">Video (YouTube/MP4)</option>
            </select>
            <select
              value={galeriForm.kategori}
              onChange={(e) =>
                setGaleriForm({ ...galeriForm, kategori: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Kegiatan Warga">Kegiatan Warga</option>
              <option value="Infrastruktur">Infrastruktur</option>
              <option value="Acara RT">Acara RT</option>
            </select>
          </div>
          <input
            required
            placeholder="URL Foto/YouTube atau Upload Foto *"
            value={galeriForm.mediaurl}
            onChange={(e) =>
              setGaleriForm({ ...galeriForm, mediaurl: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          {galeriForm.tipe === "Foto" && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#0E909C]" />
              <span>Atau Pilih File Foto dari HP/PC</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e, "galeri")}
              />
            </label>
          )}
          <textarea
            rows={2}
            placeholder="Deskripsi Singkat"
            value={galeriForm.deskripsi}
            onChange={(e) =>
              setGaleriForm({ ...galeriForm, deskripsi: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#0E909C] text-white font-semibold"
          >
            Simpan ke Galeri
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {galeriList.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between text-xs p-2 rounded bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">
                [{g.tipe}] {g.judul}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/galeri/${g.id}`, { method: "DELETE" });
                  invalidateCache("/api/galeri");
                  await loadAll();
                }}
                className="text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminProfilPengurusTab() {
  const { showToast } = useToast();
  const [profil, setProfil] = useState({
    namart: "RT 05 RW 02",
    desa: "Desa Ajibarang Kulon",
    kecamatan: "Kecamatan Ajibarang",
    kabupaten: "Kabupaten Banyumas",
    visi: "",
    misi: "",
    tipologi: "",
    batasutara: "",
    batasselatan: "",
    batastimur: "",
    batasbarat: "",
    latitude: "-7.4126",
    longitude: "109.0668",
    alamatsekretariat: "",
    notelepon: "",
    email: "",
  });

  const [pengurusList, setPengurusList] = useState<
    { id: number; nama: string; jabatan: string; bidang: string }[]
  >([]);
  const [newPengurus, setNewPengurus] = useState({
    nama: "",
    jabatan: "",
    bidang: "",
    notelepon: "",
    periode: "2024 - 2027",
  });

  const [pwdForm, setPwdForm] = useState({ oldPassword: "", newPassword: "" });

  const loadData = useCallback(async () => {
    const res = await fetch("/api/profil", { cache: "no-store" });
    const data = await res.json();
    if (data.profil) setProfil(data.profil);
    setPengurusList(data.pengurus || []);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveProfil = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/profil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profil),
    });
    if (!res.ok) return showToast("Gagal memperbarui profil RT.", "error");
    invalidateCache("/api/profil");
    invalidateCache("/api/home");
    showToast("Profil RT 05 RW 02 diperbarui!", "success");
  };

  const addPengurus = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/pengurus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPengurus),
    });
    if (!res.ok) return showToast("Gagal menambah pengurus.", "error");
    invalidateCache("/api/profil");
    invalidateCache("/api/home");
    showToast("Pengurus RT ditambahkan!", "success");
    setNewPengurus({
      nama: "",
      jabatan: "",
      bidang: "",
      notelepon: "",
      periode: "2024 - 2027",
    });
    await loadData();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwdForm),
    });
    const data = await res.json();
    if (!res.ok) return showToast(data?.error || "Gagal ubah password.", "error");
    showToast("Password Admin berhasil diganti.", "success");
    setPwdForm({ oldPassword: "", newPassword: "" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 soft-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-[#0F2937] text-lg">
          Edit Profil Wilayah, Visi Misi & Peta
        </h3>
        <form onSubmit={saveProfil} className="space-y-3 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={profil.tipologi}
              onChange={(e) =>
                setProfil({ ...profil, tipologi: e.target.value })
              }
              placeholder="Tipologi RT"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
            <input
              value={profil.notelepon}
              onChange={(e) =>
                setProfil({ ...profil, notelepon: e.target.value })
              }
              placeholder="No. Telepon Sekretariat"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <textarea
            rows={2}
            value={profil.visi}
            onChange={(e) => setProfil({ ...profil, visi: e.target.value })}
            placeholder="Visi RT"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <textarea
            rows={4}
            value={profil.misi}
            onChange={(e) => setProfil({ ...profil, misi: e.target.value })}
            placeholder="Misi RT"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={profil.batasutara}
              onChange={(e) =>
                setProfil({ ...profil, batasutara: e.target.value })
              }
              placeholder="Batas Utara"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
            <input
              value={profil.batasselatan}
              onChange={(e) =>
                setProfil({ ...profil, batasselatan: e.target.value })
              }
              placeholder="Batas Selatan"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
            <input
              value={profil.batastimur}
              onChange={(e) =>
                setProfil({ ...profil, batastimur: e.target.value })
              }
              placeholder="Batas Timur"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
            <input
              value={profil.batasbarat}
              onChange={(e) =>
                setProfil({ ...profil, batasbarat: e.target.value })
              }
              placeholder="Batas Barat"
              className="px-3.5 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0E909C] text-white font-semibold"
          >
            <Save className="w-4 h-4" /> Simpan Perubahan Profil
          </button>
        </form>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="soft-card rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-[#0F2937]">
            Struktur Organisasi / Pengurus RT
          </h3>
          <form onSubmit={addPengurus} className="space-y-2.5 text-sm">
            <input
              required
              placeholder="Nama Pengurus *"
              value={newPengurus.nama}
              onChange={(e) =>
                setNewPengurus({ ...newPengurus, nama: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Jabatan *"
                value={newPengurus.jabatan}
                onChange={(e) =>
                  setNewPengurus({ ...newPengurus, jabatan: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                placeholder="No. HP"
                value={newPengurus.notelepon}
                onChange={(e) =>
                  setNewPengurus({ ...newPengurus, notelepon: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <input
              placeholder="Bidang Tugas"
              value={newPengurus.bidang}
              onChange={(e) =>
                setNewPengurus({ ...newPengurus, bidang: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#0F2937] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Pengurus
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t">
            {pengurusList.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50"
              >
                <div>
                  <div className="font-bold text-[#0F2937]">{p.nama}</div>
                  <div className="text-slate-500">{p.jabatan}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/pengurus/${p.id}`, { method: "DELETE" });
                    invalidateCache("/api/profil");
                    await loadData();
                  }}
                  className="text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="soft-card rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-[#0F2937] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#0E909C]" /> Ubah Password Admin
          </h3>
          <form onSubmit={changePassword} className="space-y-2.5 text-sm">
            <input
              required
              type="password"
              placeholder="Password Lama"
              value={pwdForm.oldPassword}
              onChange={(e) =>
                setPwdForm({ ...pwdForm, oldPassword: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <input
              required
              type="password"
              placeholder="Password Baru (min. 6 karakter)"
              value={pwdForm.newPassword}
              onChange={(e) =>
                setPwdForm({ ...pwdForm, newPassword: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-full bg-slate-800 text-white text-xs font-bold"
            >
              Perbarui Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
