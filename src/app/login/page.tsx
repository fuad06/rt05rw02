"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useToast } from "@/components/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Login gagal.");
      }
      showToast(`Selamat datang, ${data.admin.nama}!`, "success");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Username atau password salah.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalShell>
      <div className="min-h-[75vh] bg-gradient-to-b from-[#EFF9FB] to-white flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(15,41,55,0.12)] border border-slate-100 p-7 sm:p-9 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#0E909C] to-[#0F2937] text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F2937]">
              Login Pengurus Admin
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Akses khusus Pengurus RT 05 RW 02 Desa Ajibarang Kulon untuk
              mengelola warga, kas, kocok arisan, surat & publikasi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Username Admin
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  required
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E909C] focus:ring-2 focus:ring-[#0E909C]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E909C] focus:ring-2 focus:ring-[#0E909C]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#0E909C] hover:bg-[#0B7480] text-white font-bold text-sm shadow-md shadow-cyan-900/10 disabled:opacity-60 transition"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Dashboard Admin"}
            </button>
          </form>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0E909C]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda Warga</span>
            </Link>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
