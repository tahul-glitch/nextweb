"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Cookies from "js-cookie";
import {
  getProgramStudiList,
  getProgramStudiIdByName,
  PROGRAM_STUDI_OPTIONS,
  type ProgramStudi,
} from "../../programStudi";

function getJenisKelaminValue(value: unknown): string {
  if (value === true || value === 1 || value === "1" || value === "true" || value === "Laki-laki") {
    return "true";
  }
  if (value === false || value === 0 || value === "0" || value === "false" || value === "Perempuan") {
    return "false";
  }
  return "";
}

export default function EditMahasiswaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [prodiError, setProdiError] = useState("");

  const [formData, setFormData] = useState({
    nim: "",
    nama: "",
    email: "",
    program_studi_id: "",
    nomor_hp: "",
    jenis_kelamin: "",
    tempat_lahir: "",
    tanggal_lahir: "",
    golongan_darah: "",
  });

  const expireSession = useCallback(() => {
    Cookies.remove("token", { path: "/" });
    router.replace("/login");
    router.refresh();
  }, [router]);

  // Ambil data mahasiswa lama & list program studi saat halaman dimuat
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = Cookies.get("token");
        if (!token) {
          expireSession();
          return;
        }
        const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

        const resProdi = await fetch("/api/mahasiswa", {
          headers,
          cache: "no-store",
        });
        if (resProdi.status === 401) {
          expireSession();
          return;
        }
        if (resProdi.ok) {
          const dataProdi = await resProdi.json();
          const programs = getProgramStudiList(dataProdi);
          setProdiList(programs.length > 0 ? programs : PROGRAM_STUDI_OPTIONS);
        } else {
          setProdiError("Daftar program studi gagal dimuat.");
        }

        // Fetch Detail Mahasiswa
        const resMhs = await fetch(`/api/mahasiswa/${encodeURIComponent(String(id))}`, {
          headers,
          cache: "no-store",
        });
        if (resMhs.status === 401) {
          expireSession();
          return;
        }
        if (resMhs.ok) {
          const jsonMhs = await resMhs.json();
          const mhs = jsonMhs.data || jsonMhs;
          setFormData({
            nim: mhs.nim || "",
            nama: mhs.nama || "",
            email: mhs.email || "",
            program_studi_id:
              typeof mhs.program_studi_id === "number"
                ? String(mhs.program_studi_id)
                : typeof mhs.program_studi_id === "string"
                  ? mhs.program_studi_id
                  : typeof mhs.program_studi?.id === "number"
                    ? String(mhs.program_studi.id)
                    : getProgramStudiIdByName(
                        typeof mhs.program_studi === "string"
                          ? mhs.program_studi
                          : mhs.nama_program_studi,
                      ),
            nomor_hp: mhs.nomor_hp || mhs.no_hp || "",
            jenis_kelamin: getJenisKelaminValue(mhs.jenis_kelamin),
            tempat_lahir: mhs.tempat_lahir || "",
            tanggal_lahir: mhs.tanggal_lahir ? mhs.tanggal_lahir.split("T")[0] : "",
            golongan_darah: mhs.golongan_darah || "",
          });
        } else {
          setErrorMsg("Data mahasiswa tidak dapat dimuat.");
        }
      } catch (error) {
        console.error("Gagal mengambil data:", error);
        setErrorMsg("Terjadi kesalahan saat memuat data mahasiswa.");
      }
    };

    if (id) fetchData();
  }, [id, expireSession]);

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

      if (formData.nim.trim().length !== 13) {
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
        nim: formData.nim.trim(),
        program_studi_id: Number(formData.program_studi_id),
        jenis_kelamin: formData.jenis_kelamin === "true",
      };

      const res = await fetch(`/api/mahasiswa/${encodeURIComponent(String(id))}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        expireSession();
        return;
      }

      if (!res.ok) {
        const responseText = await res.text();
        let responseData: Record<string, unknown> | undefined;
        try {
          const parsed: unknown = JSON.parse(responseText);
          if (parsed && typeof parsed === "object") {
            responseData = parsed as Record<string, unknown>;
          }
        } catch {
          // Use the raw response when the API does not return JSON.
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
        setErrorMsg(
          `${message || validationErrors || rawMessage || (res.status === 500 ? "Backend Laravel gagal memproses perubahan mahasiswa. Periksa log Laravel untuk detail error." : "API menolak permintaan.")} (HTTP ${res.status})`
        );
        setLoading(false);
        return;
      }

      router.push("/dashboard/mahasiswa");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Data Mahasiswa</h1>

        {errorMsg && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">NIM</label>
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
              <option value="">-- Pilih Jenis Kelamin --</option>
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
              {loading ? "Menyimpan..." : "Perbarui Data"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}