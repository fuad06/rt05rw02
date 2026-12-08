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
      fetch("/api/berita?limit=20", { cache: "no-store" }).then((r) =>
        r.json()
      ),
      fetch("/api/agenda?limit=20", { cache: "no-store" }).then((r) =>
        r.json()
      ),
      fetch("/api/galeri?limit=20", { cache: "no-store" }).then((r) =>
        r.json()
      ),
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
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* BERITA */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Berita / Pengumuman</h3>
        <form onSubmit={addBerita} className="space-y-3">
          <div>
            <label htmlFor="brt-judul" className="field-label">
              Judul Berita *
            </label>
            <input
              id="brt-judul"
              required
              value={beritaForm.judul}
              onChange={(e) =>
                setBeritaForm({ ...beritaForm, judul: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="brt-kategori" className="field-label">
              Kategori
            </label>
            <select
              id="brt-kategori"
              value={beritaForm.kategori}
              onChange={(e) =>
                setBeritaForm({ ...beritaForm, kategori: e.target.value })
              }
              className="input-field"
            >
              <option value="Pengumuman">Pengumuman</option>
              <option value="Berita">Berita</option>
              <option value="Pembangunan">Pembangunan</option>
            </select>
          </div>
          <div>
            <label htmlFor="brt-isi" className="field-label">
              Isi Berita Lengkap *
            </label>
            <textarea
              id="brt-isi"
              required
              rows={3}
              value={beritaForm.isi}
              onChange={(e) =>
                setBeritaForm({ ...beritaForm, isi: e.target.value })
              }
              className="input-field py-2"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#0E909C]" aria-hidden="true" />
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
            className="w-full min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold transition"
          >
            Terbitkan Berita
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {beritaList.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">{b.judul}</span>
              <button
                type="button"
                aria-label={`Hapus berita ${b.judul}`}
                onClick={async () => {
                  await fetch(`/api/berita/${b.id}`, { method: "DELETE" });
                  invalidateCache("/api/berita");
                  await loadAll();
                }}
                className="text-rose-600 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* AGENDA */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Agenda Kegiatan</h3>
        <form onSubmit={addAgenda} className="space-y-3">
          <div>
            <label htmlFor="agd-judul" className="field-label">
              Judul Acara *
            </label>
            <input
              id="agd-judul"
              required
              value={agendaForm.judul}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, judul: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="agd-kategori" className="field-label">
              Kategori Acara
            </label>
            <select
              id="agd-kategori"
              value={agendaForm.kategori}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, kategori: e.target.value })
              }
              className="input-field"
            >
              <option value="Rapat RT">Rapat RT</option>
              <option value="Kerja Bakti">Kerja Bakti</option>
              <option value="Kumpulan">Kumpulan</option>
              <option value="Hari Besar">Hari Besar</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="agd-tgl" className="field-label">
                Tanggal
              </label>
              <input
                id="agd-tgl"
                type="date"
                value={agendaForm.tanggal}
                onChange={(e) =>
                  setAgendaForm({ ...agendaForm, tanggal: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="agd-waktu" className="field-label">
                Jam
              </label>
              <input
                id="agd-waktu"
                value={agendaForm.waktu}
                onChange={(e) =>
                  setAgendaForm({ ...agendaForm, waktu: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="agd-lokasi" className="field-label">
              Lokasi Kegiatan *
            </label>
            <input
              id="agd-lokasi"
              required
              value={agendaForm.lokasi}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, lokasi: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="agd-desc" className="field-label">
              Keterangan Agenda
            </label>
            <textarea
              id="agd-desc"
              rows={2}
              value={agendaForm.deskripsi}
              onChange={(e) =>
                setAgendaForm({ ...agendaForm, deskripsi: e.target.value })
              }
              className="input-field py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold transition"
          >
            Simpan Agenda
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {agendaList.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">{a.judul}</span>
              <button
                type="button"
                aria-label={`Hapus agenda ${a.judul}`}
                onClick={async () => {
                  await fetch(`/api/agenda/${a.id}`, { method: "DELETE" });
                  invalidateCache("/api/agenda");
                  await loadAll();
                }}
                className="text-rose-600 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* GALERI */}
      <div className="soft-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-[#0F2937]">Tambah Galeri Foto / Video</h3>
        <form onSubmit={addGaleri} className="space-y-3">
          <div>
            <label htmlFor="glr-judul" className="field-label">
              Judul Dokumentasi *
            </label>
            <input
              id="glr-judul"
              required
              value={galeriForm.judul}
              onChange={(e) =>
                setGaleriForm({ ...galeriForm, judul: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="glr-tipe" className="field-label">
                Tipe Media
              </label>
              <select
                id="glr-tipe"
                value={galeriForm.tipe}
                onChange={(e) =>
                  setGaleriForm({ ...galeriForm, tipe: e.target.value })
                }
                className="input-field"
              >
                <option value="Foto">Foto</option>
                <option value="Video">Video (YouTube/MP4)</option>
              </select>
            </div>
            <div>
              <label htmlFor="glr-kategori" className="field-label">
                Kategori
              </label>
              <select
                id="glr-kategori"
                value={galeriForm.kategori}
                onChange={(e) =>
                  setGaleriForm({ ...galeriForm, kategori: e.target.value })
                }
                className="input-field"
              >
                <option value="Kegiatan Warga">Kegiatan Warga</option>
                <option value="Infrastruktur">Infrastruktur</option>
                <option value="Acara RT">Acara RT</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="glr-url" className="field-label">
              URL Foto / YouTube *
            </label>
            <input
              id="glr-url"
              required
              value={galeriForm.mediaurl}
              onChange={(e) =>
                setGaleriForm({ ...galeriForm, mediaurl: e.target.value })
              }
              className="input-field"
            />
          </div>
          {galeriForm.tipe === "Foto" && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#0E909C]" aria-hidden="true" />
              <span>Atau Pilih File Foto dari HP/PC</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e, "galeri")}
              />
            </label>
          )}
          <div>
            <label htmlFor="glr-desc" className="field-label">
              Deskripsi Singkat
            </label>
            <textarea
              id="glr-desc"
              rows={2}
              value={galeriForm.deskripsi}
              onChange={(e) =>
                setGaleriForm({ ...galeriForm, deskripsi: e.target.value })
              }
              className="input-field py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[42px] py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold transition"
          >
            Simpan ke Galeri
          </button>
        </form>
        <div className="pt-2 border-t space-y-2 max-h-48 overflow-y-auto">
          {galeriList.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50"
            >
              <span className="font-semibold truncate pr-2">
                [{g.tipe}] {g.judul}
              </span>
              <button
                type="button"
                aria-label={`Hapus galeri ${g.judul}`}
                onClick={async () => {
                  await fetch(`/api/galeri/${g.id}`, { method: "DELETE" });
                  invalidateCache("/api/galeri");
                  await loadAll();
                }}
                className="text-rose-600 shrink-0"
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
    if (!res.ok)
      return showToast(data?.error || "Gagal ubah password.", "error");
    showToast("Password Admin berhasil diganti.", "success");
    setPwdForm({ oldPassword: "", newPassword: "" });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7 soft-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-[#0F2937] text-lg">
          Edit Profil Wilayah, Visi Misi & Peta
        </h3>
        <form onSubmit={saveProfil} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prf-tipologi" className="field-label">
                Tipologi RT
              </label>
              <input
                id="prf-tipologi"
                value={profil.tipologi}
                onChange={(e) =>
                  setProfil({ ...profil, tipologi: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prf-telp" className="field-label">
                No. Telepon Sekretariat
              </label>
              <input
                id="prf-telp"
                value={profil.notelepon}
                onChange={(e) =>
                  setProfil({ ...profil, notelepon: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="prf-visi" className="field-label">
              Visi RT
            </label>
            <textarea
              id="prf-visi"
              rows={2}
              value={profil.visi}
              onChange={(e) => setProfil({ ...profil, visi: e.target.value })}
              className="input-field py-2"
            />
          </div>
          <div>
            <label htmlFor="prf-misi" className="field-label">
              Misi RT
            </label>
            <textarea
              id="prf-misi"
              rows={4}
              value={profil.misi}
              onChange={(e) => setProfil({ ...profil, misi: e.target.value })}
              className="input-field py-2"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prf-utara" className="field-label">
                Batas Utara
              </label>
              <input
                id="prf-utara"
                value={profil.batasutara}
                onChange={(e) =>
                  setProfil({ ...profil, batasutara: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prf-selatan" className="field-label">
                Batas Selatan
              </label>
              <input
                id="prf-selatan"
                value={profil.batasselatan}
                onChange={(e) =>
                  setProfil({ ...profil, batasselatan: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prf-timur" className="field-label">
                Batas Timur
              </label>
              <input
                id="prf-timur"
                value={profil.batastimur}
                onChange={(e) =>
                  setProfil({ ...profil, batastimur: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="prf-barat" className="field-label">
                Batas Barat
              </label>
              <input
                id="prf-barat"
                value={profil.batasbarat}
                onChange={(e) =>
                  setProfil({ ...profil, batasbarat: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 min-h-[42px] px-6 py-2.5 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white text-sm font-semibold transition"
          >
            <Save className="w-4 h-4" aria-hidden="true" /> Simpan Perubahan Profil
          </button>
        </form>
      </div>

      <div className="xl:col-span-5 space-y-6">
        <div className="soft-card rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-[#0F2937]">
            Struktur Organisasi / Pengurus RT
          </h3>
          <form onSubmit={addPengurus} className="space-y-3">
            <div>
              <label htmlFor="pgr-nama" className="field-label">
                Nama Pengurus *
              </label>
              <input
                id="pgr-nama"
                required
                value={newPengurus.nama}
                onChange={(e) =>
                  setNewPengurus({ ...newPengurus, nama: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="pgr-jabatan" className="field-label">
                  Jabatan *
                </label>
                <input
                  id="pgr-jabatan"
                  required
                  value={newPengurus.jabatan}
                  onChange={(e) =>
                    setNewPengurus({ ...newPengurus, jabatan: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="pgr-hp" className="field-label">
                  No. HP
                </label>
                <input
                  id="pgr-hp"
                  value={newPengurus.notelepon}
                  onChange={(e) =>
                    setNewPengurus({
                      ...newPengurus,
                      notelepon: e.target.value,
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label htmlFor="pgr-bidang" className="field-label">
                Bidang Tugas
              </label>
              <input
                id="pgr-bidang"
                value={newPengurus.bidang}
                onChange={(e) =>
                  setNewPengurus({ ...newPengurus, bidang: e.target.value })
                }
                className="input-field"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] py-2 rounded-full bg-[#0F2937] hover:bg-slate-800 text-white text-xs font-bold transition"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah Pengurus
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
                  aria-label={`Hapus ${p.nama}`}
                  onClick={async () => {
                    await fetch(`/api/pengurus/${p.id}`, { method: "DELETE" });
                    invalidateCache("/api/profil");
                    await loadData();
                  }}
                  className="text-rose-600 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="soft-card rounded-2xl p-6 space-y-3">
          <h3 className="font-bold text-[#0F2937] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#0E909C]" aria-hidden="true" /> Ubah
            Password Admin
          </h3>
          <form onSubmit={changePassword} className="space-y-3">
            <div>
              <label htmlFor="pwd-old" className="field-label">
                Password Lama
              </label>
              <input
                id="pwd-old"
                required
                type="password"
                autoComplete="current-password"
                value={pwdForm.oldPassword}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, oldPassword: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="pwd-new" className="field-label">
                Password Baru (min. 6 karakter)
              </label>
              <input
                id="pwd-new"
                required
                type="password"
                autoComplete="new-password"
                value={pwdForm.newPassword}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, newPassword: e.target.value })
                }
                className="input-field"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[40px] py-2 rounded-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition"
            >
              Perbarui Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
