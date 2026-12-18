"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  BIDANG_KEILMUAN_OPTIONS,
  JABATAN_FUNGSIONAL_OPTIONS,
  STATUS_OPTIONS,
} from "../formOptions";

interface DosenFormData {
  nidn: string;
  nip: string;
  nama: string;
  tmt: string;
  pangkat_id: string;
  jenis_kelamin: string;
  bidang_keilmuan: string;
  jabatan_fungsional: string;
  status: string;
}

export default function CreateDosenPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<DosenFormData>({
    nidn: "",
    nip: "",
    nama: "",
    tmt: "",
    pangkat_id: "",
    jenis_kelamin: "",
    bidang_keilmuan: "",
    jabatan_fungsional: "",
    status: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const token = Cookies.get("token");
    if (!token) {
      Cookies.remove("token", { path: "/" });
      router.replace("/login");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/dosen", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nidn: formData.nidn.trim(),
          nip: formData.nip.trim(),
          nama_lengkap: formData.nama.trim(),
          tmt: formData.tmt || null,
          pangkat_id: formData.pangkat_id ? Number(formData.pangkat_id) : null,
          jenis_kelamin:
            formData.jenis_kelamin === ""
              ? null
              : formData.jenis_kelamin === "true",
          bidang_keilmuan: formData.bidang_keilmuan.trim() || null,
          jabatan_fungsional: formData.jabatan_fungsional.trim() || null,
          status: formData.status.trim() || null,
        }),
      });

      const responseText = await response.text();
      let data: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(responseText);
        if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
      } catch {
        data = {};
      }

      if (response.status === 401) {
        Cookies.remove("token", { path: "/" });
        router.replace("/login");
        router.refresh();
        return;
      }

      if (!response.ok) {
        const validationErrors =
          data.errors && typeof data.errors === "object"
            ? Object.values(data.errors)
                .flatMap((value) => Array.isArray(value) ? value : [value])
                .map((value) => typeof value === "string" ? value : JSON.stringify(value))
                .join(" ")
            : "";
        const message = typeof data.message === "string" ? data.message : "";
        setErrorMsg(`${message || validationErrors || responseText.slice(0, 300) || "Gagal menyimpan data dosen."} (HTTP ${response.status})`);
        return;
      }

      router.push("/dashboard/dosen");
      router.refresh();
    } catch (error) {
      console.error("Gagal menambah dosen:", error);
      setErrorMsg("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="rounded-lg bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold text-gray-800">Tambah Dosen</h1>
        {errorMsg && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMsg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nidn" className="block text-sm font-medium text-gray-700">NIDN</label>
            <input id="nidn" name="nidn" value={formData.nidn} onChange={handleChange} required className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900" />
          </div>
          <div>
            <label htmlFor="nip" className="block text-sm font-medium text-gray-700">NIP</label>
            <input id="nip" name="nip" value={formData.nip} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900" />
          </div>
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input id="nama" name="nama" value={formData.nama} onChange={handleChange} required className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900" />
          </div>
          <div>
            <label htmlFor="tmt" className="block text-sm font-medium text-gray-700">TMT</label>
            <input id="tmt" name="tmt" type="date" value={formData.tmt} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900" />
          </div>
          <div>
            <label htmlFor="pangkat_id" className="block text-sm font-medium text-gray-700">ID Pangkat</label>
            <input id="pangkat_id" name="pangkat_id" type="number" min="1" step="1" value={formData.pangkat_id} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900" />
          </div>
          <div>
            <label htmlFor="jenis_kelamin" className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
            <select id="jenis_kelamin" name="jenis_kelamin" value={formData.jenis_kelamin} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
              <option value="">-- Pilih Jenis Kelamin --</option>
              <option value="true">Laki-laki</option>
              <option value="false">Perempuan</option>
            </select>
          </div>
          <div>
            <label htmlFor="bidang_keilmuan" className="block text-sm font-medium text-gray-700">Bidang Keilmuan</label>
            <select id="bidang_keilmuan" name="bidang_keilmuan" value={formData.bidang_keilmuan} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
              <option value="">-- Pilih Bidang Keilmuan --</option>
              {BIDANG_KEILMUAN_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="jabatan_fungsional" className="block text-sm font-medium text-gray-700">Jabatan Fungsional</label>
            <select id="jabatan_fungsional" name="jabatan_fungsional" value={formData.jabatan_fungsional} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
              <option value="">-- Pilih Jabatan Fungsional --</option>
              {JABATAN_FUNGSIONAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
            <select id="status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
              <option value="">-- Pilih Status --</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => router.push("/dashboard/dosen")} className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300">Batal</button>
            <button type="submit" disabled={loading} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? "Menyimpan..." : "Simpan Dosen"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
