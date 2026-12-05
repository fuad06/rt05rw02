import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { surat } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { generateOfficialLetterNumber } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText } from "@/lib/format";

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

    const existingRows = await db
      .select()
      .from(surat)
      .where(eq(surat.id, numId))
      .limit(1);
    if (existingRows.length === 0) {
      return NextResponse.json(
        { error: "Pengajuan surat tidak ditemukan." },
        { status: 404 }
      );
    }

    const existing = existingRows[0];
    const body = await req.json();
    const { dateIso } = getJakartaNowParts();

    const allowedStatuses = ["Menunggu", "Diproses", "Disetujui", "Ditolak"];
    const nextStatus = allowedStatuses.includes(body?.status)
      ? body.status
      : existing.status;

    let nomorsurat = existing.nomorsurat;
    let tanggaldisetujui = existing.tanggaldisetujui;

    if (nextStatus === "Disetujui" && !nomorsurat) {
      nomorsurat = await generateOfficialLetterNumber(surat, surat.nomorsurat);
      tanggaldisetujui = dateIso;
    }

    const [updated] = await db
      .update(surat)
      .set({
        status: nextStatus,
        catatanadmin: sanitizeText(body?.catatanadmin, 500),
        nomorsurat,
        tanggaldisetujui,
      })
      .where(eq(surat.id, numId))
      .returning();

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/surat/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status surat." },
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
    await db.delete(surat).where(eq(surat.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/surat/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus pengajuan surat." },
      { status: 500 }
    );
  }
}
