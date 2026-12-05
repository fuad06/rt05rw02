import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminusers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { setAdminCookie, signSessionToken, verifyPassword } from "@/lib/auth";
import { sanitizeText } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const username = sanitizeText(body?.username, 60).toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const found = await db
      .select()
      .from(adminusers)
      .where(eq(adminusers.username, username))
      .limit(1);

    if (found.length === 0 || !verifyPassword(password, found[0].passwordhash)) {
      return NextResponse.json(
        { error: "Username atau password tidak sesuai." },
        { status: 401 }
      );
    }

    const user = found[0];
    const token = signSessionToken({
      id: user.id,
      username: user.username,
      nama: user.nama,
      jabatan: user.jabatan,
    });
    await setAdminCookie(token);

    return NextResponse.json({
      ok: true,
      admin: {
        id: user.id,
        username: user.username,
        nama: user.nama,
        jabatan: user.jabatan,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
