import { db } from "@/db";
import {
  adminusers,
  agenda,
  arisan,
  aspirasi,
  berita,
  galeri,
  iuran,
  kasrt,
  pengurus,
  profilrt,
  regulasi,
  surat,
  warga,
} from "@/db/schema";
import { hashPassword } from "./auth";
import { getJakartaNowParts } from "./format";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeed().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingAdmin = await db
    .select({ id: adminusers.id })
    .from(adminusers)
    .limit(1);

  if (existingAdmin.length === 0) {
    await db
      .insert(adminusers)
      .values({
        username: "admin",
        nama: "Ketua RT 05 RW 02",
        jabatan: "Administrator Utama",
        passwordhash: hashPassword("rt05rw02ajibarang"),
      })
      .onConflictDoNothing();
  }

  const existingProfil = await db
    .select({ id: profilrt.id })
    .from(profilrt)
    .limit(1);

  if (existingProfil.length > 0) {
    return;
  }

  const { yearNum, monthNum, ym, dateIso } = getJakartaNowParts();

  const insertedProfil = await db
    .insert(profilrt)
    .values({
      id: 1,
      namart: "RT 05 RW 02",
      desa: "Desa Ajibarang Kulon",
      kecamatan: "Kecamatan Ajibarang",
      kabupaten: "Kabupaten Banyumas",
      visi: "Mewujudkan lingkungan RT 05 RW 02 Desa Ajibarang Kulon yang guyub, rukun, aman, bersih, transparan, dan modern dalam pelayanan warga.",
      misi: "1. Menyelenggarakan pelayanan administrasi warga yang cepat, mudah, dan transparan.\n2. Mengelola kas dan anggaran RT secara akuntabel dan terbuka bagi seluruh warga.\n3. Memperkuat gotong royong, keamanan lingkungan (Siskamling), serta kebersihan wilayah.\n4. Mendorong partisipasi aktif warga dalam pembangunan dan kegiatan sosial kemasyarakatan.",
      tipologi: "Permukiman Guyub & Semi-Perkotaan (Swadaya Mandiri)",
      batasutara: "Jalan Desa / RT 04 RW 02 Ajibarang Kulon",
      batasselatan: "Saluran Irigasi / Wilayah RT 06 RW 02",
      batastimur: "Wilayah RW 01 Desa Ajibarang Kulon",
      batasbarat: "Jalan Lingkungan / Perbatasan Desa Ajibarang Wetan",
      latitude: "-7.4126",
      longitude: "109.0668",
      alamatsekretariat:
        "Balai Pertemuan RT 05 RW 02, Desa Ajibarang Kulon, Kec. Ajibarang, Kab. Banyumas 53163",
      notelepon: "0812-2650-0502",
      email: "rt05rw02.ajibarangkulon@gmail.com",
    })
    .onConflictDoNothing({ target: profilrt.id })
    .returning({ id: profilrt.id });

  if (insertedProfil.length === 0) {
    return;
  }

  await db.insert(pengurus).values([
    {
      nama: "Bpk. H. Ahmad Suhardi",
      jabatan: "Ketua RT 05",
      bidang: "Pimpinan & Koordinasi Wilayah",
      notelepon: "0812-2650-0502",
      periode: "2024 - 2027",
      urutan: 1,
    },
    {
      nama: "Bpk. Wahyu Hidayat",
      jabatan: "Sekretaris RT",
      bidang: "Administrasi, Surat & Arsip",
      notelepon: "0813-9100-5201",
      periode: "2024 - 2027",
      urutan: 2,
    },
    {
      nama: "Ibu Siti Aminah",
      jabatan: "Bendahara RT",
      bidang: "Keuangan, Kas & Iuran Warga",
      notelepon: "0857-4700-5202",
      periode: "2024 - 2027",
      urutan: 3,
    },
    {
      nama: "Bpk. Teguh Santoso",
      jabatan: "Seksi Keamanan",
      bidang: "Ketertiban & Jadwal Ronda",
      notelepon: "0821-3344-5203",
      periode: "2024 - 2027",
      urutan: 4,
    },
    {
      nama: "Ibu Rina Kurniawati",
      jabatan: "Seksi Sosial & PKK",
      bidang: "Arisan, Posyandu & Sosial Warga",
      notelepon: "0852-2700-5204",
      periode: "2024 - 2027",
      urutan: 5,
    },
  ]);

  const insertedWarga = await db
    .insert(warga)
    .values([
      {
        kodewarga: `WRG-${ym}-001`,
        nokk: "3302140502000001",
        namalengkap: "H. Ahmad Suhardi",
        jeniskelamin: "Laki-laki",
        nohp: "081226500502",
        alamatblok: "Blok A No. 01",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-002`,
        nokk: "3302140502000002",
        namalengkap: "Wahyu Hidayat",
        jeniskelamin: "Laki-laki",
        nohp: "081391005201",
        alamatblok: "Blok A No. 03",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-003`,
        nokk: "3302140502000003",
        namalengkap: "Siti Aminah",
        jeniskelamin: "Perempuan",
        nohp: "085747005202",
        alamatblok: "Blok A No. 05",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-004`,
        nokk: "3302140502000004",
        namalengkap: "Teguh Santoso",
        jeniskelamin: "Laki-laki",
        nohp: "082133445203",
        alamatblok: "Blok B No. 02",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-005`,
        nokk: "3302140502000005",
        namalengkap: "Rina Kurniawati",
        jeniskelamin: "Perempuan",
        nohp: "085227005204",
        alamatblok: "Blok B No. 04",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-006`,
        nokk: "3302140502000006",
        namalengkap: "Slamet Riyadi",
        jeniskelamin: "Laki-laki",
        nohp: "081566778806",
        alamatblok: "Blok B No. 08",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-007`,
        nokk: "3302140502000007",
        namalengkap: "Dewi Lestari",
        jeniskelamin: "Perempuan",
        nohp: "085644332207",
        alamatblok: "Blok C No. 01",
        statushunian: "Tetap",
        pesertaarisan: true,
        statusaktif: true,
      },
      {
        kodewarga: `WRG-${ym}-008`,
        nokk: "3302140502000008",
        namalengkap: "Budi Prasetyo",
        jeniskelamin: "Laki-laki",
        nohp: "081900112208",
        alamatblok: "Blok C No. 06",
        statushunian: "Kontrak",
        pesertaarisan: true,
        statusaktif: true,
      },
    ])
    .returning();

  if (insertedWarga.length >= 2) {
    await db.insert(arisan).values({
      kodearisan: `ARS-${ym}-001`,
      putaran: 1,
      periodebulan: `${yearNum}-${String(monthNum).padStart(2, "0")}`,
      tanggalundi: dateIso,
      pemenangid: insertedWarga[0].id,
      namapemenang: insertedWarga[0].namalengkap,
      ketempatanid: insertedWarga[1].id,
      namaketempatan: insertedWarga[1].namalengkap,
      nominalarisan: 400000,
      catatan: "Kumpulan perdana putaran 1 di rumah Bpk. Wahyu Hidayat",
    });
  }

  await db.insert(kasrt).values([
    {
      kodekas: `KAS-${ym}-001`,
      tanggal: dateIso,
      jenis: "Pemasukan",
      kategori: "Saldo Awal & Swadaya",
      uraian: "Saldo awal kas operasional RT 05 RW 02",
      anggaranrencana: 5000000,
      nominal: 4850000,
      sumberref: "SALDO-AWAL",
    },
    {
      kodekas: `KAS-${ym}-002`,
      tanggal: dateIso,
      jenis: "Pemasukan",
      kategori: "Bantuan Desa / APBDes",
      uraian: "Dana stimulan operasional & kebersihan lingkungan RT",
      anggaranrencana: 2000000,
      nominal: 1500000,
      sumberref: "APB-DESA",
    },
    {
      kodekas: `KAS-${ym}-003`,
      tanggal: dateIso,
      jenis: "Pengeluaran",
      kategori: "Penerangan Jalan & Keamanan",
      uraian: "Pengadaan 4 unit lampu LED jalan gang & perlengkapan pos ronda",
      anggaranrencana: 1200000,
      nominal: 980000,
      sumberref: "LPJ-LAMPU",
    },
    {
      kodekas: `KAS-${ym}-004`,
      tanggal: dateIso,
      jenis: "Pengeluaran",
      kategori: "Kebersihan & Kerja Bakti",
      uraian: "Konsumsi kerja bakti pembersihan saluran drainase",
      anggaranrencana: 500000,
      nominal: 370000,
      sumberref: "LPJ-BAKTISOSIAL",
    },
  ]);

  if (insertedWarga.length >= 4) {
    await db.insert(iuran).values([
      {
        kodeiuran: `IUR-${ym}-001`,
        wargaid: insertedWarga[0].id,
        namawarga: insertedWarga[0].namalengkap,
        nokk: insertedWarga[0].nokk,
        bulan: monthNum,
        tahun: yearNum,
        nominal: 25000,
        statusbayar: "Lunas",
        tanggalbayar: dateIso,
        kasref: `KAS-${ym}-005`,
      },
      {
        kodeiuran: `IUR-${ym}-002`,
        wargaid: insertedWarga[1].id,
        namawarga: insertedWarga[1].namalengkap,
        nokk: insertedWarga[1].nokk,
        bulan: monthNum,
        tahun: yearNum,
        nominal: 25000,
        statusbayar: "Lunas",
        tanggalbayar: dateIso,
        kasref: `KAS-${ym}-006`,
      },
      {
        kodeiuran: `IUR-${ym}-003`,
        wargaid: insertedWarga[2].id,
        namawarga: insertedWarga[2].namalengkap,
        nokk: insertedWarga[2].nokk,
        bulan: monthNum,
        tahun: yearNum,
        nominal: 25000,
        statusbayar: "Belum Lunas",
        tanggalbayar: "",
        kasref: "",
      },
      {
        kodeiuran: `IUR-${ym}-004`,
        wargaid: insertedWarga[3].id,
        namawarga: insertedWarga[3].namalengkap,
        nokk: insertedWarga[3].nokk,
        bulan: monthNum,
        tahun: yearNum,
        nominal: 25000,
        statusbayar: "Belum Lunas",
        tanggalbayar: "",
        kasref: "",
      },
    ]);

    await db.insert(kasrt).values([
      {
        kodekas: `KAS-${ym}-005`,
        tanggal: dateIso,
        jenis: "Pemasukan",
        kategori: "Iuran Kas Warga",
        uraian: `Iuran kas bulanan ${insertedWarga[0].namalengkap} (${monthNum}/${yearNum})`,
        anggaranrencana: 25000,
        nominal: 25000,
        sumberref: `IUR-${ym}-001`,
      },
      {
        kodekas: `KAS-${ym}-006`,
        tanggal: dateIso,
        jenis: "Pemasukan",
        kategori: "Iuran Kas Warga",
        uraian: `Iuran kas bulanan ${insertedWarga[1].namalengkap} (${monthNum}/${yearNum})`,
        anggaranrencana: 25000,
        nominal: 25000,
        sumberref: `IUR-${ym}-002`,
      },
    ]);
  }

  await db.insert(berita).values([
    {
      kodeberita: `BRT-${ym}-001`,
      judul: "Peluncuran Portal Digital & Layanan Surat Online RT 05 RW 02",
      kategori: "Pengumuman",
      ringkasan:
        "Kini warga RT 05 RW 02 Desa Ajibarang Kulon dapat mengajukan surat pengantar, memantau kas RT, dan melihat jadwal arisan secara online.",
      isi: "Assalamu'alaikum Wr. Wb.\n\nSebagai bentuk komitmen transparansi dan percepatan pelayanan warga, Pengurus RT 05 RW 02 Desa Ajibarang Kulon resmi meluncurkan Portal Digital RT.\n\nMelalui portal ini, warga dapat:\n1. Mengajukan surat pengantar secara mandiri dan memantau statusnya.\n2. Memantau laporan pemasukan, pengeluaran, serta status iuran kas bulanan secara terbuka.\n3. Mengikuti perkembangan arisan dan agenda kerja bakti RT.\n4. Menyampaikan saran serta ide pembangunan melalui Pojok Aspirasi Warga.",
      penulis: "Sekretaris RT 05",
      tanggalterbit: dateIso,
      penting: true,
    },
    {
      kodeberita: `BRT-${ym}-002`,
      judul: "Pemasangan Lampu Penerangan Jalan Gang Blok A & Blok B Selesai",
      kategori: "Pembangunan",
      ringkasan:
        "Sebanyak 4 titik lampu LED hemat energi telah terpasang di sepanjang gang utama demi kenyamanan dan keamanan warga di malam hari.",
      isi: "Berkat swadaya iuran warga dan dana kas RT, pemasangan 4 unit lampu penerangan jalan lingkungan di Blok A dan Blok B telah selesai dikerjakan secara gotong royong oleh Seksi Keamanan dan warga setempat.",
      penulis: "Ketua RT 05",
      tanggalterbit: dateIso,
      penting: false,
    },
  ]);

  await db.insert(agenda).values([
    {
      kodeagenda: `AGD-${ym}-001`,
      judul: "Kerja Bakti Pembersihan Saluran Air & Lingkungan",
      kategori: "Kerja Bakti",
      tanggal: dateIso,
      waktu: "07:00 - 09:30 WIB",
      lokasi: "Sepanjang Gang RT 05 RW 02",
      deskripsi:
        "Mohon partisipasi seluruh kepala keluarga membawa peralatan kebersihan (sapu, cangkul, sabit) untuk menjaga kelancaran drainase.",
      status: "Mendatang",
    },
    {
      kodeagenda: `AGD-${ym}-002`,
      judul: "Kumpulan Rutin Warga & Kocok Arisan Bulan Berjalan",
      kategori: "Kumpulan",
      tanggal: dateIso,
      waktu: "19:30 - 21:30 WIB",
      lokasi: "Rumah Bpk. Wahyu Hidayat (Blok A No. 03)",
      deskripsi:
        "Pembahasan laporan kas bulanan, evaluasi keamanan ronda, serta pengocokan arisan RT periode berikutnya.",
      status: "Mendatang",
    },
  ]);

  await db.insert(galeri).values([
    {
      kodegaleri: `GLR-${ym}-001`,
      judul: "Gotong Royong Pemasangan Lampu Jalan Lingkungan",
      tipe: "Foto",
      mediaurl:
        "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=900&q=80",
      kategori: "Infrastruktur",
      tanggal: dateIso,
      deskripsi:
        "Warga Blok A dan B bergotong royong memasang lampu penerangan jalan lingkungan.",
    },
    {
      kodegaleri: `GLR-${ym}-002`,
      judul: "Rapat Koordinasi Pengurus & Tokoh Masyarakat RT 05",
      tipe: "Foto",
      mediaurl:
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
      kategori: "Kegiatan Warga",
      tanggal: dateIso,
      deskripsi:
        "Musyawarah perencanaan program kerja lingkungan dan transparansi kas RT.",
    },
  ]);

  await db.insert(regulasi).values([
    {
      koderegulasi: `REG-${ym}-001`,
      jenis: "Peraturan RT",
      nomordokumen: "01/PER-RT05/RW02/2026",
      judul: "Tata Tertib Tamu Menginap, Keamanan Siskamling & Kebersihan Lingkungan",
      tahun: String(yearNum),
      ringkasan:
        "Mengatur kewajiban lapor 1x24 jam bagi tamu menginap, jadwal piket ronda warga, serta larangan membuang sampah di saluran air.",
      fileurl: "",
    },
    {
      koderegulasi: `REG-${ym}-002`,
      jenis: "Surat Keputusan (SK)",
      nomordokumen: "02/SK-RT05/RW02/2026",
      judul: "Penetapan Besaran Iuran Kas Bulanan & Mekanisme Arisan RT 05 RW 02",
      tahun: String(yearNum),
      ringkasan:
        "Menetapkan iuran kas wajib sebesar Rp 25.000/KK per bulan serta ketentuan putaran arisan dan tuan rumah kumpulan.",
      fileurl: "",
    },
  ]);

  await db.insert(aspirasi).values([
    {
      kodeaspirasi: `ASP-${ym}-001`,
      namapengirim: "Warga Blok B",
      kategori: "Ide Pembangunan",
      judul: "Penambahan Cermin Cembung di Tikungan Gang Utama",
      isi: "Mohon dipertimbangkan pemasangan cermin cembung jalan di pertigaan gang Blok B agar pengendara motor lebih aman saat berpapasan.",
      status: "Ditinjau",
      tanggapanadmin:
        "Terima kasih atas usulannya. Akan dibahas pada rapat kumpulan RT bulan ini untuk pengadaan dari kas pembangunan.",
      bulan: monthNum,
      tahun: yearNum,
      tanggal: dateIso,
    },
    {
      kodeaspirasi: `ASP-${ym}-002`,
      namapengirim: "Ibu Sari (Blok A)",
      kategori: "Saran",
      judul: "Penjadwalan Fogging Berkala Menjelang Musim Hujan",
      isi: "Mengusulkan koordinasi dengan pihak Puskesmas/Desa untuk pencegahan DBD melalui PSN dan fogging.",
      status: "Selesai",
      tanggapanadmin:
        "Surat permohonan koordinasi PSN sudah dikirim ke bidan desa dan jadwal kerja bakti 3M sudah ditetapkan.",
      bulan: monthNum,
      tahun: yearNum,
      tanggal: dateIso,
    },
  ]);

  await db.insert(surat).values({
    kodetiket: `SRT-${ym}-001`,
    nomorsurat: `001/RT05-RW02/XII/${yearNum}`,
    jenissurat: "Surat Pengantar Domisili",
    namapemohon: "Slamet Riyadi",
    nik: "3302141205850001",
    nokk: "3302140502000006",
    tempatlahir: "Banyumas",
    tanggallahir: "1985-05-12",
    jeniskelamin: "Laki-laki",
    pekerjaan: "Wiraswasta",
    alamat: "Blok B No. 08, RT 05 RW 02, Desa Ajibarang Kulon",
    keperluan: "Pengurusan administrasi perpanjangan rekening bank",
    nohp: "081566778806",
    status: "Disetujui",
    catatanadmin: "Data sesuai arsip kependudukan RT 05.",
    tanggalpengajuan: dateIso,
    tanggaldisetujui: dateIso,
  });
}
