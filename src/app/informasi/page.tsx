"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Clock,
  Image as ImageIcon,
  MapPin,
  Newspaper,
  Search,
  Video,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { fetchWithCache } from "@/lib/client-cache";
import { formatTanggalIndo, getYouTubeEmbedUrl } from "@/lib/format";

interface BeritaItem {
  id: number;
  kodeberita: string;
  judul: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  gambarurl: string;
  penulis: string;
  tanggalterbit: string;
  penting: boolean;
}

interface AgendaItem {
  id: number;
  kodeagenda: string;
  judul: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  lokasi: string;
  deskripsi: string;
  status: string;
}

interface GaleriItem {
  id: number;
  kodegaleri: string;
  judul: string;
  tipe: string;
  mediaurl: string;
  kategori: string;
  tanggal: string;
  deskripsi: string;
}

function InformasiContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState<"berita" | "agenda" | "galeri">(
    initialTab === "agenda"
      ? "agenda"
      : initialTab === "galeri"
      ? "galeri"
      : "berita"
  );

  // Berita state
  const [beritaList, setBeritaList] = useState<BeritaItem[]>([]);
  const [beritaSearch, setBeritaSearch] = useState("");
  const [beritaKategori, setBeritaKategori] = useState("Semua");
  const [selectedBerita, setSelectedBerita] = useState<BeritaItem | null>(null);

  // Agenda state
  const [agendaList, setAgendaList] = useState<AgendaItem[]>([]);
  const [agendaKategori, setAgendaKategori] = useState("Semua");
  const [agendaStatus, setAgendaStatus] = useState("Semua");

  // Galeri state
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);
  const [galeriTipe, setGaleriTipe] = useState("Semua");
  const [selectedGaleri, setSelectedGaleri] = useState<GaleriItem | null>(null);

  useEffect(() => {
    if (
      initialTab === "berita" ||
      initialTab === "agenda" ||
      initialTab === "galeri"
    ) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadBerita = useCallback(async () => {
    const q = new URLSearchParams({
      search: beritaSearch,
      kategori: beritaKategori,
    });
    const res = await fetchWithCache<{ items: BeritaItem[] }>(
      `/api/berita?${q.toString()}`
    );
    setBeritaList(res.items || []);
  }, [beritaSearch, beritaKategori]);

  const loadAgenda = useCallback(async () => {
    const q = new URLSearchParams({
      kategori: agendaKategori,
      status: agendaStatus,
    });
    const res = await fetchWithCache<{ items: AgendaItem[] }>(
      `/api/agenda?${q.toString()}`
    );
    setAgendaList(res.items || []);
  }, [agendaKategori, agendaStatus]);

  const loadGaleri = useCallback(async () => {
    const q = new URLSearchParams({ tipe: galeriTipe });
    const res = await fetchWithCache<{ items: GaleriItem[] }>(
      `/api/galeri?${q.toString()}`
    );
    setGaleriList(res.items || []);
  }, [galeriTipe]);

  useEffect(() => {
    loadBerita();
  }, [loadBerita]);

  useEffect(() => {
    loadAgenda();
  }, [loadAgenda]);

  useEffect(() => {
    loadGaleri();
  }, [loadGaleri]);

  return (
    <PortalShell>
      <div className="bg-gradient-to-b from-[#EFF9FB] to-white py-10 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E909C]">
            Informasi & Publikasi Warga
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F2937]">
            Berita, Agenda & <span className="text-[#0E909C]">Galeri RT</span>
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
            Ikuti pengumuman resmi, jadwal kegiatan gotong royong dan rapat RT,
            serta dokumentasi foto dan video pembangunan lingkungan.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("berita")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "berita"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <Newspaper className="w-4 h-4" />
              <span>Berita & Pengumuman</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("agenda")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "agenda"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Agenda Kegiatan</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("galeri")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                tab === "galeri"
                  ? "bg-[#0E909C] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Galeri Foto & Video</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: BERITA */}
        {tab === "berita" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="search"
                  value={beritaSearch}
                  onChange={(e) => setBeritaSearch(e.target.value)}
                  placeholder="Cari berita atau pengumuman..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <select
                value={beritaKategori}
                onChange={(e) => setBeritaKategori(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Semua">Semua Kategori</option>
                <option value="Pengumuman">Pengumuman</option>
                <option value="Berita">Berita</option>
                <option value="Pembangunan">Pembangunan</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {beritaList.map((b) => (
                <article
                  key={b.id}
                  className="soft-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {b.gambarurl && (
                      <img
                        src={b.gambarurl}
                        alt={b.judul}
                        className="w-full h-44 object-cover"
                      />
                    )}
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F7F9] text-[#0E909C] font-bold">
                          {b.kategori}
                        </span>
                        <span className="text-slate-400">
                          {formatTanggalIndo(b.tanggalterbit)}
                        </span>
                      </div>
                      {b.penting && (
                        <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold uppercase">
                          Pengumuman Penting
                        </span>
                      )}
                      <h2 className="text-base font-bold text-[#0F2937] leading-snug">
                        {b.judul}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {b.ringkasan}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-50 text-xs">
                    <span className="text-slate-400">Oleh: {b.penulis}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedBerita(b)}
                      className="font-bold text-[#0E909C] hover:underline"
                    >
                      Baca Selengkapnya →
                    </button>
                  </div>
                </article>
              ))}
              {beritaList.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  Tidak ada berita atau pengumuman yang cocok.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AGENDA */}
        {tab === "agenda" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <select
                value={agendaKategori}
                onChange={(e) => setAgendaKategori(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Semua">Semua Jenis Acara</option>
                <option value="Rapat RT">Rapat RT</option>
                <option value="Kerja Bakti">Kerja Bakti</option>
                <option value="Kumpulan">Kumpulan</option>
                <option value="Hari Besar">Hari Besar</option>
              </select>
              <select
                value={agendaStatus}
                onChange={(e) => setAgendaStatus(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Semua">Semua Status</option>
                <option value="Mendatang">Mendatang</option>
                <option value="Berlangsung">Berlangsung</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {agendaList.map((a) => (
                <div key={a.id} className="soft-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E8F7F9] text-[#0E909C] text-xs font-bold">
                      {a.kategori}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        a.status === "Selesai"
                          ? "bg-slate-100 text-slate-500"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F2937]">
                    {a.judul}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {a.deskripsi}
                  </p>
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-[#0E909C]" />
                      {formatTanggalIndo(a.tanggal)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#0E909C]" />
                      {a.waktu}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#0E909C]" />
                      {a.lokasi}
                    </span>
                  </div>
                </div>
              ))}
              {agendaList.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  Belum ada agenda kegiatan untuk filter ini.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: GALERI */}
        {tab === "galeri" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {["Semua", "Foto", "Video"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGaleriTipe(t)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    galeriTipe === t
                      ? "bg-[#0F2937] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galeriList.map((g) => {
                const ytEmbed =
                  g.tipe === "Video" ? getYouTubeEmbedUrl(g.mediaurl) : null;
                return (
                  <div
                    key={g.id}
                    className="soft-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    {g.tipe === "Video" ? (
                      ytEmbed ? (
                        <div className="aspect-video bg-slate-900">
                          <iframe
                            src={ytEmbed}
                            title={g.judul}
                            className="w-full h-full"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <video
                          src={g.mediaurl}
                          controls
                          className="w-full aspect-video bg-black"
                        />
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedGaleri(g)}
                        className="block w-full text-left overflow-hidden"
                      >
                        <img
                          src={g.mediaurl}
                          alt={g.judul}
                          className="w-full h-52 object-cover hover:scale-105 transition duration-300"
                        />
                      </button>
                    )}

                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="inline-flex items-center gap-1 text-[#0E909C]">
                            {g.tipe === "Video" ? (
                              <Video className="w-3.5 h-3.5" />
                            ) : (
                              <ImageIcon className="w-3.5 h-3.5" />
                            )}
                            {g.kategori}
                          </span>
                          <span className="text-slate-400">
                            {formatTanggalIndo(g.tanggal)}
                          </span>
                        </div>
                        <h3 className="mt-1 font-bold text-sm text-[#0F2937]">
                          {g.judul}
                        </h3>
                        {g.deskripsi && (
                          <p className="mt-1 text-xs text-slate-500">
                            {g.deskripsi}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {galeriList.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  Belum ada dokumentasi galeri.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Baca Berita */}
      {selectedBerita && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-[#E8F7F9] text-[#0E909C] text-xs font-bold">
                  {selectedBerita.kategori}
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-[#0F2937]">
                  {selectedBerita.judul}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {formatTanggalIndo(selectedBerita.tanggalterbit)} • Ditulis
                  oleh {selectedBerita.penulis}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBerita(null)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedBerita.gambarurl && (
              <img
                src={selectedBerita.gambarurl}
                alt={selectedBerita.judul}
                className="w-full max-h-72 object-cover rounded-2xl"
              />
            )}
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedBerita.isi}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Foto Galeri */}
      {selectedGaleri && (
        <div
          onClick={() => setSelectedGaleri(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={selectedGaleri.mediaurl}
              alt={selectedGaleri.judul}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-[#0F2937]">
                  {selectedGaleri.judul}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedGaleri.deskripsi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGaleri(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

export default function InformasiPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Memuat informasi...</div>}>
      <InformasiContent />
    </Suspense>
  );
}
