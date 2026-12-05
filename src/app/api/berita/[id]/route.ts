import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { berita } from "@/db/schema";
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
    const isi = sanitizeText(body?.isi, 8000);
    if (!judul || !isi) {
      return NextResponse.json(
        { error: "Judul dan isi berita wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(berita)
      .set({
        judul,
        kategori: sanitizeText(body?.kategori, 50) || "Berita",
        ringkasan: sanitizeText(body?.ringkasan, 400) || isi.slice(0, 160),
        isi,
        gambarurl: sanitizeText(body?.gambarurl, 500000),
        penulis: sanitizeText(body?.penulis, 100) || "Pengurus RT 05",
        tanggalterbit: sanitizeText(body?.tanggalterbit, 20),
        penting: Boolean(body?.penting),
      })
      .where(eq(berita.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Berita tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/berita/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui berita." },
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
    await db.delete(berita).where(eq(berita.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/berita/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus berita." },
      { status: 500 }
    );
  }
}
