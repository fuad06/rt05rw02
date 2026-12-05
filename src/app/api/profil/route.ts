import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pengurus, profilrt } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";
import { sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const [profilRows, pengurusRows] = await Promise.all([
      db.select().from(profilrt).limit(1),
      db.select().from(pengurus).orderBy(asc(pengurus.urutan), asc(pengurus.id)),
    ]);

    return NextResponse.json({
      profil: profilRows[0] || null,
      pengurus: pengurusRows,
    });
  } catch (err) {
    console.error("GET /api/profil error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil profil RT." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const existing = await db.select().from(profilrt).limit(1);

    const payload = {
      namart: sanitizeText(body?.namart, 120) || "RT 05 RW 02",
      desa: sanitizeText(body?.desa, 120) || "Desa Ajibarang Kulon",
      kecamatan: sanitizeText(body?.kecamatan, 120) || "Kecamatan Ajibarang",
      kabupaten: sanitizeText(body?.kabupaten, 120) || "Kabupaten Banyumas",
      visi: sanitizeText(body?.visi, 1500),
      misi: sanitizeText(body?.misi, 3000),
      tipologi: sanitizeText(body?.tipologi, 200),
      batasutara: sanitizeText(body?.batasutara, 250),
      batasselatan: sanitizeText(body?.batasselatan, 250),
      batastimur: sanitizeText(body?.batastimur, 250),
      batasbarat: sanitizeText(body?.batasbarat, 250),
      latitude: sanitizeText(body?.latitude, 40) || "-7.4126",
      longitude: sanitizeText(body?.longitude, 40) || "109.0668",
      alamatsekretariat: sanitizeText(body?.alamatsekretariat, 400),
      notelepon: sanitizeText(body?.notelepon, 40),
      email: sanitizeText(body?.email, 120),
      updatedat: new Date(),
    };

    if (existing.length === 0) {
      const [created] = await db.insert(profilrt).values(payload).returning();
      return NextResponse.json({ profil: created });
    }

    const [updated] = await db
      .update(profilrt)
      .set(payload)
      .where(eq(profilrt.id, existing[0].id))
      .returning();

    return NextResponse.json({ profil: updated });
  } catch (err) {
    console.error("PUT /api/profil error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan profil RT." },
      { status: 500 }
    );
  }
}
