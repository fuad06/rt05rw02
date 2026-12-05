import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { arisan, warga } from "@/db/schema";
import { and, asc, desc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";
import { sanitizeText } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const putaranParam = searchParams.get("putaran");

    const [historyRows, pesertaRows] = await Promise.all([
      db.select().from(arisan).orderBy(desc(arisan.id)),
      db
        .select({
          id: warga.id,
          kodewarga: warga.kodewarga,
          namalengkap: warga.namalengkap,
          alamatblok: warga.alamatblok,
        })
        .from(warga)
        .where(and(eq(warga.statusaktif, true), eq(warga.pesertaarisan, true)))
        .orderBy(asc(warga.namalengkap)),
    ]);

    const maxPutaran = historyRows.reduce(
      (max, row) => (row.putaran > max ? row.putaran : max),
      1
    );
    const activePutaran = putaranParam ? Number(putaranParam) || maxPutaran : maxPutaran;

    const currentRoundHistory = historyRows.filter(
      (h) => h.putaran === activePutaran
    );
    const wonIds = new Set(
      currentRoundHistory.map((h) => h.pemenangid).filter(Boolean)
    );
    const hostIds = new Set(
      currentRoundHistory.map((h) => h.ketempatanid).filter(Boolean)
    );

    const eligiblePemenang = pesertaRows.filter((p) => !wonIds.has(p.id));
    const eligibleKetempatan = pesertaRows.filter((p) => !hostIds.has(p.id));

    const search = sanitizeText(searchParams.get("search") || "", 80).toLowerCase();
    const filteredHistory = search
      ? historyRows.filter(
          (h) =>
            h.namapemenang.toLowerCase().includes(search) ||
            h.namaketempatan.toLowerCase().includes(search) ||
            h.periodebulan.toLowerCase().includes(search) ||
            h.kodearisan.toLowerCase().includes(search)
        )
      : historyRows;

    return NextResponse.json({
      history: filteredHistory,
      peserta: pesertaRows,
      activePutaran,
      eligiblePemenang,
      eligibleKetempatan,
    });
  } catch (err) {
    console.error("GET /api/arisan error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data arisan RT." },
      { status: 500 }
    );
  }
}
