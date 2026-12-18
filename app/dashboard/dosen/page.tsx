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
  tmt?: string | null;
  pangkat_id?: number | string | null;
  jenis_kelamin?: boolean | number | string | null;
  bidang_keilmuan?: string | null;
  jabatan_fungsional?: string | null;
  status?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getJenisKelaminLabel(value: Dosen["jenis_kelamin"]): string {
  if (value === true || value === 1 || value === "1" || value === "true" || value === "Laki-laki") {
    return "Laki-laki";
  }
  if (value === false || value === 0 || value === "0" || value === "false" || value === "Perempuan") {
    return "Perempuan";
  }
  return "-";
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

function getLastPage(data: unknown): number {
  if (!isRecord(data)) return 1;
  const pagination = isRecord(data.data) ? data.data : data;
  const lastPage = Number(pagination.last_page);
  return Number.isInteger(lastPage) && lastPage > 0 ? lastPage : 1;
}

async function fetchDosenPage(
  page: number,
  token: string,
): Promise<{ data: Dosen[]; lastPage: number }> {
  const pageQuery = page === 1 ? "" : `?page=${page}`;
  let response: Response | null = null;
  let responseText = "";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dosen${pageQuery}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        cache: "no-store",
      });
      responseText = await response.text();
      if (response.ok) break;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 300));
    } catch {
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  if (!response) {
    throw new Error(`Tidak dapat terhubung ke API dosen halaman ${page}.`);
  }
  if (!response.ok) {
    let responseData: unknown = null;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      // Gunakan status HTTP jika backend tidak mengembalikan JSON.
    }
    const message =
      isRecord(responseData) && typeof responseData.message === "string"
        ? responseData.message
        : `Gagal memuat halaman ${page} data dosen.`;
    throw new Error(`${message} (HTTP ${response.status})`);
  }

  let responseData: unknown;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    throw new Error(`Respons API dosen halaman ${page} tidak dapat dibaca.`);
  }

  return { data: getList(responseData), lastPage: getLastPage(responseData) };
}

async function DosenTable() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    return <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">Sesi login tidak ditemukan. Silakan login kembali.</p>;
  }

  let dosenList: Dosen[] = [];
  let errorMessage = "";
  try {
    const firstPage = await fetchDosenPage(1, token);
    dosenList = firstPage.data;

    for (let startPage = 2; startPage <= firstPage.lastPage; startPage += 4) {
      const pageNumbers = Array.from(
        { length: Math.min(4, firstPage.lastPage - startPage + 1) },
        (_, index) => startPage + index,
      );
      const nextPages = await Promise.all(
        pageNumbers.map((page) => fetchDosenPage(page, token)),
      );
      dosenList.push(...nextPages.flatMap((page) => page.data));
      }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    errorMessage = message;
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
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">TMT</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">ID Pangkat</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Jenis Kelamin</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Bidang Keilmuan</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Jabatan Fungsional</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {dosenList.length === 0 ? (
            <tr><td colSpan={10} className="px-6 py-4 text-center text-gray-500">Belum ada data dosen.</td></tr>
          ) : dosenList.map((dosen) => (
            <tr key={dosen.id}>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nidn || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nip || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.nama || dosen.nama_lengkap || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.tmt?.split("T")[0] || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.pangkat_id ?? "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{getJenisKelaminLabel(dosen.jenis_kelamin)}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.bidang_keilmuan || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.jabatan_fungsional || "-"}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{dosen.status || "-"}</td>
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
