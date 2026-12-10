// utils/anotasi.ts
// Anotasi guru per kata pada pantun siswa (user, 10 Des 2026).
// Satu anotasi menandai SATU kata dalam SATU larik:
//   { baris: 1-4, kata, awal, akhir, jenis: 'coret'|'sorot', komentar }
// awal/akhir = offset karakter dalam larik itu (0-based, akhir eksklusif).
// Anotasi HANYA metadata lapisan tampilan — teks larik1-4 tidak pernah
// diubah. Disimpan di kolom works.anotasi_guru (jsonb, migrasi 007),
// bersama skor rubrik + komentar umum lewat POST /api/v1/works/[id]/nilai.

export const MAKS_KOMENTAR_ANOTASI = 140
export const MAKS_ANOTASI_PER_KARYA = 20

export type JenisAnotasi = 'coret' | 'sorot'

export interface AnotasiGuru {
  baris: number
  kata: string
  awal: number
  akhir: number
  jenis: JenisAnotasi
  komentar: string
}

export interface KataLarik {
  kata: string
  awal: number
  akhir: number
}

/**
 * Pecah satu larik menjadi kata-kata beserta offsetnya
 * (dipakai pemilih kata guru di halaman nilai).
 */
export function pecahKata(larik: string): KataLarik[] {
  const out: KataLarik[] = []
  const re = /\S+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(larik || '')) !== null) {
    out.push({ kata: m[0], awal: m.index, akhir: m.index + m[0].length })
  }
  return out
}

/**
 * Normalisasi + validasi daftar anotasi terhadap 4 larik karya.
 * Melempar Error berbahasa Indonesia bila ada yang tidak sah:
 * baris 1-4, offset di dalam larik, kata cocok dengan substring pada
 * offset itu, jenis valid, komentar ≤ 140 karakter, tanpa tumpang
 * tindih dalam satu baris. Kembalikan daftar terurut (baris, awal)
 * tanpa duplikat persis. null/undefined -> [] (belum ada koreksi).
 */
export function normalisasiAnotasi(input: unknown, larik: (string | null | undefined)[]): AnotasiGuru[] {
  if (input === undefined || input === null) return []
  if (!Array.isArray(input)) throw new Error('Koreksi harus berupa daftar.')
  if (input.length > MAKS_ANOTASI_PER_KARYA) {
    throw new Error(`Maksimal ${MAKS_ANOTASI_PER_KARYA} koreksi per karya.`)
  }
  const teks = (larik || []).map(l => l || '')
  const hasil: AnotasiGuru[] = []
  for (const mentah of input) {
    if (!mentah || typeof mentah !== 'object') throw new Error('Satu koreksi tidak sah.')
    const a = mentah as Record<string, unknown>
    const baris = Number(a.baris)
    if (!Number.isInteger(baris) || baris < 1 || baris > 4) {
      throw new Error('Nomor baris koreksi harus 1 sampai 4.')
    }
    const teksBaris = teks[baris - 1] ?? ''
    const awal = Number(a.awal)
    const akhir = Number(a.akhir)
    if (!Number.isInteger(awal) || !Number.isInteger(akhir) || awal < 0 || awal >= akhir || akhir > teksBaris.length) {
      throw new Error('Posisi kata yang dikoreksi tidak sah.')
    }
    const kata = String(a.kata ?? '')
    if (!kata || teksBaris.slice(awal, akhir) !== kata) {
      throw new Error(`Kata "${kata}" tidak cocok dengan isi baris ${baris}.`)
    }
    const jenis = a.jenis
    if (jenis !== 'coret' && jenis !== 'sorot') {
      throw new Error('Jenis koreksi harus Coret atau Sorot.')
    }
    const komentar = String(a.komentar ?? '').trim()
    if (komentar.length > MAKS_KOMENTAR_ANOTASI) {
      throw new Error(`Komentar koreksi maksimal ${MAKS_KOMENTAR_ANOTASI} karakter.`)
    }
    hasil.push({ baris, kata, awal, akhir, jenis, komentar })
  }
  // Urutkan, lalu buang duplikat persis (kata + posisi + jenis sama)
  // supaya tidak dianggap tumpang tindih dengan dirinya sendiri.
  const urut = [...hasil].sort((x, y) => x.baris - y.baris || x.awal - y.awal)
  const kunci = new Set<string>()
  const unik = urut.filter((a) => {
    const k = `${a.baris}:${a.awal}:${a.akhir}:${a.jenis}`
    if (kunci.has(k)) return false
    kunci.add(k)
    return true
  })
  // Tanpa tumpang tindih dalam satu baris (diurutkan dulu).
  for (let i = 1; i < unik.length; i++) {
    const s = unik[i - 1]
    const b = unik[i]
    if (s.baris === b.baris && b.awal < s.akhir) {
      throw new Error('Koreksi tidak boleh tumpang tindih dalam satu baris.')
    }
  }
  return unik
}

export interface SegmenLarik {
  teks: string
  jenis: JenisAnotasi | null
  anotasi?: AnotasiGuru
}

/**
 * Segmen satu larik untuk render: potongan teks biasa / coret / sorot,
 * berurutan. Anotasi yang tidak sah terhadap teks (mis. data lama)
 * dilewati diam-diam — teks asli selalu tampil utuh.
 */
export function segmenLarik(larik: string, anotasi: AnotasiGuru[], baris: number): SegmenLarik[] {
  const teks = larik || ''
  const milik = (anotasi || []).filter(a => a && a.baris === baris).sort((x, y) => x.awal - y.awal)
  const segmen: SegmenLarik[] = []
  let pos = 0
  for (const a of milik) {
    if (typeof a.awal !== 'number' || typeof a.akhir !== 'number' || a.awal < pos || a.akhir > teks.length || a.awal >= a.akhir) continue
    if (a.awal > pos) segmen.push({ teks: teks.slice(pos, a.awal), jenis: null })
    segmen.push({ teks: teks.slice(a.awal, a.akhir), jenis: a.jenis, anotasi: a })
    pos = a.akhir
  }
  if (pos < teks.length) segmen.push({ teks: teks.slice(pos), jenis: null })
  if (!segmen.length) segmen.push({ teks, jenis: null })
  return segmen
}

/**
 * Petakan komentar per baris dari daftar anotasi: untuk tiap baris 1-4,
 * ambil komentar anotasi PERTAMA di baris itu ('' bila baris itu belum
 * punya anotasi, atau anotasi pertamanya tanpa komentar).
 * Dipakai prefill kolom komentar per baris di halaman nilai guru.
 */
export function komentarPerBaris(anotasi: AnotasiGuru[]): string[] {
  const out = ['', '', '', '']
  const sudah = [false, false, false, false]
  const urut = [...(anotasi || [])].sort((x, y) => x.baris - y.baris || x.awal - y.awal)
  for (const a of urut) {
    if (!a || a.baris < 1 || a.baris > 4) continue
    if (!sudah[a.baris - 1]) {
      out[a.baris - 1] = a.komentar || ''
      sudah[a.baris - 1] = true
    }
  }
  return out
}

export interface KataTerpilih {
  baris: number
  awal: number
  akhir: number
  kata: string
}

/**
 * Bangun anotasi dari kata-kata yang dipilih guru: komentar tiap
 * anotasi diambil dari kolom komentar di bawah BARIS tempat kata itu
 * berada (kosong = tanpa komentar). Boleh lintas baris sekaligus.
 */
export function buatAnotasiDariPilihan(
  pilihan: KataTerpilih[],
  jenis: JenisAnotasi,
  komentarBaris: string[],
): AnotasiGuru[] {
  return (pilihan || []).map(k => ({
    baris: k.baris,
    kata: k.kata,
    awal: k.awal,
    akhir: k.akhir,
    jenis,
    komentar: (komentarBaris[k.baris - 1] || '').trim(),
  }))
}
