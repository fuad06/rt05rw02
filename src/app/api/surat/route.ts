import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { surat } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const session = await getAdminSession();
    const { searchParams } = new URL(req.url);
    const kode = sanitizeText(searchParams.get("kode") || "", 40).toUpperCase();

    if (kode) {
      const found = await db
        .select()
        .from(surat)
        .where(eq(surat.kodetiket, kode))
        .limit(1);
      return NextResponse.json({ item: found[0] || null });
    }

    if (!session) {
      const allStats = await db
        .select({ status: surat.status })
        .from(surat);
      const summary = {
        total: allStats.length,
        menunggu: allStats.filter((s) => s.status === "Menunggu").length,
        diproses: allStats.filter((s) => s.status === "Diproses").length,
        disetujui: allStats.filter((s) => s.status === "Disetujui").length,
      };
      return NextResponse.json({ items: [], total: 0, summary });
    }

    const search = sanitizeText(searchParams.get("search") || "", 100);
    const status = sanitizeText(searchParams.get("status") || "", 30);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 15)));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(surat.kodetiket, pattern),
          ilike(surat.namapemohon, pattern),
          ilike(surat.nomorsurat, pattern),
          ilike(surat.jenissurat, pattern)
        )
      );
    }
    if (status && status !== "Semua") {
      conditions.push(eq(surat.status, status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [items, countRows] = await Promise.all([
      db
        .select()
        .from(surat)
        .where(whereClause)
        .orderBy(desc(surat.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(surat)
        .where(whereClause),
    ]);

    return NextResponse.json({
      items,
      total: countRows[0]?.count || 0,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/surat error:", err);
    return NextResponse.json(
      { error: "Gagal memuat layanan surat." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { dateIso } = getJakartaNowParts();

    const jenissurat = sanitizeText(body?.jenissurat, 120);
    const namapemohon = sanitizeText(body?.namapemohon, 120);
    const nik = sanitizeText(body?.nik, 30);
    const nokk = sanitizeText(body?.nokk, 30);
    const tempatlahir = sanitizeText(body?.tempatlahir, 80);
    const tanggallahir = sanitizeText(body?.tanggallahir, 20);
    const jeniskelamin =
      body?.jeniskelamin === "Perempuan" ? "Perempuan" : "Laki-laki";
    const pekerjaan = sanitizeText(body?.pekerjaan, 80);
    const alamat = sanitizeText(body?.alamat, 250);
    const keperluan = sanitizeText(body?.keperluan, 300);
    const nohp = sanitizeText(body?.nohp, 30);

    if (!jenissurat || !namapemohon || !nik || !alamat || !keperluan) {
      return NextResponse.json(
        {
          error:
            "Jenis surat, nama pemohon, NIK, alamat, dan keperluan wajib diisi.",
        },
        { status: 400 }
      );
    }

    const kodetiket = await generateMonthlyCode(surat, surat.kodetiket, "SRT");

    const [created] = await db
      .insert(surat)
      .values({
        kodetiket,
        nomorsurat: "",
        jenissurat,
        namapemohon,
        nik,
        nokk: nokk || "-",
        tempatlahir: tempatlahir || "-",
        tanggallahir: tanggallahir || "-",
        jeniskelamin,
        pekerjaan: pekerjaan || "-",
        alamat,
        keperluan,
        nohp: nohp || "-",
        status: "Menunggu",
        catatanadmin: "",
        tanggalpengajuan: dateIso,
        tanggaldisetujui: "",
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/surat error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan surat." },
      { status: 500 }
    );
  }
}
