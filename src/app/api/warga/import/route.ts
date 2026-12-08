import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { warga } from "@/db/schema";
import { like } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getJakartaNowParts, sanitizeText } from "@/lib/format";

interface RawImportRow {
  namalengkap?: unknown;
  nik?: unknown;
  nokk?: unknown;
  nohp?: unknown;
  alamatblok?: unknown;
  jeniskelamin?: unknown;
  statushunian?: unknown;
  pesertaarisan?: unknown;
}

function normalizeGender(val: unknown): "Laki-laki" | "Perempuan" {
  const s = sanitizeText(val, 30).toLowerCase();
  if (s === "p" || s.includes("perempuan") || s.includes("wanita")) {
    return "Perempuan";
  }
  return "Laki-laki";
}

function normalizeHunian(val: unknown): "Tetap" | "Kontrak" {
  const s = sanitizeText(val, 30).toLowerCase();
  if (s.includes("kontrak") || s.includes("kost") || s.includes("sewa")) {
    return "Kontrak";
  }
  return "Tetap";
}

function normalizeArisan(val: unknown): boolean {
  if (typeof val === "boolean") return val;
  const s = sanitizeText(val, 20).toLowerCase();
  if (!s) return true;
  if (s === "tidak" || s === "no" || s === "false" || s === "0" || s === "n") {
    return false;
  }
  return true;
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const rows = Array.isArray(body?.rows) ? (body.rows as RawImportRow[]) : [];

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "File CSV tidak berisi data warga." },
        { status: 400 }
      );
    }
    if (rows.length > 500) {
      return NextResponse.json(
        { error: "Maksimal 500 baris warga per sekali import CSV." },
        { status: 400 }
      );
    }

    const { ym } = getJakartaNowParts();
    const baseCode = `WRG-${ym}-`;

    const [existingCodes, existingWarga] = await Promise.all([
      db
        .select({ kodewarga: warga.kodewarga })
        .from(warga)
        .where(like(warga.kodewarga, `${baseCode}%`)),
      db.select({ nik: warga.nik }).from(warga),
    ]);

    let maxSeq = 0;
    for (const r of existingCodes) {
      const suffix = String(r.kodewarga || "").slice(baseCode.length);
      const num = parseInt(suffix, 10);
      if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
    }

    const seenNiks = new Set(
      existingWarga
        .map((w) => String(w.nik || "").trim())
        .filter((n) => n && n !== "-")
    );

    const toInsert: {
      kodewarga: string;
      nik: string;
      nokk: string;
      namalengkap: string;
      jeniskelamin: string;
      nohp: string;
      alamatblok: string;
      statushunian: string;
      pesertaarisan: boolean;
      statusaktif: boolean;
    }[] = [];
    const skippedReasons: string[] = [];

    rows.forEach((raw, idx) => {
      const lineNum = idx + 1;
      const namalengkap = sanitizeText(raw.namalengkap, 120);
      const alamatblok = sanitizeText(raw.alamatblok, 120);
      const nik = sanitizeText(raw.nik, 30);
      const nokk = sanitizeText(raw.nokk, 30);
      const nohp = sanitizeText(raw.nohp, 30);

      if (!namalengkap || !alamatblok) {
        skippedReasons.push(
          `Baris ${lineNum}: Nama Lengkap dan Nomor Rumah wajib diisi.`
        );
        return;
      }

      if (nik && nik !== "-" && seenNiks.has(nik)) {
        skippedReasons.push(
          `Baris ${lineNum} (${namalengkap}): NIK ${nik} sudah terdaftar.`
        );
        return;
      }

      if (nik && nik !== "-") {
        seenNiks.add(nik);
      }

      maxSeq += 1;
      const kodewarga = `${baseCode}${String(maxSeq).padStart(3, "0")}`;

      toInsert.push({
        kodewarga,
        nik: nik || "-",
        nokk: nokk || "-",
        namalengkap,
        jeniskelamin: normalizeGender(raw.jeniskelamin),
        nohp: nohp || "-",
        alamatblok,
        statushunian: normalizeHunian(raw.statushunian),
        pesertaarisan: normalizeArisan(raw.pesertaarisan),
        statusaktif: true,
      });
    });

    if (toInsert.length === 0) {
      return NextResponse.json(
        {
          error:
            skippedReasons[0] ||
            "Tidak ada baris valid yang dapat diimpor dari CSV.",
          importedCount: 0,
          skippedCount: skippedReasons.length,
          skippedReasons,
        },
        { status: 400 }
      );
    }

    const inserted = await db.insert(warga).values(toInsert).returning();

    return NextResponse.json(
      {
        ok: true,
        importedCount: inserted.length,
        skippedCount: skippedReasons.length,
        skippedReasons,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/warga/import error:", err);
    return NextResponse.json(
      { error: "Gagal memproses import CSV data warga." },
      { status: 500 }
    );
  }
}
