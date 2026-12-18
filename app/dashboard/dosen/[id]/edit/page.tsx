"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  BIDANG_KEILMUAN_OPTIONS,
  JABATAN_FUNGSIONAL_OPTIONS,
  STATUS_OPTIONS,
} from "../../formOptions";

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

function getJenisKelaminValue(value: unknown): string {
  if (value === true || value === 1 || value === "1" || value === "true" || value === "Laki-laki") {
    return "true";
  }
  if (value === false || value === 0 || value === "0" || value === "false" || value === "Perempuan") {
    return "false";
  }
  return "";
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
  return (
    <Suspense fallback={<div className="p-6 text-center text-gray-500">Memuat data dosen...</div>}>
      <EditDosenForm />
    </Suspense>
  );
}

function EditDosenForm() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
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
        const response = await fetch(`/api/dosen/${encodeURIComponent(id)}`, {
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
          tmt:
            typeof dosen.tmt === "string"
              ? dosen.tmt.split("T")[0]
              : "",
          pangkat_id:
            typeof dosen.pangkat_id === "number" || typeof dosen.pangkat_id === "string"
              ? String(dosen.pangkat_id)
              : "",
          jenis_kelamin: getJenisKelaminValue(dosen.jenis_kelamin),
          bidang_keilmuan:
            typeof dosen.bidang_keilmuan === "string" ? dosen.bidang_keilmuan : "",
          jabatan_fungsional:
            typeof dosen.jabatan_fungsional === "string"
              ? dosen.jabatan_fungsional
              : typeof dosen.jabatan === "string"
                ? dosen.jabatan
                : "",
          status: typeof dosen.status === "string" ? dosen.status : "",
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

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
      const response = await fetch(`/api/dosen/${encodeURIComponent(id)}`, {
        method: "PUT",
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
                {formData.bidang_keilmuan && !BIDANG_KEILMUAN_OPTIONS.some((option) => option.value === formData.bidang_keilmuan) && (
                  <option value={formData.bidang_keilmuan}>{formData.bidang_keilmuan}</option>
                )}
                {BIDANG_KEILMUAN_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="jabatan_fungsional" className="block text-sm font-medium text-gray-700">Jabatan Fungsional</label>
              <select id="jabatan_fungsional" name="jabatan_fungsional" value={formData.jabatan_fungsional} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
                <option value="">-- Pilih Jabatan Fungsional --</option>
                {formData.jabatan_fungsional && !JABATAN_FUNGSIONAL_OPTIONS.some((option) => option.value === formData.jabatan_fungsional) && (
                  <option value={formData.jabatan_fungsional}>{formData.jabatan_fungsional}</option>
                )}
                {JABATAN_FUNGSIONAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
              <select id="status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-gray-900">
                <option value="">-- Pilih Status --</option>
                {formData.status && !STATUS_OPTIONS.some((option) => option.value === formData.status) && (
                  <option value={formData.status}>{formData.status}</option>
                )}
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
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
