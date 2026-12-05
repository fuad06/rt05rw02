import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aspirasi } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const search = sanitizeText(searchParams.get("search") || "", 100);
    const kategori = sanitizeText(searchParams.get("kategori") || "", 50);
    const status = sanitizeText(searchParams.get("status") || "", 30);
    const bulanParam = searchParams.get("bulan");
    const tahunParam = searchParams.get("tahun");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(aspirasi.judul, pattern),
          ilike(aspirasi.isi, pattern),
          ilike(aspirasi.namapengirim, pattern),
          ilike(aspirasi.kodeaspirasi, pattern)
        )
      );
    }
    if (kategori && kategori !== "Semua") {
      conditions.push(eq(aspirasi.kategori, kategori));
    }
    if (status && status !== "Semua") {
      conditions.push(eq(aspirasi.status, status));
    }
    if (bulanParam && Number(bulanParam) > 0) {
      conditions.push(eq(aspirasi.bulan, Number(bulanParam)));
    }
    if (tahunParam && Number(tahunParam) > 0) {
      conditions.push(eq(aspirasi.tahun, Number(tahunParam)));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows, summaryRows] = await Promise.all([
      db
        .select()
        .from(aspirasi)
        .where(whereClause)
        .orderBy(desc(aspirasi.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(aspirasi)
        .where(whereClause),
      db
        .select({
          kategori: aspirasi.kategori,
          status: aspirasi.status,
        })
        .from(aspirasi)
        .where(whereClause),
    ]);

    const rekap = {
      total: summaryRows.length,
      saran: summaryRows.filter((r) => r.kategori === "Saran").length,
      pengaduan: summaryRows.filter((r) => r.kategori === "Pengaduan").length,
      ide: summaryRows.filter((r) => r.kategori === "Ide Pembangunan").length,
      baru: summaryRows.filter((r) => r.status === "Baru").length,
      ditinjau: summaryRows.filter((r) => r.status === "Ditinjau").length,
      selesai: summaryRows.filter((r) => r.status === "Selesai").length,
    };

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
      rekap,
    });
  } catch (err) {
    console.error("GET /api/aspirasi error:", err);
    return NextResponse.json(
      { error: "Gagal memuat aspirasi warga." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { yearNum, monthNum, dateIso } = getJakartaNowParts();

    const judul = sanitizeText(body?.judul, 200);
    const isi = sanitizeText(body?.isi, 3000);
    if (!judul || !isi) {
      return NextResponse.json(
        { error: "Judul dan isi aspirasi/saran wajib diisi." },
        { status: 400 }
      );
    }

    const kodeaspirasi = await generateMonthlyCode(
      aspirasi,
      aspirasi.kodeaspirasi,
      "ASP"
    );

    const [created] = await db
      .insert(aspirasi)
      .values({
        kodeaspirasi,
        namapengirim: sanitizeText(body?.namapengirim, 120) || "Warga RT 05",
        kategori: sanitizeText(body?.kategori, 50) || "Saran",
        judul,
        isi,
        status: "Baru",
        tanggapanadmin: "",
        bulan: monthNum,
        tahun: yearNum,
        tanggal: dateIso,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/aspirasi error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim aspirasi." },
      { status: 500 }
    );
  }
}
