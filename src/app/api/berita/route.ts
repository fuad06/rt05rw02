import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { berita } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const search = sanitizeText(searchParams.get("search") || "", 100);
    const kategori = sanitizeText(searchParams.get("kategori") || "", 50);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(berita.judul, pattern),
          ilike(berita.ringkasan, pattern),
          ilike(berita.isi, pattern)
        )
      );
    }
    if (kategori && kategori !== "Semua") {
      conditions.push(eq(berita.kategori, kategori));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(berita)
        .where(whereClause)
        .orderBy(desc(berita.penting), desc(berita.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(berita)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/berita error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil berita RT." },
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
    const judul = sanitizeText(body?.judul, 200);
    const isi = sanitizeText(body?.isi, 8000);
    if (!judul || !isi) {
      return NextResponse.json(
        { error: "Judul dan isi berita wajib diisi." },
        { status: 400 }
      );
    }

    const kodeberita = await generateMonthlyCode(
      berita,
      berita.kodeberita,
      "BRT"
    );

    const [created] = await db
      .insert(berita)
      .values({
        kodeberita,
        judul,
        kategori: sanitizeText(body?.kategori, 50) || "Berita",
        ringkasan: sanitizeText(body?.ringkasan, 400) || isi.slice(0, 160),
        isi,
        gambarurl: sanitizeText(body?.gambarurl, 500000),
        penulis: sanitizeText(body?.penulis, 100) || "Pengurus RT 05",
        tanggalterbit: sanitizeText(body?.tanggalterbit, 20) || dateIso,
        penting: Boolean(body?.penting),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/berita error:", err);
    return NextResponse.json(
      { error: "Gagal menerbitkan berita." },
      { status: 500 }
    );
  }
}
