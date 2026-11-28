-- CreateTable
CREATE TABLE `pesan_tugas` (
    `id_pesan` CHAR(36) NOT NULL,
    `id_pengumpulan` CHAR(36) NOT NULL,
    `id_pengirim` CHAR(36) NOT NULL,
    `isi_pesan` TEXT NOT NULL,
    `dikirim_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `pesan_tugas_id_pengumpulan_idx`(`id_pengumpulan`),
    INDEX `pesan_tugas_id_pengirim_idx`(`id_pengirim`),
    PRIMARY KEY (`id_pesan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `pesan_tugas` ADD CONSTRAINT `pesan_tugas_id_pengumpulan_fkey` FOREIGN KEY (`id_pengumpulan`) REFERENCES `pengumpulan_tugas`(`id_pengumpulan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pesan_tugas` ADD CONSTRAINT `pesan_tugas_id_pengirim_fkey` FOREIGN KEY (`id_pengirim`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE NO ACTION ON UPDATE CASCADE;
