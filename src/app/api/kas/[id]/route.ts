import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { kasrt } from "@/db/schema";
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
    const nominal = toPositiveInt(body?.nominal, 0);
    const uraian = sanitizeText(body?.uraian, 300);
    const kategori = sanitizeText(body?.kategori, 80);
    if (!uraian || !kategori || nominal <= 0) {
      return NextResponse.json(
        { error: "Kategori, uraian, dan nominal wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(kasrt)
      .set({
        tanggal: sanitizeText(body?.tanggal, 20),
        jenis: body?.jenis === "Pengeluaran" ? "Pengeluaran" : "Pemasukan",
        kategori,
        uraian,
        anggaranrencana: toPositiveInt(body?.anggaranrencana, nominal),
        nominal,
        lampiranurl: sanitizeText(body?.lampiranurl, 500000),
      })
      .where(eq(kasrt.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Transaksi kas tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/kas/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah transaksi kas." },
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
    await db.delete(kasrt).where(eq(kasrt.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/kas/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus transaksi kas." },
      { status: 500 }
    );
  }
}
