import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { warga } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const search = sanitizeText(searchParams.get("search") || "", 100);
    const gender = sanitizeText(searchParams.get("gender") || "", 30);
    const hunian = sanitizeText(searchParams.get("hunian") || "", 30);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 15)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(warga.namalengkap, pattern),
          ilike(warga.kodewarga, pattern),
          ilike(warga.nik, pattern),
          ilike(warga.nokk, pattern),
          ilike(warga.nohp, pattern),
          ilike(warga.alamatblok, pattern)
        )
      );
    }
    if (gender && gender !== "Semua") {
      conditions.push(eq(warga.jeniskelamin, gender));
    }
    if (hunian && hunian !== "Semua") {
      conditions.push(eq(warga.statushunian, hunian));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(warga)
        .where(whereClause)
        .orderBy(desc(warga.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(warga)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/warga error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data warga." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const namalengkap = sanitizeText(body?.namalengkap, 120);
    const nik = sanitizeText(body?.nik, 30);
    const nokk = sanitizeText(body?.nokk, 30);
    const jeniskelamin =
      body?.jeniskelamin === "Perempuan" ? "Perempuan" : "Laki-laki";
    const nohp = sanitizeText(body?.nohp, 30);
    const alamatblok = sanitizeText(body?.alamatblok, 120);
    const statushunian =
      body?.statushunian === "Kontrak" ? "Kontrak" : "Tetap";

    if (!namalengkap || !alamatblok) {
      return NextResponse.json(
        { error: "Nama lengkap dan nomor rumah wajib diisi." },
        { status: 400 }
      );
    }

    const kodewarga = await generateMonthlyCode(warga, warga.kodewarga, "WRG");

    const [created] = await db
      .insert(warga)
      .values({
        kodewarga,
        nik: nik || "-",
        nokk: nokk || "-",
        namalengkap,
        jeniskelamin,
        nohp: nohp || "-",
        alamatblok,
        statushunian,
        pesertaarisan: body?.pesertaarisan !== false,
        statusaktif: body?.statusaktif !== false,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/warga error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data warga baru." },
      { status: 500 }
    );
  }
}
