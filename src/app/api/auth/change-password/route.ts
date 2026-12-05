import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminusers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const oldPassword =
      typeof body?.oldPassword === "string" ? body.oldPassword : "";
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password baru minimal 6 karakter." },
        { status: 400 }
      );
    }

    const found = await db
      .select()
      .from(adminusers)
      .where(eq(adminusers.id, session.id))
      .limit(1);

    if (
      found.length === 0 ||
      !verifyPassword(oldPassword, found[0].passwordhash)
    ) {
      return NextResponse.json(
        { error: "Password lama tidak sesuai." },
        { status: 400 }
      );
    }

    await db
      .update(adminusers)
      .set({ passwordhash: hashPassword(newPassword) })
      .where(eq(adminusers.id, session.id));

    return NextResponse.json({
      ok: true,
      message: "Password Admin berhasil diperbarui.",
    });
  } catch (err) {
    console.error("Change password error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui password." },
      { status: 500 }
    );
  }
}
