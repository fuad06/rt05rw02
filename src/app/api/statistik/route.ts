import { NextResponse } from "next/server";
import { db } from "@/db";
import { warga } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

/**
 * Public population statistics endpoint.
 * Privacy rule: NEVER returns raw `nohp` or raw `nokk` to public visitors.
 */
export async function GET() {
  try {
    await ensureSeeded();

    const rows = await db
      .select({
        id: warga.id,
        kodewarga: warga.kodewarga,
        namalengkap: warga.namalengkap,
        jeniskelamin: warga.jeniskelamin,
        alamatblok: warga.alamatblok,
        statushunian: warga.statushunian,
        pesertaarisan: warga.pesertaarisan,
        nokk: warga.nokk,
      })
      .from(warga)
      .where(eq(warga.statusaktif, true))
      .orderBy(asc(warga.alamatblok), asc(warga.namalengkap));

    let lakiLaki = 0;
    let perempuan = 0;
    let tetap = 0;
    let kontrak = 0;
    let pesertaArisan = 0;
    const kkSet = new Set<string>();
    const blokCounts: Record<string, number> = {};

    for (const r of rows) {
      if (r.jeniskelamin === "Laki-laki") lakiLaki += 1;
      else perempuan += 1;

      if (r.statushunian === "Tetap") tetap += 1;
      else kontrak += 1;

      if (r.pesertaarisan) pesertaArisan += 1;
      if (r.nokk) kkSet.add(r.nokk);

      const blokGroup = (r.alamatblok || "Lainnya").split("No")[0].trim() || "Umum";
      blokCounts[blokGroup] = (blokCounts[blokGroup] || 0) + 1;
    }

    const daftarPublik = rows.map((r) => ({
      id: r.id,
      kodewarga: r.kodewarga,
      namalengkap: r.namalengkap,
      jeniskelamin: r.jeniskelamin,
      alamatblok: r.alamatblok,
      statushunian: r.statushunian,
      pesertaarisan: r.pesertaarisan,
    }));

    return NextResponse.json({
      summary: {
        totalWarga: rows.length,
        totalKK: kkSet.size,
        lakiLaki,
        perempuan,
        tetap,
        kontrak,
        pesertaArisan,
      },
      blokDistribusi: Object.entries(blokCounts).map(([blok, jumlah]) => ({
        blok,
        jumlah,
      })),
      daftarPublik,
    });
  } catch (err) {
    console.error("GET /api/statistik error:", err);
    return NextResponse.json(
      { error: "Gagal memuat statistik kependudukan." },
      { status: 500 }
    );
  }
}
