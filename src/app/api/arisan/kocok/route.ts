import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { arisan, warga } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, sanitizeText, toPositiveInt } from "@/lib/format";

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { yearNum, monthNum, dateIso } = getJakartaNowParts();
    const periodebulan =
      sanitizeText(body?.periodebulan, 30) ||
      `${yearNum}-${String(monthNum).padStart(2, "0")}`;
    const nominalarisan = toPositiveInt(body?.nominalarisan, 0);
    const catatan = sanitizeText(body?.catatan, 500);
    const mulaiPutaranBaru = Boolean(body?.mulaiPutaranBaru);

    const [historyRows, pesertaRows] = await Promise.all([
      db.select().from(arisan).orderBy(desc(arisan.id)),
      db
        .select()
        .from(warga)
        .where(and(eq(warga.statusaktif, true), eq(warga.pesertaarisan, true))),
    ]);

    if (pesertaRows.length === 0) {
      return NextResponse.json(
        { error: "Belum ada warga aktif yang terdaftar sebagai peserta arisan." },
        { status: 400 }
      );
    }

    let targetPutaran = historyRows.reduce(
      (max, r) => (r.putaran > max ? r.putaran : max),
      1
    );
    if (mulaiPutaranBaru && historyRows.length > 0) {
      targetPutaran += 1;
    }

    const roundRows = historyRows.filter((r) => r.putaran === targetPutaran);
    const wonIds = new Set(roundRows.map((r) => r.pemenangid).filter(Boolean));
    const hostIds = new Set(
      roundRows.map((r) => r.ketempatanid).filter(Boolean)
    );

    let eligiblePemenang = pesertaRows.filter((p) => !wonIds.has(p.id));
    let eligibleKetempatan = pesertaRows.filter((p) => !hostIds.has(p.id));

    // Automatically advance to next round if everyone already won in current round
    if (eligiblePemenang.length === 0 || eligibleKetempatan.length === 0) {
      targetPutaran += 1;
      eligiblePemenang = pesertaRows;
      eligibleKetempatan = pesertaRows;
    }

    const pemenangIdx = crypto.randomInt(0, eligiblePemenang.length);
    const pemenang = eligiblePemenang[pemenangIdx];

    // Prefer a different resident for ketempatan when more than 1 option is available
    let ketempatanCandidates = eligibleKetempatan.filter(
      (p) => p.id !== pemenang.id
    );
    if (ketempatanCandidates.length === 0) {
      ketempatanCandidates = eligibleKetempatan;
    }
    const ketempatanIdx = crypto.randomInt(0, ketempatanCandidates.length);
    const ketempatan = ketempatanCandidates[ketempatanIdx];

    const kodearisan = await generateMonthlyCode(
      arisan,
      arisan.kodearisan,
      "ARS"
    );

    const [created] = await db
      .insert(arisan)
      .values({
        kodearisan,
        putaran: targetPutaran,
        periodebulan,
        tanggalundi: dateIso,
        pemenangid: pemenang.id,
        namapemenang: pemenang.namalengkap,
        ketempatanid: ketempatan.id,
        namaketempatan: `${ketempatan.namalengkap} (${ketempatan.alamatblok})`,
        nominalarisan,
        catatan:
          catatan ||
          `Kumpulan & Arisan Putaran ${targetPutaran} di ${ketempatan.alamatblok}`,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/arisan/kocok error:", err);
    return NextResponse.json(
      { error: "Gagal mengocok arisan RT." },
      { status: 500 }
    );
  }
}
