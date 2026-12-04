import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";

interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  email: string;
  program_studi?: { program_studi?: string } | string;
  program_studi_id?: number;
}

interface Dosen {
  id: number;
  nidn?: string;
  nip?: string;
  nama?: string;
  nama_lengkap?: string;
}

interface CollectionResult<T> {
  data: T[];
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getCollection(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (!isRecord(data) || !("data" in data)) return [];
  if (Array.isArray(data.data)) return data.data;
  if (isRecord(data.data) && Array.isArray(data.data.data)) return data.data.data;
  return [];
}

function isMahasiswa(value: unknown): value is Mahasiswa {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.nim === "string" &&
    typeof value.nama === "string" &&
    typeof value.email === "string"
  );
}

function isDosen(value: unknown): value is Dosen {
  return isRecord(value) && typeof value.id === "number";
}

async function getCollectionFromApi<T>(
  endpoint: "mahasiswa" | "dosen",
  token: string,
  isItem: (value: unknown) => value is T,
): Promise<CollectionResult<T>> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${endpoint}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    const responseText = await response.text();
    let responseData: unknown;

    try {
      responseData = JSON.parse(responseText);
    } catch {
      return { data: [], error: `Respons API ${endpoint} tidak dapat dibaca.` };
    }

    if (!response.ok) {
      const message =
        isRecord(responseData) && typeof responseData.message === "string"
          ? responseData.message
          : `Gagal memuat data ${endpoint}.`;
      return { data: [], error: `${message} (HTTP ${response.status})` };
    }

    return { data: getCollection(responseData).filter(isItem) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    return { data: [], error: `Gagal terhubung ke API ${endpoint}: ${message}` };
  }
}

async function getUserName(token: string): Promise<string | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!isRecord(data)) return null;
    const user = isRecord(data.data) ? data.data : data;
    return typeof user.name === "string" ? user.name : null;
  } catch {
    return null;
  }
}

async function DashboardContent() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        Sesi tidak ditemukan. Silakan login kembali untuk melihat ringkasan dashboard.
      </div>
    );
  }

  const [userName, mahasiswaResult, dosenResult] = await Promise.all([
    getUserName(token),
    getCollectionFromApi("mahasiswa", token, isMahasiswa),
    getCollectionFromApi("dosen", token, isDosen),
  ]);
  const errors = [mahasiswaResult.error, dosenResult.error].filter(Boolean);

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 px-6 py-8 text-white shadow-xl shadow-blue-950/10 sm:px-9 sm:py-10">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
        <div className="absolute -bottom-36 right-28 h-72 w-72 rounded-full border-[1px] border-white/10" />
        <div className="relative z-[1] flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Ringkasan akademik</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Selamat datang{userName ? `, ${userName}` : ""}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
              Pantau data akademik dan kelola informasi sivitas kampus dari satu dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/mahasiswa/create" className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50">
              + Mahasiswa
            </Link>
            <Link href="/dashboard/dosen/create" className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15">
              + Dosen
            </Link>
          </div>
        </div>
        <div className="relative z-[1] mt-8 flex items-center gap-2 text-xs text-blue-100/70">
          <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.8)]" />
          Portal akademik siap digunakan
        </div>
      </section>

      {errors.length > 0 && (
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold">Sebagian ringkasan belum tersedia.</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-amber-800">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}

      <section aria-label="Statistik data" className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/mahasiswa" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Mahasiswa</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{mahasiswaResult.error ? "—" : mahasiswaResult.data.length}</p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-sm font-black text-blue-700">M</span>
          </div>
          <p className="mt-5 flex items-center gap-1 text-sm font-semibold text-blue-700">
            Lihat data mahasiswa <span className="transition group-hover:translate-x-1">→</span>
          </p>
        </Link>

        <Link href="/dashboard/dosen" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Dosen</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{dosenResult.error ? "—" : dosenResult.data.length}</p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-sm font-black text-violet-700">D</span>
          </div>
          <p className="mt-5 flex items-center gap-1 text-sm font-semibold text-violet-700">
            Lihat data dosen <span className="transition group-hover:translate-x-1">→</span>
          </p>
        </Link>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-bold text-slate-900">Mahasiswa terbaru</h2>
            <p className="mt-1 text-sm text-slate-500">Data terbaru dari daftar mahasiswa</p>
          </div>
          <Link href="/dashboard/mahasiswa" className="text-sm font-semibold text-blue-700 hover:text-blue-800">Lihat semua →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:px-6">Mahasiswa</th>
                <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">NIM</th>
                <th className="hidden px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 md:table-cell">Email</th>
                <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:px-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mahasiswaResult.data.slice(0, 5).map((mahasiswa) => (
                <tr key={mahasiswa.id} className="transition hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                        {mahasiswa.nama.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="text-sm font-semibold text-slate-800">{mahasiswa.nama}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{mahasiswa.nim}</td>
                  <td className="hidden whitespace-nowrap px-5 py-4 text-sm text-slate-500 md:table-cell">{mahasiswa.email}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-right sm:px-6">
                    <Link href={`/dashboard/mahasiswa/${mahasiswa.id}/edit`} className="text-sm font-semibold text-blue-700 hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
              {mahasiswaResult.data.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">
                    {mahasiswaResult.error ? "Data tidak dapat dimuat saat ini." : "Belum ada data mahasiswa."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Memuat dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
