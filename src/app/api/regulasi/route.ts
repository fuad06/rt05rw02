import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { regulasi } from "@/db/schema";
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
    const jenis = sanitizeText(searchParams.get("jenis") || "", 60);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 15)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(regulasi.judul, pattern),
          ilike(regulasi.nomordokumen, pattern),
          ilike(regulasi.ringkasan, pattern)
        )
      );
    }
    if (jenis && jenis !== "Semua") {
      conditions.push(eq(regulasi.jenis, jenis));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(regulasi)
        .where(whereClause)
        .orderBy(desc(regulasi.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(regulasi)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/regulasi error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil dokumen regulasi." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { year } = getJakartaNowParts();
    const judul = sanitizeText(body?.judul, 250);
    const nomordokumen = sanitizeText(body?.nomordokumen, 80);
    if (!judul || !nomordokumen) {
      return NextResponse.json(
        { error: "Judul dan nomor dokumen wajib diisi." },
        { status: 400 }
      );
    }

    const koderegulasi = await generateMonthlyCode(
      regulasi,
      regulasi.koderegulasi,
      "REG"
    );

    const [created] = await db
      .insert(regulasi)
      .values({
        koderegulasi,
        jenis: sanitizeText(body?.jenis, 60) || "Peraturan RT",
        nomordokumen,
        judul,
        tahun: sanitizeText(body?.tahun, 10) || year,
        ringkasan: sanitizeText(body?.ringkasan, 2000) || "-",
        fileurl: sanitizeText(body?.fileurl, 500000),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/regulasi error:", err);
    return NextResponse.json(
      { error: "Gagal menambah dokumen regulasi." },
      { status: 500 }
    );
  }
}
