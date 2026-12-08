"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  FileCheck2,
  Home as HomeIcon,
  Landmark,
  LogOut,
  MessageSquareHeart,
  Newspaper,
  ShieldCheck,
  Shuffle,
  Users,
  Wallet,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useToast } from "@/components/ToastProvider";
import { formatRupiah } from "@/lib/format";
import {
  AdminArisanTab,
  AdminWargaTab,
} from "@/components/admin/AdminWargaArisan";
import {
  AdminIuranTab,
  AdminKasTab,
} from "@/components/admin/AdminKeuangan";
import {
  AdminAspirasiRegulasiTab,
  AdminSuratTab,
} from "@/components/admin/AdminLayanan";
import {
  AdminProfilPengurusTab,
  AdminPublikasiTab,
} from "@/components/admin/AdminPublikasiProfil";

type AdminTab =
  | "warga"
  | "arisan"
  | "kas"
  | "iuran"
  | "surat"
  | "aspirasi"
  | "publikasi"
  | "profil";

const ADMIN_GROUPS: {
  group: string;
  items: { id: AdminTab; label: string; icon: React.ElementType }[];
}[] = [
  {
    group: "Kependudukan & Undian",
    items: [
      { id: "warga", label: "Data Warga & HP", icon: Users },
      { id: "arisan", label: "Kocok Arisan", icon: Shuffle },
    ],
  },
  {
    group: "Keuangan RT",
    items: [
      { id: "kas", label: "Bank Data Kas", icon: Landmark },
      { id: "iuran", label: "Iuran Warga", icon: Wallet },
    ],
  },
  {
    group: "Layanan & Publikasi",
    items: [
      { id: "surat", label: "Surat Online", icon: FileCheck2 },
      { id: "aspirasi", label: "Aspirasi & Regulasi", icon: MessageSquareHeart },
      { id: "publikasi", label: "Berita, Agenda, Galeri", icon: Newspaper },
    ],
  },
  {
    group: "Pengaturan",
    items: [
      { id: "profil", label: "Profil, Pengurus & Akun", icon: Building2 },
    ],
  },
];

const FLAT_TABS = ADMIN_GROUPS.flatMap((g) => g.items);

export default function AdminDashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [admin, setAdmin] = useState<{
    nama: string;
    jabatan: string;
    username: string;
  } | null>(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>("warga");
  const [kpi, setKpi] = useState<{
    totalWarga: number;
    totalKK: number;
    saldoKas: number;
    agendaMendatang: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data?.admin) {
          router.replace("/login");
        } else {
          setAdmin(data.admin);
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setChecking(false));

    fetch("/api/home", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.metrics) setKpi(d.metrics);
      })
      .catch(() => {});
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    showToast("Berhasil keluar dari sesi Admin.", "info");
    router.push("/login");
    router.refresh();
  };

  if (checking || !admin) {
    return (
      <PortalShell>
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
          Memverifikasi sesi pengurus RT...
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell>
      {/* Compact Admin Header & KPI Strip */}
      <div className="bg-gradient-to-b from-[#EEF9FB] to-white py-6 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0E909C] to-[#0F2937] text-white flex items-center justify-center shadow-sm shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E909C]">
                  Dashboard Pengurus RT 05 RW 02
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F2937]">
                  Halo, {admin.nama}
                </h1>
                <p className="text-xs text-slate-500">
                  {admin.jabatan} (@{admin.username})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold self-start sm:self-auto transition"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar Admin</span>
            </button>
          </div>

          {/* 4-Column Quick KPI Strip */}
          {kpi && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center gap-3">
                <Users className="w-5 h-5 text-[#0E909C] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-base font-extrabold text-[#0F2937] tabular-nums">
                    {kpi.totalWarga}
                  </div>
                  <div className="text-[11px] text-slate-500">Total Warga</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center gap-3">
                <HomeIcon className="w-5 h-5 text-[#0E909C] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-base font-extrabold text-[#0F2937] tabular-nums">
                    {kpi.totalKK}
                  </div>
                  <div className="text-[11px] text-slate-500">Kepala Keluarga</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center gap-3">
                <Landmark className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F2937] truncate tabular-nums">
                    {formatRupiah(kpi.saldoKas)}
                  </div>
                  <div className="text-[11px] text-slate-500">Saldo Kas RT</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 flex items-center gap-3">
                <CalendarDays className="w-5 h-5 text-violet-600 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-base font-extrabold text-[#0F2937] tabular-nums">
                    {kpi.agendaMendatang}
                  </div>
                  <div className="text-[11px] text-slate-500">Agenda Aktif</div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile/Tablet Horizontal Scrollable Pill Tabs */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
            {FLAT_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    active
                      ? "bg-[#0E909C] text-white shadow-xs"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Admin App Shell: Left Sidebar (Desktop) + Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 soft-card rounded-2xl p-4 space-y-5">
          {ADMIN_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1.5">
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {grp.group}
              </div>
              {grp.items.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`w-full flex items-center gap-2.5 min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-semibold text-left transition ${
                      active
                        ? "bg-[#E8F7F9] text-[#0E909C] shadow-2xs"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#0F2937]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        <section className="lg:col-span-9 min-w-0">
          {activeTab === "warga" && <AdminWargaTab />}
          {activeTab === "arisan" && <AdminArisanTab />}
          {activeTab === "kas" && <AdminKasTab />}
          {activeTab === "iuran" && <AdminIuranTab />}
          {activeTab === "surat" && <AdminSuratTab />}
          {activeTab === "aspirasi" && <AdminAspirasiRegulasiTab />}
          {activeTab === "publikasi" && <AdminPublikasiTab />}
          {activeTab === "profil" && <AdminProfilPengurusTab />}
        </section>
      </div>
    </PortalShell>
  );
}
