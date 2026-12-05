import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pengurus } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { sanitizeText, toPositiveInt } from "@/lib/format";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const body = await req.json();
    const nama = sanitizeText(body?.nama, 120);
    const jabatan = sanitizeText(body?.jabatan, 100);
    if (!nama || !jabatan) {
      return NextResponse.json(
        { error: "Nama dan jabatan wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(pengurus)
      .set({
        nama,
        jabatan,
        bidang: sanitizeText(body?.bidang, 150) || "-",
        notelepon: sanitizeText(body?.notelepon, 40) || "-",
        periode: sanitizeText(body?.periode, 40) || "2024 - 2027",
        urutan: toPositiveInt(body?.urutan, 1) || 1,
        fotourl: sanitizeText(body?.fotourl, 500000),
      })
      .where(eq(pengurus.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Data pengurus tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/pengurus/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah data pengurus." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }
    await db.delete(pengurus).where(eq(pengurus.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/pengurus/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus pengurus." },
      { status: 500 }
    );
  }
}
