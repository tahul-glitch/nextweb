"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
}

export default function EditForm({ mahasiswa }: { mahasiswa: Mahasiswa }) {
  const router = useRouter();
  const [nim, setNim] = useState(mahasiswa.nim);
  const [nama, setNama] = useState(mahasiswa.nama);
  const [loading, setLoading] = useState(false);

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const token = getCookie("token");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mahasiswa/${mahasiswa.id}`, {
        method: "PUT", // Gunakan PUT/PATCH untuk update data
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({ nim, nama }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.message || "Gagal memperbarui data");
        setLoading(false);
        return;
      }

      router.push("/dashboard/mahasiswa");
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpdate} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">NIM</label>
        <input
          type="text"
          value={nim}
          onChange={(e) => setNim(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
        <input
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Link
          href="/dashboard/mahasiswa"
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm font-medium"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Perbarui Data"}
        </button>
      </div>
    </form>
  );
}