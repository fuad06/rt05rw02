import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const adminusers = pgTable("adminusers", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  nama: text("nama").notNull(),
  jabatan: text("jabatan").notNull(),
  passwordhash: text("passwordhash").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const profilrt = pgTable("profilrt", {
  id: serial("id").primaryKey(),
  namart: text("namart").notNull(),
  desa: text("desa").notNull(),
  kecamatan: text("kecamatan").notNull(),
  kabupaten: text("kabupaten").notNull(),
  visi: text("visi").notNull(),
  misi: text("misi").notNull(),
  tipologi: text("tipologi").notNull(),
  batasutara: text("batasutara").notNull(),
  batasselatan: text("batasselatan").notNull(),
  batastimur: text("batastimur").notNull(),
  batasbarat: text("batasbarat").notNull(),
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  alamatsekretariat: text("alamatsekretariat").notNull(),
  notelepon: text("notelepon").notNull(),
  email: text("email").notNull(),
  updatedat: timestamp("updatedat").defaultNow().notNull(),
});

export const pengurus = pgTable("pengurus", {
  id: serial("id").primaryKey(),
  nama: text("nama").notNull(),
  jabatan: text("jabatan").notNull(),
  bidang: text("bidang").notNull(),
  notelepon: text("notelepon").notNull(),
  periode: text("periode").notNull(),
  urutan: integer("urutan").default(1).notNull(),
  fotourl: text("fotourl").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const warga = pgTable("warga", {
  id: serial("id").primaryKey(),
  kodewarga: text("kodewarga").notNull().unique(),
  nik: text("nik").default("-").notNull(),
  nokk: text("nokk").notNull(),
  namalengkap: text("namalengkap").notNull(),
  jeniskelamin: text("jeniskelamin").notNull(),
  nohp: text("nohp").notNull(),
  alamatblok: text("alamatblok").notNull(),
  statushunian: text("statushunian").default("Tetap").notNull(),
  pesertaarisan: boolean("pesertaarisan").default(true).notNull(),
  statusaktif: boolean("statusaktif").default(true).notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const arisan = pgTable("arisan", {
  id: serial("id").primaryKey(),
  kodearisan: text("kodearisan").notNull().unique(),
  putaran: integer("putaran").default(1).notNull(),
  periodebulan: text("periodebulan").notNull(),
  tanggalundi: text("tanggalundi").notNull(),
  pemenangid: integer("pemenangid").references(() => warga.id, {
    onDelete: "set null",
  }),
  namapemenang: text("namapemenang").notNull(),
  ketempatanid: integer("ketempatanid").references(() => warga.id, {
    onDelete: "set null",
  }),
  namaketempatan: text("namaketempatan").notNull(),
  nominalarisan: integer("nominalarisan").default(0).notNull(),
  catatan: text("catatan").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const kasrt = pgTable("kasrt", {
  id: serial("id").primaryKey(),
  kodekas: text("kodekas").notNull().unique(),
  tanggal: text("tanggal").notNull(),
  jenis: text("jenis").notNull(), // Pemasukan | Pengeluaran
  kategori: text("kategori").notNull(),
  uraian: text("uraian").notNull(),
  anggaranrencana: integer("anggaranrencana").default(0).notNull(),
  nominal: integer("nominal").default(0).notNull(),
  lampiranurl: text("lampiranurl").default("").notNull(),
  sumberref: text("sumberref").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const iuran = pgTable("iuran", {
  id: serial("id").primaryKey(),
  kodeiuran: text("kodeiuran").notNull().unique(),
  wargaid: integer("wargaid").references(() => warga.id, {
    onDelete: "set null",
  }),
  namawarga: text("namawarga").notNull(),
  nokk: text("nokk").notNull(),
  bulan: integer("bulan").notNull(),
  tahun: integer("tahun").notNull(),
  nominal: integer("nominal").default(0).notNull(),
  statusbayar: text("statusbayar").default("Belum Lunas").notNull(), // Lunas | Belum Lunas
  tanggalbayar: text("tanggalbayar").default("").notNull(),
  kasref: text("kasref").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const berita = pgTable("berita", {
  id: serial("id").primaryKey(),
  kodeberita: text("kodeberita").notNull().unique(),
  judul: text("judul").notNull(),
  kategori: text("kategori").notNull(), // Berita | Pengumuman | Pembangunan
  ringkasan: text("ringkasan").notNull(),
  isi: text("isi").notNull(),
  gambarurl: text("gambarurl").default("").notNull(),
  penulis: text("penulis").default("Pengurus RT 05").notNull(),
  tanggalterbit: text("tanggalterbit").notNull(),
  penting: boolean("penting").default(false).notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const agenda = pgTable("agenda", {
  id: serial("id").primaryKey(),
  kodeagenda: text("kodeagenda").notNull().unique(),
  judul: text("judul").notNull(),
  kategori: text("kategori").notNull(), // Rapat RT | Kerja Bakti | Hari Besar | Kumpulan
  tanggal: text("tanggal").notNull(),
  waktu: text("waktu").notNull(),
  lokasi: text("lokasi").notNull(),
  deskripsi: text("deskripsi").notNull(),
  status: text("status").default("Mendatang").notNull(), // Mendatang | Berlangsung | Selesai
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const galeri = pgTable("galeri", {
  id: serial("id").primaryKey(),
  kodegaleri: text("kodegaleri").notNull().unique(),
  judul: text("judul").notNull(),
  tipe: text("tipe").notNull(), // Foto | Video
  mediaurl: text("mediaurl").notNull(),
  kategori: text("kategori").notNull(), // Kegiatan Warga | Infrastruktur | Acara RT
  tanggal: text("tanggal").notNull(),
  deskripsi: text("deskripsi").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const surat = pgTable("surat", {
  id: serial("id").primaryKey(),
  kodetiket: text("kodetiket").notNull().unique(),
  nomorsurat: text("nomorsurat").default("").notNull(),
  jenissurat: text("jenissurat").notNull(),
  namapemohon: text("namapemohon").notNull(),
  nik: text("nik").notNull(),
  nokk: text("nokk").notNull(),
  tempatlahir: text("tempatlahir").notNull(),
  tanggallahir: text("tanggallahir").notNull(),
  jeniskelamin: text("jeniskelamin").notNull(),
  pekerjaan: text("pekerjaan").notNull(),
  alamat: text("alamat").notNull(),
  keperluan: text("keperluan").notNull(),
  nohp: text("nohp").notNull(),
  status: text("status").default("Menunggu").notNull(), // Menunggu | Diproses | Disetujui | Ditolak
  catatanadmin: text("catatanadmin").default("").notNull(),
  tanggalpengajuan: text("tanggalpengajuan").notNull(),
  tanggaldisetujui: text("tanggaldisetujui").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const regulasi = pgTable("regulasi", {
  id: serial("id").primaryKey(),
  koderegulasi: text("koderegulasi").notNull().unique(),
  jenis: text("jenis").notNull(), // Peraturan RT | Surat Keputusan (SK) | Dokumen Kegiatan
  nomordokumen: text("nomordokumen").notNull(),
  judul: text("judul").notNull(),
  tahun: text("tahun").notNull(),
  ringkasan: text("ringkasan").notNull(),
  fileurl: text("fileurl").default("").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});

export const aspirasi = pgTable("aspirasi", {
  id: serial("id").primaryKey(),
  kodeaspirasi: text("kodeaspirasi").notNull().unique(),
  namapengirim: text("namapengirim").notNull(),
  kategori: text("kategori").notNull(), // Saran | Pengaduan | Ide Pembangunan
  judul: text("judul").notNull(),
  isi: text("isi").notNull(),
  status: text("status").default("Baru").notNull(), // Baru | Ditinjau | Selesai
  tanggapanadmin: text("tanggapanadmin").default("").notNull(),
  bulan: integer("bulan").notNull(),
  tahun: integer("tahun").notNull(),
  tanggal: text("tanggal").notNull(),
  createdat: timestamp("createdat").defaultNow().notNull(),
});
