import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pengurus } from "@/db/schema";
import { asc } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { sanitizeText, toPositiveInt } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const items = await db
      .select()
      .from(pengurus)
      .orderBy(asc(pengurus.urutan), asc(pengurus.id));
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/pengurus error:", err);
    return NextResponse.json(
      { error: "Gagal memuat struktur pengurus." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const nama = sanitizeText(body?.nama, 120);
    const jabatan = sanitizeText(body?.jabatan, 100);
    if (!nama || !jabatan) {
      return NextResponse.json(
        { error: "Nama dan jabatan pengurus wajib diisi." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(pengurus)
      .values({
        nama,
        jabatan,
        bidang: sanitizeText(body?.bidang, 150) || "-",
        notelepon: sanitizeText(body?.notelepon, 40) || "-",
        periode: sanitizeText(body?.periode, 40) || "2024 - 2027",
        urutan: toPositiveInt(body?.urutan, 1) || 1,
        fotourl: sanitizeText(body?.fotourl, 500000),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/pengurus error:", err);
    return NextResponse.json(
      { error: "Gagal menambah data pengurus." },
      { status: 500 }
    );
  }
}
