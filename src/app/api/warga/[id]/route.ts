import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { warga } from "@/db/schema";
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
    const namalengkap = sanitizeText(body?.namalengkap, 120);
    const alamatblok = sanitizeText(body?.alamatblok, 120);
    if (!namalengkap || !alamatblok) {
      return NextResponse.json(
        { error: "Nama lengkap dan nomor rumah wajib diisi." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(warga)
      .set({
        nik: sanitizeText(body?.nik, 30) || "-",
        nokk: sanitizeText(body?.nokk, 30) || "-",
        namalengkap,
        jeniskelamin:
          body?.jeniskelamin === "Perempuan" ? "Perempuan" : "Laki-laki",
        nohp: sanitizeText(body?.nohp, 30) || "-",
        alamatblok,
        statushunian: body?.statushunian === "Kontrak" ? "Kontrak" : "Tetap",
        pesertaarisan: Boolean(body?.pesertaarisan),
        statusaktif: body?.statusaktif !== false,
      })
      .where(eq(warga.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Data warga tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/warga/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah data warga." },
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
    await db.delete(warga).where(eq(warga.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/warga/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus data warga." },
      { status: 500 }
    );
  }
}
