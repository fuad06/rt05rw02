import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agenda } from "@/db/schema";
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
    const judul = sanitizeText(body?.judul, 200);
    const lokasi = sanitizeText(body?.lokasi, 200);
    if (!judul || !lokasi) {
      return NextResponse.json(
        { error: "Judul dan lokasi wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(agenda)
      .set({
        judul,
        kategori: sanitizeText(body?.kategori, 50) || "Rapat RT",
        tanggal: sanitizeText(body?.tanggal, 20),
        waktu: sanitizeText(body?.waktu, 50) || "19:30 WIB",
        lokasi,
        deskripsi: sanitizeText(body?.deskripsi, 2000) || "-",
        status: sanitizeText(body?.status, 30) || "Mendatang",
      })
      .where(eq(agenda.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Agenda tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/agenda/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah agenda." },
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
    await db.delete(agenda).where(eq(agenda.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/agenda/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus agenda." },
      { status: 500 }
    );
  }
}
