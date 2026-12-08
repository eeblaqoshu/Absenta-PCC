-- Ubah keunikan email_google dan firebase_uid pada tabel sto menjadi unik per periode
-- agar pengurus yang lanjut di periode berikutnya dapat didaftarkan ulang.

-- DropIndex
DROP INDEX `sto_email_google_key` ON `sto`;

-- DropIndex
DROP INDEX `sto_firebase_uid_key` ON `sto`;

-- CreateIndex
CREATE UNIQUE INDEX `sto_periode_id_email_google_key` ON `sto`(`periode_id`, `email_google`);

-- CreateIndex
CREATE UNIQUE INDEX `sto_periode_id_firebase_uid_key` ON `sto`(`periode_id`, `firebase_uid`);
