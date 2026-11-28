-- CreateTable
CREATE TABLE `file_tugas` (
    `id_file` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `nama_file` VARCHAR(255) NOT NULL,
    `alamat_file` VARCHAR(500) NOT NULL,
    `jenis_file` VARCHAR(50) NULL,
    `ukuran_file` INTEGER NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `file_tugas_id_tugas_idx`(`id_tugas`),
    PRIMARY KEY (`id_file`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `link_kuis` (
    `id_link_kuis` CHAR(36) NOT NULL,
    `id_tugas` CHAR(36) NOT NULL,
    `url_kuis` VARCHAR(1000) NOT NULL,
    `dibuat_pada` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `link_kuis_id_tugas_key`(`id_tugas`),
    PRIMARY KEY (`id_link_kuis`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `file_tugas` ADD CONSTRAINT `file_tugas_id_tugas_fkey` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `link_kuis` ADD CONSTRAINT `link_kuis_id_tugas_fkey` FOREIGN KEY (`id_tugas`) REFERENCES `tugas`(`id_tugas`) ON DELETE CASCADE ON UPDATE NO ACTION;
