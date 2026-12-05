import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { iuran, kasrt, warga } from "@/db/schema";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText, toPositiveInt } from "@/lib/format";

export const dynamic = "force-dynamic";

function maskNoKK(nokk: string): string {
  if (!nokk || nokk.length < 8) return "****";
  return `${nokk.slice(0, 4)}********${nokk.slice(-4)}`;
}

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const session = await getAdminSession();
    const { yearNum, monthNum } = getJakartaNowParts();

    const { searchParams } = new URL(req.url);
    const bulan = Number(searchParams.get("bulan") || monthNum);
    const tahun = Number(searchParams.get("tahun") || yearNum);
    const status = sanitizeText(searchParams.get("status") || "", 30);
    const search = sanitizeText(searchParams.get("search") || "", 100);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));
    const offset = (page - 1) * limit;

    const conditions = [eq(iuran.bulan, bulan), eq(iuran.tahun, tahun)];
    if (status && status !== "Semua") {
      conditions.push(eq(iuran.statusbayar, status));
    }
    if (search) {
      const pattern = `%${search}%`;
      const searchCond = or(
        ilike(iuran.namawarga, pattern),
        ilike(iuran.kodeiuran, pattern)
      );
      if (searchCond) conditions.push(searchCond);
    }

    const whereClause = and(...conditions);

    const [items, countRows, allPeriodRows] = await Promise.all([
      db
        .select()
        .from(iuran)
        .where(whereClause)
        .orderBy(desc(iuran.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(iuran)
        .where(whereClause),
      db
        .select({
          statusbayar: iuran.statusbayar,
          nominal: iuran.nominal,
        })
        .from(iuran)
        .where(and(eq(iuran.bulan, bulan), eq(iuran.tahun, tahun))),
    ]);

    let totalLunas = 0;
    let totalBelumLunas = 0;
    let nominalTerkumpul = 0;
    for (const r of allPeriodRows) {
      if (r.statusbayar === "Lunas") {
        totalLunas += 1;
        nominalTerkumpul += r.nominal;
      } else {
        totalBelumLunas += 1;
      }
    }

    const safeItems = items.map((item) => ({
      ...item,
      nokk: session ? item.nokk : maskNoKK(item.nokk),
    }));

    let wargaOptions: {
      id: number;
      namalengkap: string;
      nokk: string;
      alamatblok: string;
    }[] = [];

    if (session) {
      wargaOptions = await db
        .select({
          id: warga.id,
          namalengkap: warga.namalengkap,
          nokk: warga.nokk,
          alamatblok: warga.alamatblok,
        })
        .from(warga)
        .where(eq(warga.statusaktif, true))
        .orderBy(asc(warga.namalengkap));
    }

    return NextResponse.json({
      items: safeItems,
      total: countRows[0]?.count || 0,
      page,
      limit,
      bulan,
      tahun,
      summary: {
        totalLunas,
        totalBelumLunas,
        nominalTerkumpul,
      },
      wargaOptions,
    });
  } catch (err) {
    console.error("GET /api/iuran error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data iuran warga." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { yearNum, monthNum, dateIso } = getJakartaNowParts();

    const wargaid = body?.wargaid ? Number(body.wargaid) : null;
    let namawarga = sanitizeText(body?.namawarga, 120);
    let nokk = sanitizeText(body?.nokk, 30);

    if (wargaid) {
      const foundWarga = await db
        .select()
        .from(warga)
        .where(eq(warga.id, wargaid))
        .limit(1);
      if (foundWarga.length > 0) {
        namawarga = foundWarga[0].namalengkap;
        nokk = foundWarga[0].nokk;
      }
    }

    if (!namawarga) {
      return NextResponse.json(
        { error: "Nama warga wajib dipilih atau diisi." },
        { status: 400 }
      );
    }

    const bulan = Number(body?.bulan || monthNum);
    const tahun = Number(body?.tahun || yearNum);
    const nominal = toPositiveInt(body?.nominal, 25000) || 25000;
    const statusbayar =
      body?.statusbayar === "Lunas" ? "Lunas" : "Belum Lunas";

    const kodeiuran = await generateMonthlyCode(
      iuran,
      iuran.kodeiuran,
      "IUR"
    );

    let kasref = "";
    let tanggalbayar = "";

    if (statusbayar === "Lunas") {
      tanggalbayar = sanitizeText(body?.tanggalbayar, 20) || dateIso;
      const kodekas = await generateMonthlyCode(kasrt, kasrt.kodekas, "KAS");
      await db.insert(kasrt).values({
        kodekas,
        tanggal: tanggalbayar,
        jenis: "Pemasukan",
        kategori: "Iuran Kas Warga",
        uraian: `Iuran kas bulanan ${namawarga} (${bulan}/${tahun})`,
        anggaranrencana: nominal,
        nominal,
        sumberref: kodeiuran,
      });
      kasref = kodekas;
    }

    const [created] = await db
      .insert(iuran)
      .values({
        kodeiuran,
        wargaid: wargaid || null,
        namawarga,
        nokk: nokk || "-",
        bulan,
        tahun,
        nominal,
        statusbayar,
        tanggalbayar,
        kasref,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/iuran error:", err);
    return NextResponse.json(
      { error: "Gagal mencatat iuran warga." },
      { status: 500 }
    );
  }
}
