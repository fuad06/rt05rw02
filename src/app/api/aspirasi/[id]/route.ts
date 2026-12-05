import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aspirasi } from "@/db/schema";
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
    const allowedStatus = ["Baru", "Ditinjau", "Selesai"];
    const status = allowedStatus.includes(body?.status) ? body.status : "Ditinjau";

    const [updated] = await db
      .update(aspirasi)
      .set({
        status,
        tanggapanadmin: sanitizeText(body?.tanggapanadmin, 2000),
      })
      .where(eq(aspirasi.id, numId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Aspirasi tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/aspirasi/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui tanggapan aspirasi." },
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
    await db.delete(aspirasi).where(eq(aspirasi.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/aspirasi/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus aspirasi." },
      { status: 500 }
    );
  }
}
