// aku ingin kamu membuatkan aku sebuah halaman menu kelas yang nanti atasnya berisi detail kelas dan di bawahnya akan ada sebuah navbar (jadi nanti detail kelas dan navbar akan jadi satu ya  ,untuk navbar nantinya isinya ada 3 yaitu Murid ,Tugas,Materi,)dan jangan lupa ada tombol kembali

// ini database nya sebagai acuan generator client {
//   provider = "prisma-client-js"
// }

// datasource db {
//   provider = "mysql"
// }

// model anggota_kelas {
//   id_anggota     String    @id @db.Char(36)
//   id_kelas       String    @db.Char(36)
//   id_siswa       String    @db.Char(36)
//   bergabung_pada DateTime? @default(now()) @db.DateTime(0)
//   kelas          kelas     @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "anggota_kelas_ibfk_1")
//   pengguna       pengguna  @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "anggota_kelas_ibfk_2")

//   @@unique([id_kelas, id_siswa], map: "id_kelas")
//   @@index([id_siswa], map: "id_siswa")
// }

// model jawaban_soal {
//   id_jawaban     String         @id @db.Char(36)
//   id_percobaan   String         @db.Char(36)
//   id_soal        String         @db.VarChar(50)
//   jawaban        Json?
//   benar          Boolean?
//   poin_diperoleh Decimal?       @default(0.00) @db.Decimal(6, 2)
//   percobaan_kuis percobaan_kuis @relation(fields: [id_percobaan], references: [id_percobaan], onDelete: NoAction, onUpdate: NoAction, map: "jawaban_soal_ibfk_1")

//   @@unique([id_percobaan, id_soal], map: "id_percobaan")
// }

// model kelas {
//   id_kelas       String           @id @db.Char(36)
//   id_guru        String           @db.Char(36)
//   nama_kelas     String           @db.VarChar(100)
//   deskripsi      String?          @db.Text
//   kode_gabung    String           @unique(map: "kode_gabung") @db.VarChar(20)
//   dibuat_pada    DateTime?        @default(now()) @db.DateTime(0)
//   maksimal_murid Int              @default(200)
//   anggota_kelas  anggota_kelas[]
//   pengguna       pengguna         @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "kelas_ibfk_1")
//   sasaran_materi sasaran_materi[]
//   sasaran_tugas  sasaran_tugas[]

//   @@index([id_guru], map: "id_guru")
// }

// model materi {
//   id_materi      String           @id @db.Char(36)
//   id_guru        String           @db.Char(36)
//   judul          String           @db.VarChar(150)
//   deskripsi      String?          @db.Text
//   alamat_file    String?          @db.VarChar(500)
//   jenis_file     String?          @db.VarChar(30)
//   dibuat_pada    DateTime?        @default(now()) @db.DateTime(0)
//   pengguna       pengguna         @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "materi_ibfk_1")
//   sasaran_materi sasaran_materi[]

//   @@index([id_guru], map: "id_guru")
// }

// model modul_belajar {
//   id_modul    String      @id @db.Char(36)
//   judul       String      @db.VarChar(100)
//   deskripsi   String?     @db.Text
//   gambar      String?     @db.VarChar(500)
//   dibuat_pada DateTime?   @default(now()) @db.DateTime(0)
//   pelajaran   pelajaran[]
// }

// model paket_soal {
//   id_paket_soal String    @id @db.Char(36)
//   id_tugas      String    @unique(map: "id_tugas") @db.Char(36)
//   versi_skema   Int?      @default(1)
//   konten_soal   Json
//   kunci_jawaban Json
//   dibuat_pada   DateTime? @default(now()) @db.DateTime(0)
//   tugas         tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "paket_soal_ibfk_1")
// }

// model pelajaran {
//   id_pelajaran         String                 @id @db.Char(36)
//   id_modul             String                 @db.Char(36)
//   judul                String                 @db.VarChar(150)
//   deskripsi            String?                @db.Text
//   urutan               Int?                   @default(1)
//   konten               Json?
//   modul_belajar        modul_belajar          @relation(fields: [id_modul], references: [id_modul], onDelete: NoAction, onUpdate: NoAction, map: "pelajaran_ibfk_1")
//   perkembangan_belajar perkembangan_belajar[]

//   @@index([id_modul], map: "id_modul")
// }

// enum Peran {
//   GURU
//   MURID
// }

// model pengguna {
//   id_pengguna          String                 @id @default(uuid()) @db.Char(36)
//   nama                 String                 @db.VarChar(100)
//   email                String                 @unique(map: "email") @db.VarChar(150)
//   id_google            String?                @unique(map: "id_google") @db.VarChar(255)
//   alamat               String?                @db.Text
//    foto_profil   String?       @db.VarChar(255)
//   umur                 Int?
//    peran       Peran
//   nomor_telepon        String?                @db.VarChar(20)
//   dibuat_pada          DateTime?              @default(now()) @db.DateTime(0)
//   password             String?                @db.VarChar(255)
//   anggota_kelas        anggota_kelas[]
//   kelas                kelas[]
//   materi               materi[]
//   pengguna_peran       pengguna_peran[]
//   pengumpulan_tugas    pengumpulan_tugas[]
//   penilaian            penilaian[]
//   percobaan_kuis       percobaan_kuis[]
//   perkembangan_belajar perkembangan_belajar[]
//   sasaran_materi       sasaran_materi[]
//   sasaran_tugas        sasaran_tugas[]
//   tugas                tugas[]
// }

// model pengguna_peran {
//   id_pengguna String   @db.Char(36)
//   id_peran    Int
//   pengguna    pengguna @relation(fields: [id_pengguna], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "pengguna_peran_ibfk_1")
//   peran       peran    @relation(fields: [id_peran], references: [id_peran], onDelete: NoAction, onUpdate: NoAction, map: "pengguna_peran_ibfk_2")

//   @@id([id_pengguna, id_peran])
//   @@index([id_peran], map: "id_peran")
// }

// model pengumpulan_tugas {
//   id_pengumpulan   String     @id @db.Char(36)
//   id_tugas         String     @db.Char(36)
//   id_siswa         String     @db.Char(36)
//   jawaban_teks     String?    @db.Text
//   alamat_file      String?    @db.VarChar(500)
//   status           String?    @default("DIKUMPULKAN") @db.VarChar(30)
//   dikumpulkan_pada DateTime?  @default(now()) @db.DateTime(0)
//   tugas            tugas      @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "pengumpulan_tugas_ibfk_1")
//   pengguna         pengguna   @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "pengumpulan_tugas_ibfk_2")
//   penilaian        penilaian?

//   @@unique([id_tugas, id_siswa], map: "id_tugas")
//   @@index([id_siswa], map: "id_siswa")
// }

// model penilaian {
//   id_penilaian      String            @id @db.Char(36)
//   id_pengumpulan    String            @unique(map: "id_pengumpulan") @db.Char(36)
//   id_guru           String            @db.Char(36)
//   nilai             Decimal           @db.Decimal(6, 2)
//   umpan_balik       String?           @db.Text
//   dinilai_pada      DateTime?         @default(now()) @db.DateTime(0)
//   pengumpulan_tugas pengumpulan_tugas @relation(fields: [id_pengumpulan], references: [id_pengumpulan], onDelete: NoAction, onUpdate: NoAction, map: "penilaian_ibfk_1")
//   pengguna          pengguna          @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "penilaian_ibfk_2")

//   @@index([id_guru], map: "id_guru")
// }

// model peran {
//   id_peran       Int              @id @default(autoincrement())
//   nama_peran     String           @unique(map: "nama_peran") @db.VarChar(30)
//   pengguna_peran pengguna_peran[]
// }

// model percobaan_kuis {
//   id_percobaan  String         @id @db.Char(36)
//   id_tugas      String         @db.Char(36)
//   id_siswa      String         @db.Char(36)
//   status        String?        @default("BERLANGSUNG") @db.VarChar(30)
//   nilai         Decimal?       @db.Decimal(6, 2)
//   waktu_mulai   DateTime?      @default(now()) @db.DateTime(0)
//   waktu_selesai DateTime?      @db.DateTime(0)
//   jawaban_soal  jawaban_soal[]
//   tugas         tugas          @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "percobaan_kuis_ibfk_1")
//   pengguna      pengguna       @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "percobaan_kuis_ibfk_2")

//   @@index([id_siswa], map: "id_siswa")
//   @@index([id_tugas], map: "id_tugas")
// }

// model perkembangan_belajar {
//   id_perkembangan   String    @id @db.Char(36)
//   id_siswa          String    @db.Char(36)
//   id_pelajaran      String    @db.Char(36)
//   status            String?   @default("BELUM_DIMULAI") @db.VarChar(30)
//   diselesaikan_pada DateTime? @db.DateTime(0)
//   pengguna          pengguna  @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "perkembangan_belajar_ibfk_1")
//   pelajaran         pelajaran @relation(fields: [id_pelajaran], references: [id_pelajaran], onDelete: NoAction, onUpdate: NoAction, map: "perkembangan_belajar_ibfk_2")

//   @@unique([id_siswa, id_pelajaran], map: "id_siswa")
//   @@index([id_pelajaran], map: "id_pelajaran")
// }

// /// This table contains check constraints and requires additional setup for migrations. Visit https://pris.ly/d/check-constraints for more info.
// model sasaran_materi {
//   id_sasaran_materi String    @id @db.Char(36)
//   id_materi         String    @db.Char(36)
//   id_kelas          String?   @db.Char(36)
//   id_siswa          String?   @db.Char(36)
//   materi            materi    @relation(fields: [id_materi], references: [id_materi], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_1")
//   kelas             kelas?    @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_2")
//   pengguna          pengguna? @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_materi_ibfk_3")

//   @@index([id_kelas], map: "id_kelas")
//   @@index([id_materi], map: "id_materi")
//   @@index([id_siswa], map: "id_siswa")
// }

// /// This table contains check constraints and requires additional setup for migrations. Visit https://pris.ly/d/check-constraints for more info.
// model sasaran_tugas {
//   id_sasaran String    @id @db.Char(36)
//   id_tugas   String    @db.Char(36)
//   id_kelas   String?   @db.Char(36)
//   id_siswa   String?   @db.Char(36)
//   tugas      tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_1")
//   kelas      kelas?    @relation(fields: [id_kelas], references: [id_kelas], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_2")
//   pengguna   pengguna? @relation(fields: [id_siswa], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "sasaran_tugas_ibfk_3")

//   @@index([id_kelas], map: "id_kelas")
//   @@index([id_siswa], map: "id_siswa")
//   @@index([id_tugas], map: "id_tugas")
// }

// model tugas {
//   id_tugas          String              @id @db.Char(36)
//   id_guru           String              @db.Char(36)
//   judul             String              @db.VarChar(150)
//   deskripsi         String?             @db.Text
//   jenis_tugas       String              @db.VarChar(30)
//   tenggat_waktu     DateTime?           @db.DateTime(0)
//   status            String?             @default("DRAF") @db.VarChar(20)
//   dibuat_pada       DateTime?            @default(now()) @db.DateTime(0)

//   paket_soal        paket_soal?
//   pengumpulan_tugas pengumpulan_tugas[]
//   percobaan_kuis    percobaan_kuis[]
//   sasaran_tugas     sasaran_tugas[]

//   // Relasi tambahan
//   file_tugas        file_tugas[]
//   link_kuis         link_kuis?

//   pengguna          pengguna            @relation(fields: [id_guru], references: [id_pengguna], onDelete: NoAction, onUpdate: NoAction, map: "tugas_ibfk_1")

//   @@index([id_guru], map: "id_guru")
// }

// model file_tugas {
//   id_file      String   @id @default(uuid()) @db.Char(36)
//   id_tugas     String   @db.Char(36)
//   nama_file    String   @db.VarChar(255)
//   alamat_file  String   @db.VarChar(500)
//   jenis_file   String?  @db.VarChar(50)
//   ukuran_file  Int?
//   dibuat_pada  DateTime? @default(now()) @db.DateTime(0)

//   tugas        tugas    @relation(fields: [id_tugas], references: [id_tugas], onDelete: Cascade, onUpdate: NoAction)

//   @@index([id_tugas])
// }


// model link_kuis {
//   id_link_kuis String    @id @default(uuid()) @db.Char(36)
//   id_tugas     String    @unique @db.Char(36)
//   url_kuis     String    @db.VarChar(1000)
//   dibuat_pada  DateTime? @default(now()) @db.DateTime(0)

//   tugas        tugas     @relation(fields: [id_tugas], references: [id_tugas], onDelete: Cascade, onUpdate: NoAction)
// }

// untuk murid nantinya akan mengambil data costomehook yang dimana akan mengunkan id_kelas jadi setiap kelas murid bisa beda nanti aku akan kamu suruh buatkan setup dari controller before,route be dan server ,nanti kamu juga harus buat costomehook menggunkan querry client 

// nantinya murid bisa berupa card table dan  dikiri ada ikon detail yang akan bisa menagarah ke halaman profile milik murid

// untuk tugas nantinya akan mengambil data costomehook yang dimana akan mengunkan id_kelas jadi setiap kelas murid bisa beda untuk tugasnya ,jadi akan menggunkan sasaran_tugas di database data tugas mana yang dimiliki kelas ini dan harus mempunyai valiadasi jika error dan harus juga ada validasi pengguna apakah pengguna ini sudah benar atau belum  nanti aku akan kamu suruh buatkan setup dari controller be,route be dan server ,nanti kamu juga harus buat costomehook menggunkan querry client 


// dan nantinya disebalah pojok kiri akan ada tombol buat dan dibawahnya akan berisi card tugas yang sudah dibuat nantinya dicard akan ada tombol drowdown ikon  untuk menampilkan detail tugas,penilaian_tugas,dan juga edit tugas 

// untuk_penilaian tuags sendiri nantinya akan berisi data siswa yang sudah mengumpukan tugas dan yang belum akan ada dibawahnya 

// kalau yang sudah mengumpukan kita akan ada tombol nilai yang dimana akan berisi informasi murid dari tugas dan nama ,ada juga file yang dikirim siswa dan juga ada deskrpsi dari siswa setelah itu akan ada umpan balik dari guru dan penilaian dari guru

// untuk yang sudah dinilai akan ditaruh diatasnya yang sudah dinilai jadi harus di bagi yang belum mengumpulkan ,yang sudah mengumpulkan dan juga yang sudah dinilai

// dan sertakan juga ada ikon utuk pesan yang dimana akan menampilkan pesan dari murid dan nanti guru juga bisa membalasnya(tapi untuk ini database di schema belum ada jadi bisa tolong dibuatkan agar nanti tinggal migrate)



// untuk materi nantinya akan mengambil data costomehook yang dimana akan mengunkan id_kelas jadi setiap kelas murid bisa beda untuk tugasnya ,jadi akan menggunkan sasaran_materi di database data materi mana yang dimiliki kelas ini dan harus mempunyai valiadasi jika error dan harus juga ada validasi pengguna apakah pengguna ini sudah benar atau belum  nanti aku akan kamu suruh buatkan setup dari controller be,route be dan server ,nanti kamu juga harus buat costomehook menggunkan querry client 

// untuk card nya juga akan menampilkan judul dan deskripsi dan ada edit juga dan detailnya



// total ada 5 halama halaman utnuk nabar itu untuk outletnya dan 3 halaman untuk murid,tugas,materi 

//  1 untuk penilaian tugas nantinya (tolong buatkan juga halaman kembali pada saat dihalaamn ini ya)


import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import useKelasGuru from "../../../costomHook/KelasGuru";
// ==========================================
// MENU KELAS - LAYOUT INDUK
// ==========================================

const MenuKelas = ({ children }) => {
  const { id_kelas } = useParams();
  const navigate = useNavigate();

  const {
    kelas,
    isLoading,
    isError,
    error,
  } = useKelasGuru();

  // Cari kelas berdasarkan ID dari URL
  const kelasAktif = kelas.find(
    (item) => item.id_kelas === id_kelas
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
        <h2 className="font-semibold">Gagal mengambil data kelas</h2>
        <p className="mt-1 text-sm">
          {error?.response?.data?.message ||
            error?.message ||
            "Terjadi kesalahan."}
        </p>
      </div>
    );
  }

  // ==========================================
  // KELAS TIDAK DITEMUKAN
  // ==========================================

  if (!kelasAktif) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Kelas tidak ditemukan
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Data kelas tidak tersedia atau kelas sudah tidak ada.
        </p>

        <button
          onClick={() => navigate("/guru/kelas")}
          className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
        >
          Kembali ke Daftar Kelas
        </button>
      </div>
    );
  }

  // ==========================================
  // NAVBAR MENU
  // ==========================================

  const menu = [
    {
      label: "Murid",
      path: "PageDaftarMurid",
    },
    {
      label: "Tugas",
      path: "PageTugasKelas",
    },
    {
      label: "Materi",
      path: "PageMateriKelas",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6">

      {/* ======================================
          TOMBOL KEMBALI
      ====================================== */}

      <button
        onClick={() => navigate("/guru/kelas")}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-700"
      >
        <span className="text-xl">←</span>
        Kembali ke Daftar Kelas
      </button>

      {/* ======================================
          INFORMASI KELAS
      ====================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

          <div>
            <span className="mb-2 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
              Kelas Guru
            </span>

            <h1 className="text-2xl font-bold text-gray-900">
              {kelasAktif.nama_kelas}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
              {kelasAktif.deskripsi || "Belum ada deskripsi kelas."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-56">

            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-gray-500">
                Maksimal Murid
              </p>
              <p className="mt-1 text-xl font-bold text-blue-700">
                {kelasAktif.maksimal_murid ?? 200}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">
                Kode Kelas
              </p>
              <p className="mt-1 break-all text-sm font-bold text-gray-800">
                {kelasAktif.kode_gabung}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ======================================
          NAVBAR
      ====================================== */}

      <div className="border-b border-gray-200">

        <nav className="-mb-px flex gap-6 overflow-x-auto">

          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-2 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

        </nav>
      </div>

      {/* ======================================
          KONTEN CHILDREN / OUTLET
      ====================================== */}

      <div className="min-h-[400px]">
        {children ?? <Outlet context={{ kelas: kelasAktif }} />}
      </div>

    </div>
  );
};

export default MenuKelas;


