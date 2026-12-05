import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { galeri } from "@/db/schema";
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
    const tipe = sanitizeText(searchParams.get("tipe") || "", 30);
    const kategori = sanitizeText(searchParams.get("kategori") || "", 60);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(ilike(galeri.judul, pattern), ilike(galeri.deskripsi, pattern))
      );
    }
    if (tipe && tipe !== "Semua") {
      conditions.push(eq(galeri.tipe, tipe));
    }
    if (kategori && kategori !== "Semua") {
      conditions.push(eq(galeri.kategori, kategori));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(galeri)
        .where(whereClause)
        .orderBy(desc(galeri.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(galeri)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/galeri error:", err);
    return NextResponse.json(
      { error: "Gagal memuat galeri foto dan video." },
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
    const mediaurl = sanitizeText(body?.mediaurl, 1500000);
    if (!judul || !mediaurl) {
      return NextResponse.json(
        { error: "Judul dan URL/file foto atau video wajib diisi." },
        { status: 400 }
      );
    }

    const kodegaleri = await generateMonthlyCode(
      galeri,
      galeri.kodegaleri,
      "GLR"
    );

    const [created] = await db
      .insert(galeri)
      .values({
        kodegaleri,
        judul,
        tipe: body?.tipe === "Video" ? "Video" : "Foto",
        mediaurl,
        kategori: sanitizeText(body?.kategori, 60) || "Kegiatan Warga",
        tanggal: sanitizeText(body?.tanggal, 20) || dateIso,
        deskripsi: sanitizeText(body?.deskripsi, 1000),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/galeri error:", err);
    return NextResponse.json(
      { error: "Gagal menambah item galeri." },
      { status: 500 }
    );
  }
}
