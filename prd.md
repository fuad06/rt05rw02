# PRD: Portal Digital & Manajemen Kas RT 05 RW 02, Desa Ajibarang Kulon

---
# ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
---

## 1. Nama Projek & Problem Statement
- **Nama Aplikasi:** Portal Digital RT 05 RW 02 — Desa Ajibarang Kulon
- **Target Domain:** `rt05rw02.vercel.app` (dicek ketersediaannya sebelum deploy)
- **Masalah yang Diselesaikan:**
  1. Pengelolaan administrasi surat pengantar warga masih manual dan lambat dilacak statusnya.
  2. Transparansi keuangan kas RT, APB-RT, iuran bulanan warga, dan dokumen kegiatan belum terpusat sehingga sulit diakses warga kapan saja.
  3. Penentuan kocok arisan dan ketempatan kumpulan RT masih dilakukan manual tanpa riwayat digital yang jelas.
  4. Pengumuman kegiatan, berita, agenda rapat/kerja bakti, regulasi RT, dan penyampaian aspirasi warga belum terdokumentasi rapi termasuk rekap bulanan siap cetak (PDF).
  5. Kebutuhan menjaga privasi nomor HP warga agar tetap aman bagi Admin dan tidak terekspos sembarangan di halaman publik.

## 2. Peran Pengguna (User Roles)
1. **Warga / Pengunjung Publik (Tanpa Login):**
   - Melihat halaman beranda, profil & peta wilayah RT, struktur pemerintahan RT, grafik/statistik kependudukan agregat (tanpa nomor HP warga), riwayat & status putaran arisan RT, dan transparansi anggaran/Bank Data Kas RT.
   - Membaca berita/artikel, melihat agenda kegiatan, membuka galeri foto & video, serta mengunduh/melihat arsip Dokumen Regulasi (Peraturan RT & SK RT).
   - Mengajukan **Surat Pengantar Online** (mendapat kode tiket tracking & mencetak PDF jika sudah disetujui Admin).
   - Mengirimkan saran/pengaduan/ide pembangunan di **Pojok Warga / Aspirasi** dan melihat rekap aspirasi bulanan (dapat disimpan PDF/dicetak).
2. **Admin / Pengurus RT (Login Wajib):**
   - Mengelola seluruh data master dan operasional melalui **Dashboard Admin** (terproteksi sesi aman):
     - Edit Profil RT (Visi, Misi, Koordinat Peta, Batas Wilayah, Tipologi/Klasifikasi).
     - CRUD Pengurus / Struktur Organisasi (Ketua RT, Sekretaris, Bendahara, Seksi) & CRUD Data Warga (termasuk No. HP pribadi, jenis kelamin, No. KK, blok/alamat, status peserta arisan).
     - Mengocok **Arisan RT & Ketempatan Kumpulan RT** secara interaktif dengan sistem anti-ulang dalam 1 putaran.
     - CRUD **Bank Data / Transparansi Anggaran** (APB-RT, Pemasukan, Pengeluaran, Dokumen Kegiatan).
     - CRUD **Iuran Kas Bulanan Warga** (per KK/warga, status lunas/belum lunas — otomatis tersinkron ke jurnal pemasukan Kas RT).
     - CRUD Berita & Artikel, Agenda Kegiatan, Galeri Foto & Video, serta Dokumen Regulasi (Peraturan RT & SK RT).
     - Memproses pengajuan **Surat Online** (ubah status Menunggu/Diproses/Disetujui/Ditolak & terbitkan nomor surat otomatis).
     - Menanggapi **Pojok Warga / Aspirasi** serta mencetak/save PDF rekap bulanan aspirasi & laporan keuangan.

## 3. Arsitektur & Lingkungan Kerja
- **Mode Setup:** Mode A — Full Otomatis oleh Antigravity.
- **Frontend & Backend:** Next.js (App Router, TypeScript, Tailwind CSS) — arsitektur modular terstruktur.
- **Database Cloud:** Neon PostgreSQL **Region Singapore (`aws-ap-southeast-1`)**.
- **ORM & Migrasi:** Drizzle ORM + `@neondatabase/serverless` + `drizzle-kit`.
- **Autentikasi Admin:** Session cookie `HttpOnly` bertanda tangan HMAC-SHA256 + password di-hash (`scrypt`/Node `crypto`) tersimpan aman di tabel `adminusers` serta secret dari environment variable.
- **Hosting & Repositori:** GitHub (**Public Repository**) & Vercel (`rt05rw02.vercel.app`).
- **Strategi Media & Cetak PDF:**
  - Foto galeri/dokumen mendukung kompresi gambar otomatis di browser (Data URL WebP/JPEG ringkas) maupun URL eksternal serta embed YouTube/tautan video agar 100% kompatibel dengan Vercel Serverless tanpa storage eksternal berbayar.
  - Ekspor & cetak PDF menggunakan lembar cetak khusus berbasis `@media print` yang rapi (kop surat resmi RT 05 RW 02 Desa Ajibarang Kulon, tabel terstruktur, tanda tangan Ketua RT) + tombol "Cetak / Simpan PDF" (`window.print()`).
- **Target Perangkat & Estetika Desain (Sesuai Gambar Referensi):**
  - **Responsif Keduanya (HP & PC/Laptop):** Mobile-first dengan navbar pintar + menu overflow/drawer di kanan agar rapi di layar kecil maupun lebar.
  - **Palet & Layout Referensi:** Dominasi putih bersih dan latar soft ice-teal (`#F0FDFA` / `#E6F7F8`), warna aksen utama **Teal/Cyan** (`#0E909C` / `#0D9488`), kontras **Deep Navy** (`#0F2937`), tipografi tegas dengan headline dua warna, floating 4-column stat strip card di bawah hero, grid kartu fitur 2×3 dengan badge ikon vektor SVG pastel dan tombol panah bulat, banner CTA bawah, serta footer navy gelap.
  - **Standar ZettBOT:** Bebas data dummy hardcode di frontend (100% dinamis dari Neon DB), ikon SVG tajam (anti-emoji berlebihan), search/filter/pagination dieksekusi di backend, cache memori di frontend dengan invalidasi otomatis saat mutasi data.

## 4. Alur Kerja Aplikasi
1. **Alur Warga Mengakses Portal:**
   - Membuka beranda `rt05rw02.vercel.app` -> melihat ringkasan 4 metrik RT (Total Warga, Total KK, Saldo Kas RT, Agenda/Layanan) & 6 kartu modul utama.
   - Berpindah ke menu Profil & Statistik, Bank Data & Iuran, Arisan RT, Informasi/Agenda/Galeri, Regulasi, Layanan Surat, atau Pojok Aspirasi dengan cepat.
2. **Alur Layanan Surat Online (Layanan Mandiri):**
   - Warga memilih jenis surat pengantar (Domisili, Pengantar KTP/KK, SKCK, Keterangan Usaha, Keterangan Tidak Mampu, Lainnya), mengisi NIK/Nama/Keperluan, dan mengirim form.
   - Sistem menghasilkan **Kode Tiket Otomatis** (`SRT-YYYYMM-XXX`) dengan status awal `Menunggu`.
   - Admin login -> meninjau pengajuan -> klik **Setujui** -> backend otomatis menerbitkan **Nomor Surat Resmi** sekuensial (`XXX/RT05-RW02/BLN/TAHUN`).
   - Warga mengecek kode tiket di tab "Cek Status Surat" -> jika status `Disetujui`, tombol **Cetak / Simpan PDF** muncul dengan kop surat resmi RT 05 RW 02 Desa Ajibarang Kulon.
3. **Alur Arisan RT & Ketempatan:**
   - Warga yang aktif terdaftar sebagai peserta arisan tampil pada roda/kotak undian.
   - Admin membuka menu **Arisan RT** -> memilih periode bulan/tahun -> menekan tombol **Kocok Arisan & Ketempatan**.
   - Sistem mengacak peserta yang belum mendapat arisan / belum ketempatan di putaran aktif -> hasil pemenang & tuan rumah kumpulan langsung tersimpan ke database dengan kode `ARS-YYYYMM-XXX` dan muncul di riwayat publik.
4. **Alur Iuran Kas Warga & Bank Data (Sinkronisasi Akuntansi):**
   - Admin mencatat pembayaran iuran bulanan warga pada modul **Iuran Kas**.
   - Ketika iuran ditandai `Lunas`, sistem dalam satu transaksi database otomatis membuat catatan pemasukan di **Bank Data / Jurnal Kas RT** dengan kode `IUR-YYYYMM-XXX` (dan jika dibatalkan/dihapus, jurnal terkait ikut disinkronkan secara aman).
5. **Alur Pojok Warga / Aspirasi & Rekap Bulanan PDF:**
   - Warga mengirim saran/pengaduan/ide pembangunan -> mendapat kode tiket `ASP-YYYYMM-XXX`.
   - Admin dapat mengubah status tindak lanjut (`Baru`, `Ditinjau`, `Selesai`) dan memberi tanggapan resmi.
   - Warga maupun Admin dapat memilih filter Bulan/Tahun pada tab **Rekap Bulanan Aspirasi** dan menekan **Cetak / Save PDF** untuk mengunduh/mencetak laporan rekap resmi.

## 5. Desain Basis Data (Neon PostgreSQL + Drizzle ORM)
Seluruh tabel menggunakan nama bersih tanpa karakter `_` (sesuai standar penamaan rapi lintas modul ZettBOT):

1. **`adminusers`** (Akun Admin Pengurus RT)
   - `id` (serial PK), `username` (text unique), `nama` (text), `jabatan` (text), `passwordhash` (text), `createdat` (timestamp)
2. **`profilrt`** (Profil Wilayah RT 05 RW 02)
   - `id` (serial PK), `namart` (text), `desa` (text), `kecamatan` (text), `kabupaten` (text), `visi` (text), `misi` (text), `tipologi` (text), `batasutara` (text), `batasselatan` (text), `batastimur` (text), `batasbarat` (text), `latitude` (text), `longitude` (text), `alamatsekretariat` (text), `notelepon` (text), `email` (text), `updatedat` (timestamp)
3. **`pengurus`** (Struktur Pemerintahan & Organisasi RT)
   - `id` (serial PK), `nama` (text), `jabatan` (text), `bidang` (text), `notelepon` (text), `periode` (text), `urutan` (integer), `fotourl` (text), `createdat` (timestamp)
4. **`warga`** (Data Kependudukan & Peserta Arisan — No. HP dilindungi hanya untuk Admin)
   - `id` (serial PK), `kodewarga` (text unique, `WRG-YYYYMM-XXX`), `nokk` (text), `namalengkap` (text), `jeniskelamin` (text: `Laki-laki` / `Perempuan`), `nohp` (text), `alamatblok` (text), `statushunian` (text: `Tetap` / `Kontrak`), `pesertaarisan` (boolean), `statusaktif` (boolean), `createdat` (timestamp)
5. **`arisan`** (Riwayat Kocok Arisan & Ketempatan Kumpulan RT)
   - `id` (serial PK), `kodearisan` (text unique, `ARS-YYYYMM-XXX`), `putaran` (integer), `periodebulan` (text), `tanggalundi` (text), `pemenangid` (integer FK -> warga.id), `namapemenang` (text), `ketempatanid` (integer FK -> warga.id), `namaketempatan` (text), `nominalarisan` (integer), `catatan` (text), `createdat` (timestamp)
6. **`kasrt`** (Bank Data & Transparansi Anggaran / APB-RT)
   - `id` (serial PK), `kodekas` (text unique, `KAS-YYYYMM-XXX`), `tanggal` (text), `jenis` (text: `Pemasukan` / `Pengeluaran`), `kategori` (text), `uraian` (text), `anggaranrencana` (integer), `nominal` (integer), `lampiranurl` (text), `sumberref` (text), `createdat` (timestamp)
7. **`iuran`** (Fitur 5: Iuran Kas Bulanan Warga per KK/Warga)
   - `id` (serial PK), `kodeiuran` (text unique, `IUR-YYYYMM-XXX`), `wargaid` (integer FK -> warga.id), `namawarga` (text), `nokk` (text), `bulan` (integer), `tahun` (integer), `nominal` (integer), `statusbayar` (text: `Lunas` / `Belum Lunas`), `tanggalbayar` (text), `kasref` (text), `createdat` (timestamp)
8. **`berita`** (Berita & Pengumuman RT)
   - `id` (serial PK), `kodeberita` (text unique, `BRT-YYYYMM-XXX`), `judul` (text), `kategori` (text: `Berita` / `Pengumuman` / `Pembangunan`), `ringkasan` (text), `isi` (text), `gambarurl` (text), `penulis` (text), `tanggalterbit` (text), `penting` (boolean), `createdat` (timestamp)
9. **`agenda`** (Agenda Kegiatan RT)
   - `id` (serial PK), `kodeagenda` (text unique, `AGD-YYYYMM-XXX`), `judul` (text), `kategori` (text: `Rapat RT` / `Kerja Bakti` / `Hari Besar` / `Kumpulan`), `tanggal` (text), `waktu` (text), `lokasi` (text), `deskripsi` (text), `status` (text: `Mendatang` / `Berlangsung` / `Selesai`), `createdat` (timestamp)
10. **`galeri`** (Galeri Foto & Video Kegiatan)
    - `id` (serial PK), `kodegaleri` (text unique, `GLR-YYYYMM-XXX`), `judul` (text), `tipe` (text: `Foto` / `Video`), `mediaurl` (text), `kategori` (text: `Kegiatan Warga` / `Infrastruktur` / `Acara RT`), `tanggal` (text), `deskripsi` (text), `createdat` (timestamp)
11. **`surat`** (Layanan Surat Online Mandiri)
    - `id` (serial PK), `kodetiket` (text unique, `SRT-YYYYMM-XXX`), `nomorsurat` (text), `jenissurat` (text), `namapemohon` (text), `nik` (text), `nokk` (text), `tempatlahir` (text), `tanggallahir` (text), `jeniskelamin` (text), `pekerjaan` (text), `alamat` (text), `keperluan` (text), `nohp` (text), `status` (text: `Menunggu` / `Diproses` / `Disetujui` / `Ditolak`), `catatanadmin` (text), `tanggalpengajuan` (text), `tanggaldisetujui` (text), `createdat` (timestamp)
12. **`regulasi`** (Dokumen Regulasi: Peraturan RT & SK RT)
    - `id` (serial PK), `koderegulasi` (text unique, `REG-YYYYMM-XXX`), `jenis` (text: `Peraturan RT` / `Surat Keputusan (SK)` / `Dokumen Kegiatan`), `nomordokumen` (text), `judul` (text), `tahun` (text), `ringkasan` (text), `fileurl` (text), `createdat` (timestamp)
13. **`aspirasi`** (Pojok Warga: Saran, Pengaduan, Ide Pembangunan)
    - `id` (serial PK), `kodeaspirasi` (text unique, `ASP-YYYYMM-XXX`), `namapengirim` (text), `kategori` (text: `Saran` / `Pengaduan` / `Ide Pembangunan`), `judul` (text), `isi` (text), `status` (text: `Baru` / `Ditinjau` / `Selesai`), `tanggapanadmin` (text), `bulan` (integer), `tahun` (integer), `tanggal` (text), `createdat` (timestamp)

## 6. Aturan Validasi & Logika Khusus
- **Keamanan & Privasi No. HP Warga:**
  - Endpoint publik (`/api/statistik`, `/api/warga` publik) DILARANG mengembalikan kolom `nohp` maupun `nokk` mentah. Hanya data agregat (jumlah total warga, jumlah KK unik, rasio Laki-laki/Perempuan, sebaran blok) yang dikirim ke publik.
  - Endpoint detail warga (`/api/admin/warga`) wajib memverifikasi session cookie Admin yang valid sebelum mengembalikan daftar warga beserta `nohp`.
- **Penomoran Kode Unik Sekuensial Anti-Tabrakan:**
  - Seluruh generator kode (`WRG-YYYYMM-XXX`, `ARS-YYYYMM-XXX`, `KAS-YYYYMM-XXX`, `IUR-YYYYMM-XXX`, `SRT-YYYYMM-XXX`, `ASP-YYYYMM-XXX`, dll.) dihitung di sisi backend dengan membaca `MAX` urutan bulan berjalan (bukan `COUNT(*)`), dan dibungkus penanganan konflik/retry transaksi agar aman dari tabrakan.
- **Anti-Duplikasi Putaran Arisan:**
  - Saat kocok arisan pada suatu `putaran`, sistem menyaring peserta aktif (`pesertaarisan = true` dan `statusaktif = true`) yang belum menjadi pemenang maupun ketempatan pada `putaran` tersebut. Jika seluruh peserta sudah mendapat giliran, sistem otomatis menaikkan ke `putaran` berikutnya (atau memberi opsi reset putaran baru).
- **Sinkronisasi Iuran -> Kas RT:**
  - Penambahan iuran berstatus `Lunas` otomatis mencatat pemasukan ke `kasrt` dengan `sumberref = kodeiuran`.
- **Search, Filter & Pagination Backend:**
  - Semua daftar data mendukung `page`, `limit`, `search`, dan `filter` di query SQL backend (PostgreSQL `ILIKE` + `LIMIT`/`OFFSET`), bukan memfilter seluruh database di frontend.
- **Anti-Freeze UI & Cache:**
  - Semua tombol submit menampilkan status loading dan wajib memulihkan tombol pada blok `catch`/`finally`. Tidak ada `alert()`/`confirm()` bawaan browser — seluruh konfirmasi dan notifikasi memakai Toast & Modal kustom.

## 7. Rencana Antarmuka (Halaman & Komponen Utama)
1. **Beranda (`/`)**: Desain sesuai gambar referensi (Navbar + CTA Login Admin, Hero 2 Kolom + Ilustrasi SVG, Floating 4-Column Stat Card, Grid 2×3 Layanan Utama RT 05 RW 02, Banner CTA Bawah, Footer Navy).
2. **Profil & Kependudukan (`/profil`)**: Visi & Misi, Peta Wilayah interaktif + Batas Wilayah + Tipologi RT, Struktur Organisasi Pemerintahan RT, serta Grafik & Statistik Kependudukan (tanpa ekspos No. HP publik).
3. **Keuangan, Iuran & Arisan (`/keuangan`)**:
   - Tab **Bank Data & APB-RT**: Ringkasan Total Pemasukan, Pengeluaran, Saldo Kas, Grafik Perbandingan, dan Tabel Transaksi + Dokumen Kegiatan.
   - Tab **Iuran Warga**: Cek status iuran bulanan warga per bulan/tahun (hanya inisial/blok atau status rekap aman, detail penuh di Admin).
   - Tab **Arisan RT**: Daftar peserta, riwayat pemenang arisan & ketempatan kumpulan RT.
4. **Informasi, Agenda & Galeri (`/informasi`)**: Berita & Pengumuman RT (dengan search & filter kategori), Kalender/Daftar Agenda Kegiatan RT, serta Galeri Foto & Video.
5. **Layanan Mandiri, Regulasi & Aspirasi (`/layanan`)**:
   - Tab **Layanan Surat Online**: Form pengajuan surat pengantar + Cek Tiket Status + Cetak/Save PDF Surat Pengantar Resmi RT 05 RW 02.
   - Tab **Dokumen Regulasi**: Arsip Peraturan RT & SK RT (pencarian & preview/unduh).
   - Tab **Pojok Warga / Aspirasi**: Form kirim saran/pengaduan/ide + daftar aspirasi & tanggapan + **Rekap Bulanan Save PDF / Cetak Print**.
6. **Halaman Login Admin (`/login`)** & **Dashboard Admin (`/admin`)**:
   - Login Admin aman (username & password).
   - Panel manajemen terpadu berbasis tab/sidebar responsif untuk mengelola seluruh modul (Profil RT, Pengurus, Data Warga + No. HP, Kocok Arisan Interaktif, Bank Data Kas/APB-RT, Iuran Warga, Berita, Agenda, Galeri, Persetujuan Surat Online, Regulasi, dan Tanggapan/Rekap Aspirasi).

## 8. Kriteria Pengujian
- [ ] **Koneksi & Skema Neon Singapore:** Database terbentuk di `aws-ap-southeast-1`, seluruh 13 tabel berhasil di-push via Drizzle tanpa error, dan seed data awal RT 05 RW 02 Ajibarang Kulon terisi otomatis secara idempoten.
- [ ] **Keamanan & Privasi:** Halaman publik tidak membocorkan nomor HP warga; `/admin` memblokir akses jika belum login.
- [ ] **Layanan Surat Online:** Pengajuan surat menghasilkan tiket `SRT-...`, Admin menyetujui, nomor surat resmi terbit otomatis, dan tampilan Cetak/Save PDF rapi.
- [ ] **Arisan RT:** Fitur kocok arisan berhasil memilih pemenang & ketempatan tanpa duplikasi putaran dan tersimpan permanen di database.
- [ ] **Iuran & Bank Data:** Pembayaran iuran lunas otomatis menambah saldo & catatan pemasukan di Bank Data Kas RT.
- [ ] **Pojok Aspirasi & Rekap PDF:** Warga dapat mengirim aspirasi, memfilter rekap bulanan, dan mencetak / menyimpan PDF.
- [ ] **Build & Deploy:** `npm run build` lolos tanpa error TypeScript/ESLint, kode ter-push ke GitHub Public, dan website live bersih di Vercel (`*.vercel.app`).

---
# ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
---

## Status Arsitektur & Lingkungan Aktif
- **Status Saat Ini:** Live Production (`https://rt05rw02.vercel.app`).
- **Stack Terpilih:** Next.js 16.5 App Router (TypeScript + Tailwind CSS) + Drizzle ORM + Neon PostgreSQL (`aws-ap-southeast-1` Singapore, project `rt05rw02-db`) + Vercel Hosting + GitHub Public Repository (`https://github.com/fuad06/rt05rw02`).

## Skema Kolom Database Terkini
- 13 Tabel Utama: `adminusers`, `profilrt`, `pengurus`, `warga` (memiliki kolom `nik` dan `nokk` terpisah), `arisan`, `kasrt`, `iuran`, `berita`, `agenda`, `galeri`, `surat`, `regulasi`, `aspirasi`.

## Logika Bisnis & Formula Hitung Berlaku
- Saldo Kas RT = `SUM(Pemasukan kasrt) - SUM(Pengeluaran kasrt)`.
- Iuran Lunas pada modul `iuran` otomatis menghasilkan record `Pemasukan` pada `kasrt` dengan `sumberref = kodeiuran`.
- Nomor HP, NIK, dan Nomor KK warga hanya diizinkan tampil pada sesi terautentikasi Admin.
- Penomoran entitas otomatis menggunakan format `PREFIX-YYYYMM-XXX` (`MAX + 1` per periode bulan di backend).
- Seed database menggunakan atomic guard `onConflictDoNothing` pada `profilrt.id = 1` agar aman terhadap request konkuren.

## Log Pembaruan Resmi
- **v1.0 (Initial Launch):** Implementasi penuh Portal Digital & Manajemen Kas RT 05 RW 02 Desa Ajibarang Kulon, database Neon Singapore, fitur Iuran Kas Bulanan Warga, cetak PDF Surat Pengantar & Rekap Aspirasi Bulanan, serta deploy live ke `https://rt05rw02.vercel.app`.
- **v1.1 (Navbar Cleanup):** Menghapus tombol dropdown `Lainnya ...` pada navbar desktop di `src/components/PortalShell.tsx` agar bilah navigasi lebih ringkas karena semua sub-fitur sudah tersedia melalui menu utama dan tab halaman.
- **v1.2 (Surat SKU/SKTM & Kolom NIK Terpisah):** Mengubah jenis surat menjadi `Surat Pengantar SKU` & `Surat Pengantar SKTM`; menambahkan kolom `nik` terpisah pada tabel `warga` (non-destruktif) agar hitungan Kepala Keluarga dari `nokk` tetap akurat, menyelaraskan label form & tabel menjadi `NIK (16 Digit)`, `No. HP / WhatsApp`, `Nomor Rumah`, serta `Nomor Rumah & NIK`.
- **v1.3 (Layout Modernization & Admin App-Shell):** Pembaruan tata letak berbasis UI/UX Pro Max & ZettBOT: token CSS semantik, ring fokus aksesibel, `prefers-reduced-motion`, *skip-link*, footer 3 kolom, komponen `PageHeader` dengan breadcrumb & *segmented pill tabs*, *skeleton loading* di Beranda, tabel berbingkai responsif, label eksplisit pada semua input form, dan tata letak **Admin App-Shell** (sidebar kiri terkelompok di desktop + KPI strip).
- **v1.4 (Import CSV Data Warga):** Penambahan fitur **Import CSV Massal** pada kartu *Tambah Warga Baru* ([AdminWargaArisan.tsx](file:///c:/Users/FARICOM/.gemini/antigravity-ide/KAS%20RT%2005%20RW%2002/src/components/admin/AdminWargaArisan.tsx)) dengan pengunduhan template CSV, parser koma/titik-koma (`csv-warga.ts`), serta endpoint batch `/api/warga/import` yang menerbitkan kode `WRG-YYYYMM-XXX` berurutan dan menolak duplikat NIK.
