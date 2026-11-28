// lib/poin.ts
// Aturan poin kehadiran STO. Semua angka disimpan di satu tempat supaya mudah diubah.
import { JenisAgenda, StatusPresensi, KategoriProker } from "@prisma/client";

/**
 * Bobot poin (ketentuan pemilik sistem):
 * - Poin kehadiran HANYA berlaku untuk kategori Program Kerja (`kategori: proker`).
 * - Kategori Agenda (`kategori: agenda`) ditiadakan dari sistem poin (selalu 0 poin).
 * - Dalam Program Kerja, poin kehadiran HANYA dihitung pada kegiatan jenis `hari_h` (acara Hari H pelaksanaan).
 * - Rapat PJ (`rapat_pj`), Rapat Besar (`rapat_besar`), dan Rapat Koordinasi (`rapat_koordinasi`)
 *   tidak menambah maupun mengurangi poin (0 poin).
 * - hadir tepat waktu (scan ≤ BATAS_TERLAMBAT_MENIT sejak buka) ............ +2
 * - hadir namun terlambat (scan presensi terlambat) ....................... +1
 * - tidak hadir / alpa, ada izin disetujui ................................ 0
 * - tidak hadir / alpa, tanpa izin disetujui ............................. -2
 * - bonus peran kepanitiaan Ketuplak & Waketuplak (khusus Proker) ........ +2
 */
export const BOBOT_POIN = {
  TEPAT_WAKTU: 2,
  TERLAMBAT: 1,
  TERLAMBAT_TANPA_IZIN: 1, // Hadir namun terlambat tetap diakui hadir: +1
  TERLAMBAT_DENGAN_IZIN: 1, // Hadir namun terlambat: +1
  ALPA_TANPA_IZIN: -2,     // Tidak hadir / alpa tanpa izin: -2
  ALPA_DENGAN_IZIN: 0,      // Izin disetujui: 0
  BONUS_KETUPLAK_WAKETUPLAK: 2, // Bonus peran kepanitiaan awal: +2
} as const;

export type KategoriPoin =
  | "tepat_waktu"
  | "terlambat_tanpa_izin"
  | "terlambat_dengan_izin"
  | "alpa_tanpa_izin"
  | "alpa_dengan_izin";

export interface KonteksPoin {
  /** Status presensi; null berarti tidak ada presensi (alpa). */
  status: StatusPresensi | null;
  /** true bila ada izin yang sudah disetujui adsek untuk agenda sesi ini. */
  adaIzinDisetujui: boolean;
  /** Jenis agenda; poin hanya dihitung bila bernilai `hari_h` (atau tidak disertakan). */
  jenisAgenda?: JenisAgenda | string | null;
  /** Kategori proker; jika bernilai `agenda`, sistem poin ditiadakan (0 poin). */
  kategoriProker?: KategoriProker | string | null;
}

/**
 * Mengecek apakah sebuah kegiatan dihitung poinnya.
 * - Jika kategori proker adalah `agenda`, poin ditiadakan (return false).
 * - Untuk Program Kerja (`proker`), hanya jenis `hari_h` yang dihitung poinnya.
 */
export function adalahAgendaBerpoin(
  jenisAgenda?: JenisAgenda | string | null,
  kategoriProker?: KategoriProker | string | null
): boolean {
  if (kategoriProker === "agenda" || kategoriProker === KategoriProker.agenda) {
    return false;
  }
  if (!jenisAgenda) return true;
  return jenisAgenda === JenisAgenda.hari_h;
}

/** Menentukan kategori poin dari satu sesi presensi. */
export function tentukanKategori({
  status,
  adaIzinDisetujui,
}: KonteksPoin): KategoriPoin {
  if (status === null) {
    return adaIzinDisetujui ? "alpa_dengan_izin" : "alpa_tanpa_izin";
  }

  if (status === StatusPresensi.hadir) {
    return "tepat_waktu";
  }

  return adaIzinDisetujui ? "terlambat_dengan_izin" : "terlambat_tanpa_izin";
}

/** Poin untuk satu kategori kehadiran sesi. */
export function poinDariKategori(kategori: KategoriPoin): number {
  switch (kategori) {
    case "tepat_waktu":
      return BOBOT_POIN.TEPAT_WAKTU; // +2
    case "terlambat_tanpa_izin":
      return BOBOT_POIN.TERLAMBAT_TANPA_IZIN; // +1
    case "terlambat_dengan_izin":
      return BOBOT_POIN.TERLAMBAT_DENGAN_IZIN; // +1
    case "alpa_tanpa_izin":
      return BOBOT_POIN.ALPA_TANPA_IZIN; // -2
    case "alpa_dengan_izin":
      return BOBOT_POIN.ALPA_DENGAN_IZIN; // 0
  }
}

/**
 * Poin untuk satu sesi presensi (satu STO).
 * Bila kategori adalah agenda atau jenisAgenda bukan hari_h (rapat), poin = 0.
 */
export function hitungPoin(konteks: KonteksPoin): number {
  if (!adalahAgendaBerpoin(konteks.jenisAgenda, konteks.kategoriProker)) {
    return 0;
  }
  return poinDariKategori(tentukanKategori(konteks));
}

/** Mengecek apakah peran dalam kepanitiaan adalah Ketua Pelaksana atau Wakil Ketua Pelaksana */
export function isKetuplakAtauWaketuplak(
  peran: string | null | undefined,
  divisiPanitia: string | null | undefined,
): boolean {
  if (peran === "ketua") return true;
  const d = (divisiPanitia || "").toLowerCase();
  return (
    d.includes("ketua pelaksana") ||
    d.includes("wakil ketua") ||
    d.includes("ketuplak") ||
    d.includes("waketuplak")
  );
}

/** Label bahasa Indonesia untuk tiap kategori (dipakai di UI). */
export const LABEL_KATEGORI: Record<KategoriPoin, string> = {
  tepat_waktu: "Tepat waktu",
  terlambat_tanpa_izin: "Terlambat tanpa izin",
  terlambat_dengan_izin: "Terlambat + izin",
  alpa_tanpa_izin: "Alpa tanpa izin",
  alpa_dengan_izin: "Alpa + izin",
};
