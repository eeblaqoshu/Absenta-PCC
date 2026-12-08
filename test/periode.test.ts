import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StatusPeriode } from "@prisma/client";
import { pilihPeriodeTampil, type OpsiPeriode } from "../lib/periode";

describe("lib/periode - pilihPeriodeTampil", () => {
  const daftar: OpsiPeriode[] = [
    { id: 3, nama: "Periode 2027/2028", status: StatusPeriode.aktif },
    { id: 2, nama: "Periode 2026/2027", status: StatusPeriode.selesai },
    { id: 1, nama: "Periode 2025/2026", status: StatusPeriode.selesai },
  ];

  it("mengembalikan null jika daftar periode kosong", () => {
    assert.equal(pilihPeriodeTampil([]), null);
    assert.equal(pilihPeriodeTampil([], "1"), null);
  });

  it("memilih periode aktif secara default ketika tanpa parameter", () => {
    const hasil = pilihPeriodeTampil(daftar);
    assert.equal(hasil?.id, 3);
    assert.equal(hasil?.status, StatusPeriode.aktif);
  });

  it("memilih arsip periode sesuai query parameter ?periode=<id>", () => {
    const hasil = pilihPeriodeTampil(daftar, "2");
    assert.equal(hasil?.id, 2);
    assert.equal(hasil?.nama, "Periode 2026/2027");
  });

  it("kembali ke periode aktif jika parameter tidak valid atau tidak ditemukan", () => {
    assert.equal(pilihPeriodeTampil(daftar, "999")?.id, 3);
    assert.equal(pilihPeriodeTampil(daftar, "abc")?.id, 3);
    assert.equal(pilihPeriodeTampil(daftar, "-5")?.id, 3);
  });

  it("memilih periode terbaru (pertama) jika semua periode sudah selesai", () => {
    const semuaSelesai: OpsiPeriode[] = [
      { id: 2, nama: "Periode 2026/2027", status: StatusPeriode.selesai },
      { id: 1, nama: "Periode 2025/2026", status: StatusPeriode.selesai },
    ];
    const hasil = pilihPeriodeTampil(semuaSelesai);
    assert.equal(hasil?.id, 2);
  });
});
