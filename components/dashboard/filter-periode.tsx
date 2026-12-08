// components/dashboard/filter-periode.tsx
"use client";

import { useRouter, usePathname } from "next/navigation";
import { Archive, Layers } from "lucide-react";
import { StatusPeriode } from "@prisma/client";
import type { OpsiPeriode } from "@/lib/periode";

interface FilterPeriodeProps {
  periodeTerpilihId: number;
  daftarPeriode: OpsiPeriode[];
  /** Query param lain yang perlu di-reset ketika berpindah periode (mis. "bulan"). */
  resetParams?: string[];
  /** Jika true, label & dropdown sejajar penuh mengikuti lebar kontainer induk. */
  fullWidth?: boolean;
  className?: string;
}

export function FilterPeriode({
  periodeTerpilihId,
  daftarPeriode,
  resetParams = [],
  fullWidth = false,
  className = "",
}: FilterPeriodeProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (daftarPeriode.length === 0) return null;

  const periodeTerpilih = daftarPeriode.find((p) => p.id === periodeTerpilihId);
  const isArsip = periodeTerpilih?.status === StatusPeriode.selesai;

  function handleChange(idBaru: string) {
    const params = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : ""
    );
    params.set("periode", idBaru);
    for (const key of resetParams) {
      params.delete(key);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div
      className={`flex items-center gap-2 ${
        fullWidth ? "w-full" : "w-full sm:w-auto"
      } shrink-0 ${className}`}
    >
      <label
        htmlFor="filter-periode-dashboard"
        className={`inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted whitespace-nowrap shrink-0 ${
          fullWidth ? "w-20" : ""
        }`}
      >
        {isArsip ? (
          <Archive className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
        ) : (
          <Layers className="w-3.5 h-3.5 text-secondary shrink-0" />
        )}
        Periode:
      </label>
      <div className={`relative ${fullWidth ? "flex-1 min-w-0" : "flex-1 sm:flex-initial"}`}>
        <select
          id="filter-periode-dashboard"
          suppressHydrationWarning
          value={String(periodeTerpilihId)}
          onChange={(e) => handleChange(e.target.value)}
          className={`${
            fullWidth ? "w-full" : "w-full sm:w-auto"
          } max-w-full rounded-xl border px-3 py-2 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 transition-all cursor-pointer ${
            isArsip
              ? "border-highlight/50 bg-highlight/10 text-primary focus:border-highlight focus:ring-highlight/20"
              : "border-[#CBD5E1] bg-surface text-primary focus:border-secondary focus:ring-secondary/20"
          }`}
        >
          {daftarPeriode.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.nama} {p.status === StatusPeriode.aktif ? "(Aktif)" : "(Arsip)"}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
