export function getJakartaNowParts() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value || "00";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  return {
    year,
    month,
    day,
    yearNum: Number(year),
    monthNum: Number(month),
    ym: `${year}${month}`,
    dateIso: `${year}-${month}-${day}`,
  };
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function getNamaBulan(bulan: number): string {
  return NAMA_BULAN[(bulan - 1 + 12) % 12] || "Januari";
}

export function formatTanggalIndo(dateStr: string): string {
  if (!dateStr) return "-";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return dateStr;
  const [, y, m, d] = match;
  const monthIdx = Number(m) - 1;
  return `${Number(d)} ${NAMA_BULAN[monthIdx] || m} ${y}`;
}

export function toRomanMonth(month: number): string {
  const romans = [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
  ];
  return romans[month - 1] || "I";
}

export function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const watchMatch =
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/.exec(
      trimmed
    );
  if (watchMatch && watchMatch[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }
  if (trimmed.includes("youtube.com/embed/")) return trimmed;
  return null;
}

export function sanitizeText(input: unknown, maxLen = 2000): string {
  if (typeof input !== "string") return "";
  return input.trim().slice(0, maxLen);
}

export function toPositiveInt(input: unknown, fallback = 0): number {
  const num = Number(input);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num);
}
