import { db } from "@/db";
import { like } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { getJakartaNowParts, toRomanMonth } from "./format";

/**
 * Generates sequential unique codes formatted as PREFIX-YYYYMM-XXX
 * by scanning the highest existing sequence number (MAX + 1) in the period.
 */
export async function generateMonthlyCode(
  table: PgTable,
  codeColumn: PgColumn,
  prefix: string
): Promise<string> {
  const { ym } = getJakartaNowParts();
  const base = `${prefix}-${ym}-`;
  const rows = await db
    .select({ code: codeColumn })
    .from(table)
    .where(like(codeColumn, `${base}%`));

  let maxSeq = 0;
  for (const row of rows) {
    const val = String(row.code || "");
    const suffix = val.slice(base.length);
    const num = parseInt(suffix, 10);
    if (!Number.isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  }
  const next = String(maxSeq + 1).padStart(3, "0");
  return `${base}${next}`;
}

/**
 * Generates official RT letter number: XXX/RT05-RW02/XII/2026
 */
export async function generateOfficialLetterNumber(
  suratTable: PgTable,
  nomorColumn: PgColumn
): Promise<string> {
  const { year, monthNum } = getJakartaNowParts();
  const roman = toRomanMonth(monthNum);
  const rows = await db.select({ nomor: nomorColumn }).from(suratTable);

  let maxSeq = 0;
  for (const r of rows) {
    const val = String(r.nomor || "");
    if (!val.endsWith(`/${year}`)) continue;
    const firstPart = val.split("/")[0];
    const num = parseInt(firstPart, 10);
    if (!Number.isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  }
  const next = String(maxSeq + 1).padStart(3, "0");
  return `${next}/RT05-RW02/${roman}/${year}`;
}
