import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import DeleteButton from "./components/DeleteButton";

export interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  email: string;
  program_studi?: {
    id: number;
    program_studi: string;
  } | string;
  program_studi_id?: number;
  nama_program_studi?: string;
  prodi?: string;
  no_hp?: string;
  nomor_hp?: string;
  jenis_kelamin: string;
  tempat_lahir: string;
  tanggal_lahir: string;
}

function isMahasiswa(value: unknown): value is Mahasiswa {
  if (!value || typeof value !== "object") return false;
  const mahasiswa = value as Record<string, unknown>;
  return (
    typeof mahasiswa.id === "number" &&
    typeof mahasiswa.nim === "string" &&
    typeof mahasiswa.nama === "string" &&
    typeof mahasiswa.email === "string"
  );
}

async function getMahasiswaList(): Promise<{ data: Mahasiswa[]; error?: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { data: [], error: "Token autentikasi tidak ditemukan di cookies. Silakan Logout lalu Login ulang." };
  }

  // Fallback URL langsung jika environment variable tidak terbaca di server component
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://laraweb.tik-pnl.my.id/api";

  try {
    const res = await fetch(`${apiUrl}/mahasiswa`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
      cache: "no-store",
    });

    const textRes = await res.text();
    let jsonResponse: unknown;
    try {
      jsonResponse = JSON.parse(textRes);
    } catch {
      return { data: [], error: `Gagal membaca respons API: ${textRes.substring(0, 150)}` };
    }

    if (!res.ok) {
      return { data: [], error: `Laravel API Error (${res.status}): ${JSON.stringify(jsonResponse)}` };
    }

    // Mendukung berbagai struktur respons Laravel (Resource / Pagination / Array murni)
    let listData: unknown[] = [];
    if (Array.isArray(jsonResponse)) {
      listData = jsonResponse;
    } else if (jsonResponse && typeof jsonResponse === "object" && "data" in jsonResponse) {
      const responseData = jsonResponse.data;
      if (Array.isArray(responseData)) {
        listData = responseData;
      } else if (
        responseData &&
        typeof responseData === "object" &&
        "data" in responseData &&
        Array.isArray(responseData.data)
      ) {
        listData = responseData.data;
      }
    }

    return { data: listData.filter(isMahasiswa) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    return { data: [], error: `Gagal terhubung ke backend Laravel: ${message}` };
  }
}

async function MahasiswaTableContent() {
  const { data: mahasiswas, error } = await getMahasiswaList();

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-4">
        <p className="font-bold">Kendala Sistem Terdeteksi:</p>
        <p className="text-sm mt-1">{error}</p>
        <p className="text-xs mt-2 text-gray-600">
          Tip: Coba Logout dari aplikasi, lalu Login kembali untuk memperbarui token autentikasi Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIM</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program Studi</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No. HP</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {mahasiswas.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                Belum ada data mahasiswa di dalam database.
              </td>
            </tr>
          ) : (
            mahasiswas.map((mhs) => (
              <tr key={mhs.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{mhs.nim}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{mhs.nama}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {typeof mhs.program_studi === "string"
                    ? mhs.program_studi
                    : mhs.program_studi?.program_studi ||
                      mhs.nama_program_studi ||
                      mhs.prodi ||
                      (mhs.program_studi_id ? `ID ${mhs.program_studi_id}` : "-")}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{mhs.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{mhs.no_hp || mhs.nomor_hp || "-"}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/dashboard/mahasiswa/${mhs.id}/edit`}
                      className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      Edit
                    </Link>
                    <DeleteButton id={mhs.id} />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function MahasiswaPage() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Data Mahasiswa</h1>
          <p className="text-sm text-gray-500">Kelola data mahasiswa terdaftar</p>
        </div>
        <Link
          href="/dashboard/mahasiswa/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Tambah Data
        </Link>
      </div>

      <Suspense fallback={<div className="p-6 text-center text-gray-500">Memuat tabel mahasiswa...</div>}>
        <MahasiswaTableContent />
      </Suspense>
    </div>
  );
}