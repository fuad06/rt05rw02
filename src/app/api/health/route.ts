import { NextResponse } from "next/server";
import { db } from "@/db";
import { profilrt } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db.select({ id: profilrt.id }).from(profilrt).limit(1);
    return NextResponse.json({ ok: true, db: "connected", seeded: rows.length > 0 });
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal terhubung ke database Neon." },
      { status: 500 }
    );
  }
}
