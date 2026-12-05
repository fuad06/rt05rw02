"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  FileCheck2,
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

const ADMIN_TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: "warga", label: "Data Warga & HP", icon: Users },
  { id: "arisan", label: "Kocok Arisan", icon: Shuffle },
  { id: "kas", label: "Bank Data Kas", icon: Landmark },
  { id: "iuran", label: "Iuran Warga", icon: Wallet },
  { id: "surat", label: "Surat Online", icon: FileCheck2 },
  { id: "aspirasi", label: "Aspirasi & Regulasi", icon: MessageSquareHeart },
  { id: "publikasi", label: "Berita, Agenda, Galeri", icon: Newspaper },
  { id: "profil", label: "Profil, Pengurus & Akun", icon: Building2 },
];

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
      <div className="bg-gradient-to-b from-[#EFF9FB] to-white py-8 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0E909C] text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E909C]">
                Dashboard Pengurus RT 05 RW 02
              </span>
              <h1 className="text-2xl font-extrabold text-[#0F2937]">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold self-start sm:self-auto transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Admin</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6 flex flex-wrap gap-2">
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition ${
                  active
                    ? "bg-[#0E909C] text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-[#0E909C]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === "warga" && <AdminWargaTab />}
        {activeTab === "arisan" && <AdminArisanTab />}
        {activeTab === "kas" && <AdminKasTab />}
        {activeTab === "iuran" && <AdminIuranTab />}
        {activeTab === "surat" && <AdminSuratTab />}
        {activeTab === "aspirasi" && <AdminAspirasiRegulasiTab />}
        {activeTab === "publikasi" && <AdminPublikasiTab />}
        {activeTab === "profil" && <AdminProfilPengurusTab />}
      </div>
    </PortalShell>
  );
}
