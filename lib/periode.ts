// lib/periode.ts
// Helper pemilihan periode tampil di dashboard (periode aktif secara default, atau arsip via ?periode=<id>)
import { StatusPeriode } from "@prisma/client";

export interface OpsiPeriode {
  id: number;
  nama: string;
  status: StatusPeriode;
}

/**
 * Menentukan periode yang ditampilkan berdasarkan query parameter `?periode=<id>`.
 * - Jika `periodeParam` valid dan ditemukan di `daftarPeriode`, gunakan periode tersebut.
 * - Jika tidak, prioritaskan periode berstatus `aktif`.
 * - Jika tidak ada periode aktif, fallback ke periode pertama dalam daftar (terbaru).
 */
export function pilihPeriodeTampil<T extends OpsiPeriode>(
  daftarPeriode: T[],
  periodeParam?: string
): T | null {
  if (daftarPeriode.length === 0) return null;

  if (periodeParam) {
    const id = Number.parseInt(periodeParam, 10);
    if (Number.isInteger(id) && id > 0) {
      const cocok = daftarPeriode.find((p) => p.id === id);
      if (cocok) return cocok;
    }
  }

  const aktif = daftarPeriode.find((p) => p.status === StatusPeriode.aktif);
  return aktif ?? daftarPeriode[0];
}
