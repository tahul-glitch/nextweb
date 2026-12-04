"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function LogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    // Hindari double-click
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      // 1. Ambil token dari cookies browser
      const token = Cookies.get("token");

      if (token) {
        // 2. Beritahu Laravel untuk mencabut (revoke) token ini di database
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/logout`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
          },
        });
      }
    } catch (error) {
      console.error("Gagal terhubung ke server saat logout", error);
    } finally {
      // 3. Apapun hasil dari server (berhasil atau gagal), 
      // hapus token dari browser secara paksa agar sesi klien berakhir.
      Cookies.remove("token");
      
      // 4. Redirect ke halaman login dan bersihkan cache router Next.js
      router.push("/login");
      router.refresh(); 
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
    >
      {isLoggingOut ? "Keluar..." : "Logout"}
    </button>
  );
}
