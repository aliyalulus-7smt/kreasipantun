/**
 * Pembantu kecil untuk formulir tulis Asah revisi (2 tugas).
 * TIDAK menyentuh utils/validatePantun.ts — definisi "pantun benar"
 * tetap hanya di sana; di sini hanya soal baris mana yang disediakan
 * soal dan pemeriksaan bentuk akhir baris ke-4 (pertanyaan/ajakan).
 */

export type ModeAkhir = 'tanya' | 'ajakan' | null

/** Indeks baris yang disediakan soal (sampiran = baris 1-2, isi = baris 3-4). */
export function barisSoal(data: Record<string, any>): Set<number> {
  const s = new Set<number>()
  if (Array.isArray(data.sampiran)) data.sampiran.forEach((b: string, i: number) => { if (i < 2 && b) s.add(i) })
  if (Array.isArray(data.isi)) data.isi.forEach((b: string, j: number) => { const i = j + 2; if (b) s.add(i) })
  return s
}

/** Baris awal: baris soal terisi, sisanya kosong. */
export function barisAwal(data: Record<string, any>): string[] {
  const b = ['', '', '', '']
  if (Array.isArray(data.sampiran)) data.sampiran.forEach((x: string, i: number) => { if (i < 2 && x) b[i] = x })
  if (Array.isArray(data.isi)) data.isi.forEach((x: string, j: number) => { const i = j + 2; if (x) b[i] = x })
  return b
}

/**
 * Pemeriksaan bentuk akhir baris ke-4.
 * - 'tanya': keras — baris 4 harus berakhiran "?".
 * - 'ajakan': lunak — hanya peringatan (deteksi ajakan itu fuzzy: kata
 *   yuk/ayo/mari/ajak atau akhiran "!"); tidak pernah memblokir simpan.
 */
export function cekAkhir(baris: string[], mode: ModeAkhir): { ok: boolean; pesan: string } {
  const b4 = (baris[3] || '').trim()
  if (mode === 'tanya') {
    const ok = b4.endsWith('?')
    return { ok, pesan: ok ? 'Baris terakhir berupa pertanyaan ✓' : 'Baris terakhir harus berupa pertanyaan (akhiri dengan "?").' }
  }
  if (mode === 'ajakan') {
    const ok = /(yuk|ayo|mari|ajak|bersama)/i.test(b4) || b4.endsWith('!')
    return { ok, pesan: ok ? 'Baris terakhir berupa ajakan ✓' : 'Pastikan baris terakhir berupa ajakan (mis. diawali "Yuk", "Ayo", atau "Mari").' }
  }
  return { ok: true, pesan: '' }
}
