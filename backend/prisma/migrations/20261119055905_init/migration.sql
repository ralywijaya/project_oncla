-- CreateTable
CREATE TABLE `anggota_kelas` (
    `id_anggota` CHAR(36) NOT NULL,
    `id_kelas` CHAR(36) NOT NULL,
    `id_siswa` CHAR(36) NOT NULL,
    `bergabung_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_siswa`(`id_siswa`),
    UNIQUE INDEX `id_kelas`(`id_kelas`, `id_siswa`),
    PRIMARY KEY (`id_anggota`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `jawaban_soal` (
    `id_jawaban` CHAR(36) NOT NULL,
    `id_percobaan` CHAR(36) NOT NULL,
    `id_soal` VARCHAR(50) NOT NULL,
    `jawaban` JSON NULL,
    `benar` BOOLEAN NULL,
    `poin_diperoleh` DECIMAL(6, 2) NULL DEFAULT 0.00,

    UNIQUE INDEX `id_percobaan`(`id_percobaan`, `id_soal`),
    PRIMARY KEY (`id_jawaban`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kelas` (
    `id_kelas` CHAR(36) NOT NULL,
    `id_guru` CHAR(36) NOT NULL,
    `nama_kelas` VARCHAR(100) NOT NULL,
    `deskripsi` TEXT NULL,
    `kode_gabung` VARCHAR(20) NOT NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `kode_gabung`(`kode_gabung`),
    INDEX `id_guru`(`id_guru`),
    PRIMARY KEY (`id_kelas`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `materi` (
    `id_materi` CHAR(36) NOT NULL,
    `id_guru` CHAR(36) NOT NULL,
    `judul` VARCHAR(150) NOT NULL,
    `deskripsi` TEXT NULL,
    `alamat_file` VARCHAR(500) NULL,
    `jenis_file` VARCHAR(30) NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_guru`(`id_guru`),
    PRIMARY KEY (`id_materi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `modul_belajar` (
    `id_modul` CHAR(36) NOT NULL,
    `judul` VARCHAR(100) NOT NULL,
    `deskripsi` TEXT NULL,
    `gambar` VARCHAR(500) NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id_modul`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `paket_soal` (
    `id_paket_soal` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `versi_skema` INTEGER NULL DEFAULT 1,
    `konten_soal` JSON NOT NULL,
    `kunci_jawaban` JSON NOT NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `id_tugas`(`id_tugas`),
    PRIMARY KEY (`id_paket_soal`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pelajaran` (
    `id_pelajaran` CHAR(36) NOT NULL,
    `id_modul` CHAR(36) NOT NULL,
    `judul` VARCHAR(150) NOT NULL,
    `deskripsi` TEXT NULL,
    `urutan` INTEGER NULL DEFAULT 1,
    `konten` JSON NULL,

    INDEX `id_modul`(`id_modul`),
    PRIMARY KEY (`id_pelajaran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pengguna` (
    `id_pengguna` CHAR(36) NOT NULL,
    `nama` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `id_google` VARCHAR(255) NULL,
    `alamat` TEXT NULL,
    `foto_profil` VARCHAR(255) NULL,
    `umur` INTEGER NULL,
    `peran` ENUM('GURU', 'MURID') NOT NULL,
    `nomor_telepon` VARCHAR(20) NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `password` VARCHAR(255) NULL,

    UNIQUE INDEX `email`(`email`),
    UNIQUE INDEX `id_google`(`id_google`),
    PRIMARY KEY (`id_pengguna`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pengguna_peran` (
    `id_pengguna` CHAR(36) NOT NULL,
    `id_peran` INTEGER NOT NULL,

    INDEX `id_peran`(`id_peran`),
    PRIMARY KEY (`id_pengguna`, `id_peran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pengumpulan_tugas` (
    `id_pengumpulan` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `id_siswa` CHAR(36) NOT NULL,
    `jawaban_teks` TEXT NULL,
    `alamat_file` VARCHAR(500) NULL,
    `status` VARCHAR(30) NULL DEFAULT 'DIKUMPULKAN',
    `dikumpulkan_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_siswa`(`id_siswa`),
    UNIQUE INDEX `id_tugas`(`id_tugas`, `id_siswa`),
    PRIMARY KEY (`id_pengumpulan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `penilaian` (
    `id_penilaian` CHAR(36) NOT NULL,
    `id_pengumpulan` CHAR(36) NOT NULL,
    `id_guru` CHAR(36) NOT NULL,
    `nilai` DECIMAL(6, 2) NOT NULL,
    `umpan_balik` TEXT NULL,
    `dinilai_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `id_pengumpulan`(`id_pengumpulan`),
    INDEX `id_guru`(`id_guru`),
    PRIMARY KEY (`id_penilaian`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `peran` (
    `id_peran` INTEGER NOT NULL AUTO_INCREMENT,
    `nama_peran` VARCHAR(30) NOT NULL,

    UNIQUE INDEX `nama_peran`(`nama_peran`),
    PRIMARY KEY (`id_peran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `percobaan_kuis` (
    `id_percobaan` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `id_siswa` CHAR(36) NOT NULL,
    `status` VARCHAR(30) NULL DEFAULT 'BERLANGSUNG',
    `nilai` DECIMAL(6, 2) NULL,
    `waktu_mulai` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `waktu_selesai` DATETIME(0) NULL,

    INDEX `id_siswa`(`id_siswa`),
    INDEX `id_tugas`(`id_tugas`),
    PRIMARY KEY (`id_percobaan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `perkembangan_belajar` (
    `id_perkembangan` CHAR(36) NOT NULL,
    `id_siswa` CHAR(36) NOT NULL,
    `id_pelajaran` CHAR(36) NOT NULL,
    `status` VARCHAR(30) NULL DEFAULT 'BELUM_DIMULAI',
    `diselesaikan_pada` DATETIME(0) NULL,

    INDEX `id_pelajaran`(`id_pelajaran`),
    UNIQUE INDEX `id_siswa`(`id_siswa`, `id_pelajaran`),
    PRIMARY KEY (`id_perkembangan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sasaran_materi` (
    `id_sasaran_materi` CHAR(36) NOT NULL,
    `id_materi` CHAR(36) NOT NULL,
    `id_kelas` CHAR(36) NULL,
    `id_siswa` CHAR(36) NULL,

    INDEX `id_kelas`(`id_kelas`),
    INDEX `id_materi`(`id_materi`),
    INDEX `id_siswa`(`id_siswa`),
    PRIMARY KEY (`id_sasaran_materi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sasaran_tugas` (
    `id_sasaran` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `id_kelas` CHAR(36) NULL,
    `id_siswa` CHAR(36) NULL,

    INDEX `id_kelas`(`id_kelas`),
    INDEX `id_siswa`(`id_siswa`),
    INDEX `id_tugas`(`id_tugas`),
    PRIMARY KEY (`id_sasaran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tugas` (
    `id_tugas` CHAR(36) NOT NULL,
    `id_guru` CHAR(36) NOT NULL,
    `judul` VARCHAR(150) NOT NULL,
    `deskripsi` TEXT NULL,
    `jenis_tugas` VARCHAR(30) NOT NULL,
    `tenggat_waktu` DATETIME(0) NULL,
    `status` VARCHAR(20) NULL DEFAULT 'DRAF',
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `id_guru`(`id_guru`),
    PRIMARY KEY (`id_tugas`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `anggota_kelas` ADD CONSTRAINT `anggota_kelas_ibfk_1` FOREIGN KEY (`id_kelas`) REFERENCES `kelas`(`id_kelas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `anggota_kelas` ADD CONSTRAINT `anggota_kelas_ibfk_2` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `jawaban_soal` ADD CONSTRAINT `jawaban_soal_ibfk_1` FOREIGN KEY (`id_percobaan`) REFERENCES `percobaan_kuis`(`id_percobaan`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `kelas` ADD CONSTRAINT `kelas_ibfk_1` FOREIGN KEY (`id_guru`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `materi` ADD CONSTRAINT `materi_ibfk_1` FOREIGN KEY (`id_guru`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `paket_soal` ADD CONSTRAINT `paket_soal_ibfk_1` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pelajaran` ADD CONSTRAINT `pelajaran_ibfk_1` FOREIGN KEY (`id_modul`) REFERENCES `modul_belajar`(`id_modul`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pengguna_peran` ADD CONSTRAINT `pengguna_peran_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pengguna_peran` ADD CONSTRAINT `pengguna_peran_ibfk_2` FOREIGN KEY (`id_peran`) REFERENCES `peran`(`id_peran`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pengumpulan_tugas` ADD CONSTRAINT `pengumpulan_tugas_ibfk_1` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `pengumpulan_tugas` ADD CONSTRAINT `pengumpulan_tugas_ibfk_2` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `penilaian` ADD CONSTRAINT `penilaian_ibfk_1` FOREIGN KEY (`id_pengumpulan`) REFERENCES `pengumpulan_tugas`(`id_pengumpulan`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `penilaian` ADD CONSTRAINT `penilaian_ibfk_2` FOREIGN KEY (`id_guru`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `percobaan_kuis` ADD CONSTRAINT `percobaan_kuis_ibfk_1` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `percobaan_kuis` ADD CONSTRAINT `percobaan_kuis_ibfk_2` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `perkembangan_belajar` ADD CONSTRAINT `perkembangan_belajar_ibfk_1` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `perkembangan_belajar` ADD CONSTRAINT `perkembangan_belajar_ibfk_2` FOREIGN KEY (`id_pelajaran`) REFERENCES `pelajaran`(`id_pelajaran`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_materi` ADD CONSTRAINT `sasaran_materi_ibfk_1` FOREIGN KEY (`id_materi`) REFERENCES `materi`(`id_materi`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_materi` ADD CONSTRAINT `sasaran_materi_ibfk_2` FOREIGN KEY (`id_kelas`) REFERENCES `kelas`(`id_kelas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_materi` ADD CONSTRAINT `sasaran_materi_ibfk_3` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_tugas` ADD CONSTRAINT `sasaran_tugas_ibfk_1` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_tugas` ADD CONSTRAINT `sasaran_tugas_ibfk_2` FOREIGN KEY (`id_kelas`) REFERENCES `kelas`(`id_kelas`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `sasaran_tugas` ADD CONSTRAINT `sasaran_tugas_ibfk_3` FOREIGN KEY (`id_siswa`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `tugas` ADD CONSTRAINT `tugas_ibfk_1` FOREIGN KEY (`id_guru`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE NO ACTION;
