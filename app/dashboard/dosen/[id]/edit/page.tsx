"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";

interface DosenFormData {
  nidn: string;
  nip: string;
  nama: string;
}

function getDosenRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  const response = value as Record<string, unknown>;
  const record =
    response.data && typeof response.data === "object"
      ? response.data as Record<string, unknown>
      : response;
  return record;
}

export default function EditDosenPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [formData, setFormData] = useState<DosenFormData>({ nidn: "", nip: "", nama: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const expireSession = useCallback(() => {
    Cookies.remove("token", { path: "/" });
    router.replace("/login");
    router.refresh();
  }, [router]);

  useEffect(() => {
    const fetchDosen = async () => {
      const token = Cookies.get("token");
      if (!token) {
        expireSession();
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen/${id}`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          cache: "no-store",
        });
        const responseText = await response.text();

        if (response.status === 401) {
          expireSession();
          return;
        }

        let data: unknown;
        try {
          data = JSON.parse(responseText);
        } catch {
          data = null;
        }
        if (!response.ok) {
          const message =
            data && typeof data === "object" && "message" in data && typeof data.message === "string"
              ? data.message
              : "Data dosen gagal dimuat.";
          setErrorMsg(`${message} (HTTP ${response.status})`);
          return;
        }

        const dosen = getDosenRecord(data);
        if (!dosen) {
          setErrorMsg("Format data dosen dari API tidak dikenali.");
          return;
        }
        setFormData({
          nidn: typeof dosen.nidn === "string" ? dosen.nidn : "",
          nip: typeof dosen.nip === "string" ? dosen.nip : "",
          nama:
            typeof dosen.nama === "string"
              ? dosen.nama
              : typeof dosen.nama_lengkap === "string"
                ? dosen.nama_lengkap
                : "",
        });
      } catch (error) {
        console.error("Gagal memuat dosen:", error);
        setErrorMsg("Tidak dapat terhubung ke server.");
      } finally {
        setLoading(false);
      }
    };

    fetchDosen();
  }, [expireSession, id]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setErrorMsg("");

    const token = Cookies.get("token");
    if (!token) {
      expireSession();
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen/${id}`, {
        method: "PUT",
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

      if (response.status === 401) {
        expireSession();
        return;
      }

      let data: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(responseText);
        if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
      } catch {
        data = {};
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
        setErrorMsg(`${message || validationErrors || responseText.slice(0, 300) || "Gagal memperbarui dosen."} (HTTP ${response.status})`);
        return;
      }

      router.push("/dashboard/dosen");
      router.refresh();
    } catch (error) {
      console.error("Gagal memperbarui dosen:", error);
      setErrorMsg("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="rounded-lg bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold text-gray-800">Edit Data Dosen</h1>
        {errorMsg && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMsg}</p>}
        {loading ? (
          <p className="text-sm text-gray-500">Memuat data dosen...</p>
        ) : (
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
              <button type="submit" disabled={saving || loading} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50">
                {saving ? "Menyimpan..." : "Perbarui Dosen"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
