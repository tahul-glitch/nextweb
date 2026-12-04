"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

interface ProgramStudi {
  id: number;
  program_studi: string;
}

export default function CreateMahasiswaPage() {
  const router = useRouter();
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [prodiError, setProdiError] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    nim: "",
    nama: "",
    email: "",
    program_studi_id: "",
    nomor_hp: "",
    jenis_kelamin: "true",
    tempat_lahir: "",
    tanggal_lahir: "",
    golongan_darah: "",
  });

  const expireSession = useCallback(() => {
    Cookies.remove("token", { path: "/" });
    router.replace("/login");
    router.refresh();
  }, [router]);

  // Ambil data Program Studi untuk dropdown
  useEffect(() => {
    const fetchProdi = async () => {
      try {
        const token = Cookies.get("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mahasiswa`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
          },
        });

        if (res.status === 401) {
          expireSession();
          return;
        }

        if (res.ok) {
          const data = await res.json();
          const mahasiswas = Array.isArray(data)
            ? data
            : Array.isArray(data.data)
              ? data.data
              : Array.isArray(data.data?.data)
                ? data.data.data
                : [];
          const uniqueProdi = new Map<number, string>();
          mahasiswas.forEach((mhs: {
            program_studi_id?: number;
            program_studi?: { id?: number; program_studi?: string };
          }) => {
            const id = mhs.program_studi_id ?? mhs.program_studi?.id;
            const name = mhs.program_studi?.program_studi;
            if (id && name) uniqueProdi.set(id, name);
          });
          setProdiList(Array.from(uniqueProdi, ([id, program_studi]) => ({ id, program_studi })));
          if (uniqueProdi.size === 0) {
            setProdiError("Daftar program studi tidak ditemukan. Masukkan ID program studi secara manual.");
          }
        } else {
          setProdiError("Daftar program studi gagal dimuat.");
        }
      } catch (error) {
        console.error("Gagal memuat program studi:", error);
        setProdiError("Terjadi kesalahan saat memuat program studi.");
      }
    };

    fetchProdi();
  }, [expireSession]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const token = Cookies.get("token");
      if (!token) {
        setErrorMsg("Sesi login telah berakhir. Silakan login ulang.");
        setLoading(false);
        return;
      }

      const nim = formData.nim.trim();
      if (nim.length !== 13) {
        setErrorMsg("NIM harus tepat 13 karakter.");
        setLoading(false);
        return;
      }

      if (!/^\d+$/.test(formData.program_studi_id)) {
        setErrorMsg("ID Program Studi harus berupa angka.");
        setLoading(false);
        return;
      }

      const payload = {
        ...formData,
        nim,
        program_studi_id: Number(formData.program_studi_id),
        jenis_kelamin: formData.jenis_kelamin === "true",
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mahasiswa`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const responseText = await res.text();
        let responseData: Record<string, unknown> | undefined;
        try {
          const parsed: unknown = JSON.parse(responseText);
          if (parsed && typeof parsed === "object") {
            responseData = parsed as Record<string, unknown>;
          }
        } catch {
          // Use the raw response below when the API does not return JSON.
        }

        const errors = responseData?.errors;
        const validationErrors =
          errors && typeof errors === "object"
            ? Object.values(errors)
                .flatMap((value) => (Array.isArray(value) ? value : [value]))
                .map((value) => (typeof value === "string" ? value : JSON.stringify(value)))
                .join(" ")
            : "";
        const message =
          typeof responseData?.message === "string" ? responseData.message : "";
        const rawMessage = responseText
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 300);
        if (res.status === 401) {
          expireSession();
          return;
        }
        setErrorMsg(
          `${message || validationErrors || rawMessage || "API menolak permintaan."} (HTTP ${res.status})`
        );
        setLoading(false);
        return;
      }

      // Jika berhasil, arahkan ke halaman daftar mahasiswa
      router.push("/dashboard/mahasiswa");
      router.refresh();
    } catch (error) {
      console.error("Network error:", error);
      setErrorMsg("Terjadi kesalahan jaringan atau server tidak merespons.");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Tambah Mahasiswa Baru</h1>

        {errorMsg && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">NIM (Wajib 13 Karakter)</label>
            <input
              type="text"
              name="nim"
              value={formData.nim}
              onChange={handleChange}
              required
              minLength={13}
              maxLength={13}
              pattern="[0-9]{13}"
              inputMode="numeric"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input
              type="text"
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Program Studi</label>
            {prodiError && (
              <p className="mt-1 text-xs text-amber-700">{prodiError}</p>
            )}
            {prodiList.length > 0 ? (
              <select
                name="program_studi_id"
                value={formData.program_studi_id}
                onChange={handleChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
              >
                <option value="">-- Pilih Program Studi --</option>
                {prodiList.map((prodi) => (
                  <option key={prodi.id} value={prodi.id}>
                    {prodi.program_studi} (ID: {prodi.id})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                name="program_studi_id"
                value={formData.program_studi_id}
                onChange={handleChange}
                required
                min="1"
                placeholder="Contoh: 1"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Nomor HP</label>
            <input
              type="text"
              name="nomor_hp"
              value={formData.nomor_hp}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
            <select
              name="jenis_kelamin"
              value={formData.jenis_kelamin}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            >
              <option value="true">Laki-laki</option>
              <option value="false">Perempuan</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tempat Lahir</label>
            <input
              type="text"
              name="tempat_lahir"
              value={formData.tempat_lahir}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tanggal Lahir</label>
            <input
              type="date"
              name="tanggal_lahir"
              value={formData.tanggal_lahir}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Golongan Darah</label>
            <input
              type="text"
              name="golongan_darah"
              value={formData.golongan_darah}
              onChange={handleChange}
              placeholder="Contoh: A"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => router.push("/dashboard/mahasiswa")}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Data"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}