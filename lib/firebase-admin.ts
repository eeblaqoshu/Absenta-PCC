// lib/firebase-admin.ts
// Inisialisasi Firebase Admin SDK (hanya dijalankan di server runtime Node)
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import { getApps, initializeApp, cert, getApp, App } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";

// Prioritaskan IPv4 untuk mencegah ETIMEDOUT / ENETUNREACH di hosting cPanel/LiteSpeed
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}
if (https.globalAgent) {
  (https.globalAgent as unknown as { options: { family: number } }).options = {
    ...((https.globalAgent as unknown as { options?: object }).options || {}),
    family: 4,
  };
}
if (http.globalAgent) {
  (http.globalAgent as unknown as { options: { family: number } }).options = {
    ...((http.globalAgent as unknown as { options?: object }).options || {}),
    family: 4,
  };
}

// Intercept dns.lookup secara global agar google-auth-library selalu memakai IPv4
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const originalLookup = dns.lookup as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(dns as any).lookup = function (hostname: string, options: any, callback: any) {
  if (typeof options === "function") {
    callback = options;
    options = { family: 4 };
  } else if (typeof options === "number") {
    options = { family: 4 };
  } else if (options && typeof options === "object") {
    options = { ...options, family: 4 };
  } else {
    options = { family: 4 };
  }
  return originalLookup(hostname, options, callback);
};

let adminApp: App | undefined;
let adminAuth: Auth | null = null;

try {
  if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (privateKey) {
      privateKey = privateKey.trim();
      // Bersihkan tanda kutip pembungkus jika ada
      if (
        (privateKey.startsWith('"') && privateKey.endsWith('"')) ||
        (privateKey.startsWith("'") && privateKey.endsWith("'"))
      ) {
        privateKey = privateKey.slice(1, -1);
      }
      // Tangani escape sequence \n
      privateKey = privateKey.replace(/\\n/g, "\n");
    }

    if (projectId && clientEmail && privateKey) {
      adminApp = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      adminAuth = getAuth(adminApp);
    } else {
      console.warn("Kredensial Firebase Admin SDK di .env belum lengkap.");
    }
  } else {
    adminApp = getApp();
    adminAuth = getAuth(adminApp);
  }
} catch (error) {
  console.error("Gagal menginisialisasi Firebase Admin SDK:", error);
  adminAuth = null;
}

export { adminApp, adminAuth };
