// app/api/auth/logout/route.ts
// Mencabut refresh token Firebase di server dan menghapus session cookie
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getSession } from "@/lib/auth";
import { adminAuth } from "@/lib/firebase-admin";

export async function POST() {
  try {
    const session = await getSession();
    if (session?.firebaseUid && adminAuth) {
      try {
        await Promise.race([
          adminAuth.revokeRefreshTokens(session.firebaseUid),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Timeout Firebase revocation")), 1500),
          ),
        ]);
      } catch (fbErr) {
        console.warn("Info: Firebase token revocation dilewati (offline/hosting):", fbErr);
      }
    }
  } catch (error) {
    console.warn("Info: Sesi lokal logout tetap dibersihkan:", error);
  }

  const response = NextResponse.json({
    sukses: true,
    pesan: "Berhasil keluar",
  });

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    maxAge: 0,
    path: "/",
    httpOnly: true,
  });

  return response;
}
