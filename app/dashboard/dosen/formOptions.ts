export interface DosenSelectOption {
  value: string;
  label: string;
}

export const BIDANG_KEILMUAN_OPTIONS: DosenSelectOption[] = [
  { value: "Informatika", label: "Informatika" },
  { value: "Ilmu Komputer", label: "Ilmu Komputer" },
  { value: "Sistem Informasi", label: "Sistem Informasi" },
  { value: "Jaringan Komputer", label: "Jaringan Komputer" },
  { value: "Pemrograman", label: "Pemrograman" },
  { value: "Rekayasa Perangkat Lunak", label: "Rekayasa Perangkat Lunak" },
  { value: "Kecerdasan Buatan", label: "Kecerdasan Buatan" },
  { value: "Keamanan Siber", label: "Keamanan Siber" },
  { value: "Basis Data", label: "Basis Data" },
  { value: "Komputasi Awan", label: "Komputasi Awan" },
  { value: "Statistika", label: "Statistika" },
  { value: "Mobile", label: "Mobile" },
];

export const JABATAN_FUNGSIONAL_OPTIONS: DosenSelectOption[] = [
  { value: "tenaga pengajar", label: "Tenaga Pengajar" },
  { value: "asisten ahli", label: "Asisten Ahli" },
  { value: "lektor", label: "Lektor" },
  { value: "lektor kepala", label: "Lektor Kepala" },
  { value: "guru besar", label: "Guru Besar" },
];

export const STATUS_OPTIONS: DosenSelectOption[] = [
  { value: "aktif", label: "Aktif" },
  { value: "cuti", label: "Cuti" },
  { value: "tugas belajar", label: "Tugas Belajar" },
  { value: "nonaktif", label: "Nonaktif" },
  { value: "pensiun", label: "Pensiun" },
];
