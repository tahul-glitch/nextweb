"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function DeleteButton({ id }: { id: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Yakin ingin menghapus data dosen ini?")) return;
    const token = Cookies.get("token");
    if (!token) {
      Cookies.remove("token", { path: "/" });
      router.replace("/login");
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });

      if (response.status === 401) {
        Cookies.remove("token", { path: "/" });
        router.replace("/login");
        router.refresh();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        alert(data?.message || `Gagal menghapus dosen (HTTP ${response.status}).`);
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Gagal menghapus dosen:", error);
      alert("Tidak dapat terhubung ke server saat menghapus dosen.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button onClick={handleDelete} disabled={deleting} className="cursor-pointer text-red-600 hover:text-red-800 disabled:opacity-50">
      {deleting ? "Menghapus..." : "Hapus"}
    </button>
  );
}
