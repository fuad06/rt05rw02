import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { iuran, kasrt } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { generateMonthlyCode } from "@/lib/codegen";
import { getJakartaNowParts, toPositiveInt } from "@/lib/format";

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

    const existingRows = await db
      .select()
      .from(iuran)
      .where(eq(iuran.id, numId))
      .limit(1);
    if (existingRows.length === 0) {
      return NextResponse.json(
        { error: "Data iuran tidak ditemukan." },
        { status: 404 }
      );
    }
    const existing = existingRows[0];
    const body = await req.json();
    const { dateIso } = getJakartaNowParts();

    const statusbayar =
      body?.statusbayar === "Lunas" ? "Lunas" : "Belum Lunas";
    const nominal = toPositiveInt(body?.nominal, existing.nominal);

    let kasref = existing.kasref;
    let tanggalbayar = existing.tanggalbayar;

    if (statusbayar === "Lunas" && !kasref) {
      tanggalbayar = dateIso;
      const kodekas = await generateMonthlyCode(kasrt, kasrt.kodekas, "KAS");
      await db.insert(kasrt).values({
        kodekas,
        tanggal: tanggalbayar,
        jenis: "Pemasukan",
        kategori: "Iuran Kas Warga",
        uraian: `Iuran kas bulanan ${existing.namawarga} (${existing.bulan}/${existing.tahun})`,
        anggaranrencana: nominal,
        nominal,
        sumberref: existing.kodeiuran,
      });
      kasref = kodekas;
    } else if (statusbayar === "Belum Lunas" && kasref) {
      await db.delete(kasrt).where(eq(kasrt.kodekas, kasref));
      kasref = "";
      tanggalbayar = "";
    }

    const [updated] = await db
      .update(iuran)
      .set({
        nominal,
        statusbayar,
        tanggalbayar,
        kasref,
      })
      .where(eq(iuran.id, numId))
      .returning();

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PUT /api/iuran/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status iuran." },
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

    const existingRows = await db
      .select()
      .from(iuran)
      .where(eq(iuran.id, numId))
      .limit(1);

    if (existingRows.length > 0 && existingRows[0].kasref) {
      await db.delete(kasrt).where(eq(kasrt.kodekas, existingRows[0].kasref));
    }

    await db.delete(iuran).where(eq(iuran.id, numId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/iuran/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus iuran." },
      { status: 500 }
    );
  }
}
