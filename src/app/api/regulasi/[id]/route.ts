import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { regulasi } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { sanitizeText } from "@/lib/format";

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
    const judul = sanitizeText(body?.judul, 250);
    const nomordokumen = sanitizeText(body?.nomordokumen, 80);
    if (!judul || !nomordokumen) {
      return NextResponse.json(
        { error: "Judul dan nomor dokumen wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(regulasi)
      .set({
        jenis: sanitizeText(body?.jenis, 60) || "Peraturan RT",
        nomordokumen,
        judul,
        tahun: sanitizeText(body?.tahun, 10),
        ringkasan: sanitizeText(body?.ringkasan, 2000) || "-",
        fileurl: sanitizeText(body?.fileurl, 500000),
      })
      .where(eq(regulasi.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/regulasi/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah dokumen regulasi." },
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
    await db.delete(regulasi).where(eq(regulasi.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/regulasi/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus dokumen regulasi." },
      { status: 500 }
    );
  }
}
