// app/(adsek)/dashboard/sto/page.tsx
import { requireAdsek } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StoManager } from "@/components/dashboard/sto";
import { pilihPeriodeTampil } from "@/lib/periode";
import { StatusPeriode } from "@prisma/client";
import Link from "next/link";
import { AlertCircle, Calendar } from "lucide-react";

interface StoPageProps {
  searchParams?: Promise<{ periode?: string }>;
}

export default async function StoPage({ searchParams }: StoPageProps) {
  const adsek = await requireAdsek();
  const canManage = adsek.role === "admin" || adsek.role === "sekretaris_inti";

  const resolvedParams = searchParams ? await searchParams : {};
  const periodeParam =
    typeof resolvedParams.periode === "string"
      ? resolvedParams.periode
      : undefined;

  // Ambil semua periode (aktif lebih dulu, lalu arsip terbaru)
  const daftarPeriode = await prisma.periode.findMany({
    orderBy: [{ status: "asc" }, { tglMulai: "desc" }],
    select: {
      id: true,
      nama: true,
      status: true,
    },
  });

  const periodeTerpilih = pilihPeriodeTampil(daftarPeriode, periodeParam);

  if (!periodeTerpilih) {
    return (
      <div className="p-8 rounded-2xl bg-white border border-[#E2E8F0] text-center space-y-4 max-w-lg mx-auto my-8 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-highlight/15 text-primary flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6 text-highlight" />
        </div>
        <div>
          <h2 className="text-base font-bold text-primary">
            Belum Ada Periode Kepengurusan
          </h2>
          <p className="text-xs text-slate-muted mt-1">
            Data STO wajib terikat ke periode kepengurusan. Silakan buka
            periode baru terlebih dahulu.
          </p>
        </div>
        {canManage && (
          <Link
            href="/dashboard/periode"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary hover:bg-primary text-white text-xs font-semibold shadow-md shadow-secondary/25 transition-all"
          >
            <Calendar className="w-4 h-4" />
            Buka Periode Sekarang
          </Link>
        )}
      </div>
    );
  }

  // Ambil daftar STO pada periode yang dipilih (aktif atau arsip)
  const daftarSto = await prisma.sto.findMany({
    where: { periodeId: periodeTerpilih.id },
    orderBy: { nama: "asc" },
  });

  const isPeriodeAktif = periodeTerpilih.status === StatusPeriode.aktif;

  return (
    <div className="py-2 space-y-6">
      <StoManager
        key={periodeTerpilih.id}
        initialSto={daftarSto}
        namaPeriode={periodeTerpilih.nama}
        isPeriodeAktif={isPeriodeAktif}
        periodeTerpilihId={periodeTerpilih.id}
        daftarPeriode={daftarPeriode}
        isAdmin={canManage}
      />
    </div>
  );
}
