import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  agenda,
  arisan,
  berita,
  kasrt,
  pengurus,
  profilrt,
  surat,
  warga,
} from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();

    const [
      profilRows,
      pengurusRows,
      wargaRows,
      kasRows,
      beritaRows,
      agendaRows,
      arisanRows,
      suratRows,
    ] = await Promise.all([
      db.select().from(profilrt).limit(1),
      db.select().from(pengurus).orderBy(asc(pengurus.urutan), asc(pengurus.id)),
      db
        .select({
          id: warga.id,
          nokk: warga.nokk,
          jeniskelamin: warga.jeniskelamin,
          statusaktif: warga.statusaktif,
        })
        .from(warga)
        .where(eq(warga.statusaktif, true)),
      db
        .select({
          jenis: kasrt.jenis,
          nominal: kasrt.nominal,
        })
        .from(kasrt),
      db.select().from(berita).orderBy(desc(berita.id)).limit(3),
      db.select().from(agenda).orderBy(desc(agenda.id)).limit(3),
      db.select().from(arisan).orderBy(desc(arisan.id)).limit(1),
      db
        .select({ status: surat.status })
        .from(surat)
        .where(eq(surat.status, "Disetujui")),
    ]);

    const uniqueKK = new Set(wargaRows.map((w) => w.nokk).filter(Boolean));
    let lakiLaki = 0;
    let perempuan = 0;
    for (const w of wargaRows) {
      if (w.jeniskelamin === "Laki-laki") lakiLaki += 1;
      else perempuan += 1;
    }

    let totalPemasukan = 0;
    let totalPengeluaran = 0;
    for (const k of kasRows) {
      if (k.jenis === "Pemasukan") totalPemasukan += k.nominal;
      else totalPengeluaran += k.nominal;
    }

    return NextResponse.json({
      profil: profilRows[0] || null,
      pengurus: pengurusRows,
      metrics: {
        totalWarga: wargaRows.length,
        totalKK: uniqueKK.size,
        lakiLaki,
        perempuan,
        totalPemasukan,
        totalPengeluaran,
        saldoKas: totalPemasukan - totalPengeluaran,
        agendaMendatang: agendaRows.filter((a) => a.status !== "Selesai").length,
        suratSelesai: suratRows.length,
      },
      latestBerita: beritaRows,
      latestAgenda: agendaRows,
      latestArisan: arisanRows[0] || null,
    });
  } catch (err) {
    console.error("Home API error:", err);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan portal RT." },
      { status: 500 }
    );
  }
}
