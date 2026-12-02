/**
 * Rubrik penilaian pantun — 5 aspek (user, 2 Des 2026).
 * Satu-satunya sumber daftar aspek: dipakai form penilaian teman
 * (galeri karya), form penilaian guru (detail karya), dan validasi
 * server. Penilaian = centang per aspek (bukan skala 1-4): tiap
 * centang 20 poin, 5 centang = 100. Keterangan panjang tiap aspek
 * ada di buku panduan (dibuat user sendiri), bukan di aplikasi.
 */
export const ASPEK_PENILAIAN = [
  { id: 'tema', nama: 'Kesesuaian Tema', indikator: 'Kesesuaian isi pantun dengan tema atau fenomena yang dipilih.' },
  { id: 'amanat', nama: 'Kejelasan Amanat', indikator: 'Kejelasan pesan atau nasihat yang ingin disampaikan melalui pantun.' },
  { id: 'diksi', nama: 'Ketepatan Diksi', indikator: 'Ketepatan pemilihan kata, penggunaan bahasa, dan keefektifan ungkapan dalam pantun.' },
  { id: 'kepaduan', nama: 'Kepaduan Isi', indikator: 'Keterkaitan antarbaris isi sehingga membentuk makna yang utuh dan mudah dipahami.' },
  { id: 'kreativitas', nama: 'Kreativitas dan Keaslian', indikator: 'Kebaruan gagasan, keunikan ungkapan, dan kemampuan menghasilkan pantun secara kreatif.' },
] as const

export type AspekPenilaianId = (typeof ASPEK_PENILAIAN)[number]['id']

export const ID_ASPEK_PENILAIAN: readonly string[] = ASPEK_PENILAIAN.map(a => a.id)

/** Satu centang = 20 poin; 5 centang = 100. */
export const SKOR_PER_ASPEK = 20

/** Bersihkan kiriman centang: hanya id aspek yang dikenal, tanpa duplikat, urut sesuai rubrik. */
export function normalisasiCentang(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const kirim = new Set(input.filter((x): x is string => typeof x === 'string'))
  return ID_ASPEK_PENILAIAN.filter(id => kirim.has(id))
}

/** Nilai 0–100 dari centang (jumlah centang × 20). */
export function hitungNilai(centang: readonly string[]): number {
  return normalisasiCentang(centang).length * SKOR_PER_ASPEK
}

/** Nama aspek dari id (untuk tampilan ringkasan). */
export function namaAspek(id: string): string {
  return ASPEK_PENILAIAN.find(a => a.id === id)?.nama ?? id
}
