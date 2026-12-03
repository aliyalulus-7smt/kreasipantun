/**
 * Rubrik penilaian pantun — 5 aspek (user, 2 Des 2026).
 * Satu-satunya sumber daftar aspek: dipakai form penilaian teman
 * (galeri karya), form penilaian guru (detail karya), dan validasi
 * server.
 *
 * GURU (diubah user, 3 Des 2026): skor 1–4 per aspek, nilai = jumlah
 * skor × 5 (5 aspek × skor 4 = 20 poin → ×5 = 100; semua skor 1 → 25).
 * TEMAN: tetap centang per aspek (bukan skala): tiap centang 20 poin,
 * 5 centang = 100. Penilaian guru lama (centang, sebelum 3 Des) tetap
 * tersimpan di kolom centang_guru dan tetap ditampilkan; penilaian baru
 * memakai kolom skor_guru. Keterangan panjang tiap aspek ada di buku
 * panduan (dibuat user sendiri), bukan di aplikasi.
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

/** Satu centang (penilaian teman) = 20 poin; 5 centang = 100. */
export const SKOR_PER_ASPEK = 20

/** Skala penilaian guru per aspek: 1–4 (user, 3 Des 2026). */
export const SKOR_MIN = 1
export const SKOR_MAKS = 4
/** Jumlah skor maksimal 5 aspek (5 × 4) — dikali 5 jadi nilai 0–100. */
export const SKOR_TOTAL_MAKS = 20
export const PENGALI_NILAI_SKALA = 5

export type SkorGuru = Partial<Record<AspekPenilaianId, number>>

/** Bersihkan kiriman skor guru: hanya id aspek yang dikenal, nilai bulat 1–4. */
export function normalisasiSkor(input: unknown): SkorGuru {
  const out: SkorGuru = {}
  if (input && typeof input === 'object') {
    for (const id of ID_ASPEK_PENILAIAN) {
      const n = Number((input as Record<string, unknown>)[id])
      if (Number.isInteger(n) && n >= SKOR_MIN && n <= SKOR_MAKS) {
        out[id as AspekPenilaianId] = n
      }
    }
  }
  return out
}

/** True bila kelima aspek sudah punya skor 1–4. */
export function skorLengkap(skor: SkorGuru): skor is Record<AspekPenilaianId, number> {
  return ID_ASPEK_PENILAIAN.every(id => typeof skor[id as AspekPenilaianId] === 'number')
}

/** Jumlah skor 5 aspek (null bila belum lengkap). */
export function totalSkor(skor: SkorGuru): number | null {
  if (!skorLengkap(skor)) return null
  return ID_ASPEK_PENILAIAN.reduce((s, id) => s + (skor[id as AspekPenilaianId] as number), 0)
}

/** Nilai guru 0–100 dari skor skala: jumlah skor × 5 (null bila belum lengkap). */
export function hitungNilaiSkala(skor: SkorGuru): number | null {
  const total = totalSkor(skor)
  return total === null ? null : total * PENGALI_NILAI_SKALA
}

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
