import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agenda } from "@/db/schema";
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
    const status = sanitizeText(searchParams.get("status") || "", 30);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(agenda.judul, pattern),
          ilike(agenda.lokasi, pattern),
          ilike(agenda.deskripsi, pattern)
        )
      );
    }
    if (kategori && kategori !== "Semua") {
      conditions.push(eq(agenda.kategori, kategori));
    }
    if (status && status !== "Semua") {
      conditions.push(eq(agenda.status, status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(agenda)
        .where(whereClause)
        .orderBy(desc(agenda.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(agenda)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/agenda error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil agenda RT." },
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
    const lokasi = sanitizeText(body?.lokasi, 200);
    if (!judul || !lokasi) {
      return NextResponse.json(
        { error: "Judul dan lokasi agenda wajib diisi." },
        { status: 400 }
      );
    }

    const kodeagenda = await generateMonthlyCode(
      agenda,
      agenda.kodeagenda,
      "AGD"
    );

    const [created] = await db
      .insert(agenda)
      .values({
        kodeagenda,
        judul,
        kategori: sanitizeText(body?.kategori, 50) || "Rapat RT",
        tanggal: sanitizeText(body?.tanggal, 20) || dateIso,
        waktu: sanitizeText(body?.waktu, 50) || "19:30 WIB",
        lokasi,
        deskripsi: sanitizeText(body?.deskripsi, 2000) || "-",
        status: sanitizeText(body?.status, 30) || "Mendatang",
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/agenda error:", err);
    return NextResponse.json(
      { error: "Gagal menambah agenda kegiatan." },
      { status: 500 }
    );
  }
}
