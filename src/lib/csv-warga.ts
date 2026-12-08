export interface ParsedCsvWargaRow {
  namalengkap: string;
  nik: string;
  nokk: string;
  nohp: string;
  alamatblok: string;
  jeniskelamin: string;
  statushunian: string;
  pesertaarisan: string;
}

export const WARGA_CSV_TEMPLATE = [
  "Nama Lengkap,NIK,Nomor KK,No HP,Nomor Rumah,Jenis Kelamin,Status Hunian,Peserta Arisan",
  "Bpk. Agus Salim,3302141001880001,3302140502000010,081234567890,Blok C No. 09,Laki-laki,Tetap,Ya",
  "Ibu Nurul Hidayah,3302145504910002,3302140502000010,085611223344,Blok C No. 09,Perempuan,Tetap,Ya",
].join("\r\n");

function splitCsvLines(rawText: string): string[] {
  const clean = rawText.replace(/^\uFEFF/, "");
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (ch === '"') {
      if (inQuotes && clean[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && clean[i + 1] === "\n") i += 1;
      if (current.trim().length > 0) lines.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);
  return lines;
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function detectDelimiter(headerLine: string): string {
  let commas = 0;
  let semis = 0;
  let inQuotes = false;
  for (const ch of headerLine) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      if (ch === ",") commas += 1;
      else if (ch === ";") semis += 1;
    }
  }
  return semis > commas ? ";" : ",";
}

function normalizeHeaderKey(h: string): keyof ParsedCsvWargaRow | null {
  const k = h.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (k.includes("nama")) return "namalengkap";
  if (k === "nik" || k.includes("induk")) return "nik";
  if (k.includes("kk") || k.includes("keluarga")) return "nokk";
  if (k.includes("hp") || k.includes("telp") || k.includes("wa") || k.includes("whatsapp")) {
    return "nohp";
  }
  if (k.includes("rumah") || k.includes("alamat") || k.includes("blok")) {
    return "alamatblok";
  }
  if (k.includes("kelamin") || k === "jk" || k.includes("gender")) {
    return "jeniskelamin";
  }
  if (k.includes("hunian") || k.includes("status")) return "statushunian";
  if (k.includes("arisan")) return "pesertaarisan";
  return null;
}

export function parseWargaCsv(rawText: string): ParsedCsvWargaRow[] {
  const lines = splitCsvLines(rawText);
  if (lines.length === 0) return [];

  const delimiter = detectDelimiter(lines[0]);
  const firstRow = parseCsvLine(lines[0], delimiter);
  const mappedHeaders = firstRow.map(normalizeHeaderKey);
  const hasHeader = mappedHeaders.some((m) => m === "namalengkap");

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const fallbackOrder: (keyof ParsedCsvWargaRow)[] = [
    "namalengkap",
    "nik",
    "nokk",
    "nohp",
    "alamatblok",
    "jeniskelamin",
    "statushunian",
    "pesertaarisan",
  ];

  return dataLines.map((line) => {
    const cells = parseCsvLine(line, delimiter);
    const row: ParsedCsvWargaRow = {
      namalengkap: "",
      nik: "",
      nokk: "",
      nohp: "",
      alamatblok: "",
      jeniskelamin: "Laki-laki",
      statushunian: "Tetap",
      pesertaarisan: "Ya",
    };

    cells.forEach((val, idx) => {
      const key = hasHeader ? mappedHeaders[idx] : fallbackOrder[idx];
      if (key && val) {
        row[key] = val;
      }
    });
    return row;
  });
}
