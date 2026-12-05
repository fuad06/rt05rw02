import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { kasrt } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText, toPositiveInt } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const search = sanitizeText(searchParams.get("search") || "", 100);
    const jenis = sanitizeText(searchParams.get("jenis") || "", 30);
    const kategori = sanitizeText(searchParams.get("kategori") || "", 60);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 15)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(kasrt.uraian, pattern),
          ilike(kasrt.kodekas, pattern),
          ilike(kasrt.kategori, pattern)
        )
      );
    }
    if (jenis && jenis !== "Semua") {
      conditions.push(eq(kasrt.jenis, jenis));
    }
    if (kategori && kategori !== "Semua") {
      conditions.push(eq(kasrt.kategori, kategori));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows, allKas] = await Promise.all([
      db
        .select()
        .from(kasrt)
        .where(whereClause)
        .orderBy(desc(kasrt.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(kasrt)
        .where(whereClause),
      db.select().from(kasrt),
    ]);

    let totalPemasukan = 0;
    let totalPengeluaran = 0;
    let totalAnggaranPemasukan = 0;
    let totalAnggaranPengeluaran = 0;
    const kategoriMap: Record<
      string,
      { kategori: string; jenis: string; anggaran: number; realisasi: number }
    > = {};

    for (const row of allKas) {
      if (row.jenis === "Pemasukan") {
        totalPemasukan += row.nominal;
        totalAnggaranPemasukan += row.anggaranrencana;
      } else {
        totalPengeluaran += row.nominal;
        totalAnggaranPengeluaran += row.anggaranrencana;
      }
      const key = `${row.jenis}::${row.kategori}`;
      if (!kategoriMap[key]) {
        kategoriMap[key] = {
          kategori: row.kategori,
          jenis: row.jenis,
          anggaran: 0,
          realisasi: 0,
        };
      }
      kategoriMap[key].anggaran += row.anggaranrencana;
      kategoriMap[key].realisasi += row.nominal;
    }

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
      summary: {
        totalPemasukan,
        totalPengeluaran,
        saldoKas: totalPemasukan - totalPengeluaran,
        totalAnggaranPemasukan,
        totalAnggaranPengeluaran,
        rekapKategori: Object.values(kategoriMap),
      },
    });
  } catch (err) {
    console.error("GET /api/kas error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data kas RT." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { dateIso } = getJakartaNowParts();
    const jenis =
      body?.jenis === "Pengeluaran" ? "Pengeluaran" : "Pemasukan";
    const kategori = sanitizeText(body?.kategori, 80);
    const uraian = sanitizeText(body?.uraian, 300);
    const nominal = toPositiveInt(body?.nominal, 0);
    const anggaranrencana = toPositiveInt(body?.anggaranrencana, nominal);
    const tanggal = sanitizeText(body?.tanggal, 20) || dateIso;
    const lampiranurl = sanitizeText(body?.lampiranurl, 500000);

    if (!kategori || !uraian || nominal <= 0) {
      return NextResponse.json(
        { error: "Kategori, uraian, dan nominal (> 0) wajib diisi." },
        { status: 400 }
      );
    }

    const kodekas = await generateMonthlyCode(kasrt, kasrt.kodekas, "KAS");

    const [created] = await db
      .insert(kasrt)
      .values({
        kodekas,
        tanggal,
        jenis,
        kategori,
        uraian,
        anggaranrencana,
        nominal,
        lampiranurl,
        sumberref: sanitizeText(body?.sumberref, 60) || "MANUAL",
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/kas error:", err);
    return NextResponse.json(
      { error: "Gagal mencatat transaksi kas RT." },
      { status: 500 }
    );
  }
}
