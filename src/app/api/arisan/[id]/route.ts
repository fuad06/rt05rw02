import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { arisan } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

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
    await db.delete(arisan).where(eq(arisan.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/arisan/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus riwayat arisan." },
      { status: 500 }
    );
  }
}
