"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function CreateDosenPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ nidn: "", nip: "", nama: "" });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nidn: formData.nidn.trim(),
          nip: formData.nip.trim(),
          nama: formData.nama.trim(),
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
