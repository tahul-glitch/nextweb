export interface ProgramStudi {
  id: number;
  program_studi: string;
}

export const PROGRAM_STUDI_OPTIONS: ProgramStudi[] = [
  { id: 1, program_studi: "Teknik Informatika" },
  { id: 2, program_studi: "Teknologi Rekayasa Perangkat Lunak" },
  { id: 3, program_studi: "Teknologi Rekayasa Multimedia" },
];

export function getProgramStudiIdByName(value: unknown): string {
  if (typeof value !== "string") return "";
  const match = PROGRAM_STUDI_OPTIONS.find(
    (option) => option.program_studi.toLowerCase() === value.trim().toLowerCase(),
  );
  return match ? String(match.id) : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getCollection(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isRecord(value) || !("data" in value)) return [];
  if (Array.isArray(value.data)) return value.data;
  if (isRecord(value.data) && Array.isArray(value.data.data)) return value.data.data;
  return [];
}

export function getProgramStudiList(response: unknown): ProgramStudi[] {
  const programs = new Map<number, string>();

  for (const value of getCollection(response)) {
    if (!isRecord(value)) continue;

    const relation = value.program_studi;
    const relationRecord = isRecord(relation) ? relation : null;
    const idValue =
      value.program_studi_id ??
      relationRecord?.id;
    const id =
      typeof idValue === "number"
        ? idValue
        : typeof idValue === "string" && /^\d+$/.test(idValue)
          ? Number(idValue)
          : 0;
    const name =
      (typeof relation === "string" ? relation : relationRecord?.program_studi) ??
      value.nama_program_studi ??
      value.prodi;

    if (id > 0 && typeof name === "string" && name.trim()) {
      programs.set(id, name.trim());
    }
  }

  return Array.from(programs, ([id, program_studi]) => ({ id, program_studi }));
}
