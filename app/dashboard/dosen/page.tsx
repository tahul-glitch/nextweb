import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import DeleteButton from "./components/DeleteButton";

interface Dosen {
  id: number;
  nidn?: string | null;
  nip?: string | null;
  nama?: string | null;
  nama_lengkap?: string | null;
}

function isDosen(value: unknown): value is Dosen {
  if (!value || typeof value !== "object") return false;
  const dosen = value as Record<string, unknown>;
  return typeof dosen.id === "number";
}

function getList(data: unknown): Dosen[] {
  let list: unknown[] = [];

  if (Array.isArray(data)) {
    list = data;
  } else if (data && typeof data === "object" && "data" in data) {
    const responseData = data.data;
    if (Array.isArray(responseData)) {
      list = responseData;
    } else if (
      responseData &&
      typeof responseData === "object" &&
      "data" in responseData &&
      Array.isArray(responseData.data)
    ) {
      list = responseData.data;
    }
  }

  return list.filter(isDosen);
}

async function DosenTable() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    return <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">Sesi login tidak ditemukan. Silakan login kembali.</p>;
  }

  let dosenList: Dosen[] = [];
  let errorMessage = "";
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    const responseText = await response.text();
    let responseData: unknown;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      errorMessage = "Respons API dosen tidak dapat dibaca.";
    }

    if (!errorMessage && !response.ok) {
      const message =
        responseData && typeof responseData === "object" && "message" in responseData &&
        typeof responseData.message === "string"
          ? responseData.message
          : "Gagal memuat data dosen.";
      errorMessage = `${message} (HTTP ${response.status})`;
    }

    if (!errorMessage) dosenList = getList(responseData);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    errorMessage = `Tidak dapat terhubung ke API: ${message}`;
  }

  if (errorMessage) {
    return <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{errorMessage}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg bg-white shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">NIDN</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">NIP</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Nama</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {dosenList.length === 0 ? (
            <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">Belum ada data dosen.</td></tr>
          ) : dosenList.map((dosen) => (
            <tr key={dosen.id}>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nidn || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nip || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nama || dosen.nama_lengkap || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm">
                <div className="flex items-center gap-3">
                  <Link href={`/dashboard/dosen/${dosen.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                  <DeleteButton id={dosen.id} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DosenPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Data Dosen</h1>
          <p className="text-sm text-gray-500">Kelola data dosen terdaftar</p>
        </div>
        <Link href="/dashboard/dosen/create" className="rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
          + Tambah Dosen
        </Link>
      </div>
      <Suspense fallback={<div className="p-6 text-center text-gray-500">Memuat data dosen...</div>}>
        <DosenTable />
      </Suspense>
    </div>
  );
}
