"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function DeleteButton({ id }: { id: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus data ini?")) return;

    const token = Cookies.get("token");
    if (!token) {
      alert("Sesi login telah berakhir. Silakan login ulang.");
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mahasiswa/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message || "Gagal menghapus data");
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan jaringan saat menghapus data.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button 
      onClick={handleDelete} 
      disabled={deleting}
      className="text-red-600 hover:text-red-900 cursor-pointer"
    >
      {deleting ? "Menghapus..." : "Hapus"}
    </button>
  );
}
