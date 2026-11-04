/**
 * Penyimpanan judul buatan guru (Tahap 3 — pratinjau lokal).
 * Pola yang sama seperti prototipe: data hanya di browser (localStorage),
 * tanpa menyentuh Supabase / tabel yang sudah ada.
 * - 'kp-judul-guru': daftar JudulGuru milik guru lokal.
 * - 'kp-judul-progres': progres pratinjau siswa per judul, dikunci
 *   per judul+fenomena+tahap (tidak bentrok dengan kunci lama fenomena:tahap).
 * Pemilik: semua judul lokal milik 'guru-lokal'; Paket Bawaan milik
 * 'sistem' dan tidak bisa diedit — hanya disalin.
 */
import type { JudulGuru, FenomenaGuru } from '~/data/judulGuru'
import { uidGuru, fenomenaBaru } from '~/data/judulGuru'
import { paketBawaan, ID_PAKET_BAWAAN } from '~/data/paketBawaan'

export const PEMILIK_GURU = 'guru-lokal'
const K_JUDUL = 'kp-judul-guru'
const K_PROGRES = 'kp-judul-progres'

export interface ProgresJudul {
  selesai: Record<string, boolean>
  pernahSalah: Record<string, boolean>
  jawaban: Record<string, any>
  lencana: string[]
  karya: { fenomenaId: string; baris: string[]; waktu: number }[]
}

function baca<T>(kunci: string, def: T): T {
  if (typeof window === 'undefined') return def
  try {
    const raw = window.localStorage.getItem(kunci)
    return raw ? JSON.parse(raw) as T : def
  } catch { return def }
}

function tulis(kunci: string, nilai: unknown) {
  if (typeof window === 'undefined') return
  try { window.localStorage.setItem(kunci, JSON.stringify(nilai)) } catch { /* abaikan */ }
}

export function daftarJudul(): JudulGuru[] {
  return baca<JudulGuru[]>(K_JUDUL, [])
}

export function simpanJudul(j: JudulGuru) {
  const semua = daftarJudul()
  const i = semua.findIndex(x => x.id === j.id)
  const simpan = { ...j, diubah: Date.now() }
  if (i >= 0) semua[i] = simpan
  else semua.push(simpan)
  tulis(K_JUDUL, semua)
  return simpan
}

export function hapusJudul(id: string) {
  tulis(K_JUDUL, daftarJudul().filter(x => x.id !== id))
  const p = baca<Record<string, ProgresJudul>>(K_PROGRES, {})
  delete p[id]
  tulis(K_PROGRES, p)
}

/** Judul baru kosong (pola prototipe "Mulai dari Kosong": 1 fenomena, 0 tahap). */
export function judulBaru(): JudulGuru {
  const j: JudulGuru = {
    id: uidGuru(),
    pemilik: PEMILIK_GURU,
    nama: 'Judul Pembelajaran Baru',
    deskripsi: '',
    cover: '📘',
    mode: 'wajib',
    status: 'draf',
    kelas: ['VII-A'],
    fenomena: [fenomenaBaru()],
    dibuat: Date.now(),
    diubah: Date.now(),
  }
  return simpanJudul(j)
}

/** Salinan Paket Bawaan yang bisa diedit (aslinya tidak bisa diedit). */
export function salinPaketBawaan(): JudulGuru {
  const p = paketBawaan()
  const j: JudulGuru = JSON.parse(JSON.stringify(p))
  j.id = uidGuru()
  j.pemilik = PEMILIK_GURU
  j.bawaan = false
  j.nama = `${p.nama} (Salinan)`
  j.status = 'draf'
  j.kelas = []
  j.dibuat = Date.now()
  j.diubah = Date.now()
  return simpanJudul(j)
}

export function ambilJudul(id: string): JudulGuru | null {
  if (id === ID_PAKET_BAWAAN) return paketBawaan()
  return daftarJudul().find(x => x.id === id) || null
}

/** Fenomena aktif (bukan arsip) — yang tampil di pratinjau & cek pra-terbit. */
export function fenomenaAktif(j: JudulGuru): FenomenaGuru[] {
  return j.fenomena.filter(f => !f.arsip)
}

export function kunciTahap(judulId: string, fenomenaId: string, tahapId: string): string {
  return `${judulId}:${fenomenaId}:${tahapId}`
}

export function progresJudul(judulId: string): ProgresJudul {
  const p = baca<Record<string, ProgresJudul>>(K_PROGRES, {})
  return p[judulId] || { selesai: {}, pernahSalah: {}, jawaban: {}, lencana: [], karya: [] }
}

export function simpanProgres(judulId: string, p: ProgresJudul) {
  const semua = baca<Record<string, ProgresJudul>>(K_PROGRES, {})
  semua[judulId] = p
  tulis(K_PROGRES, semua)
}

export function tandaiSelesaiJudul(judulId: string, fenomenaId: string, tahapId: string) {
  const p = progresJudul(judulId)
  p.selesai[`${fenomenaId}:${tahapId}`] = true
  simpanProgres(judulId, p)
}

export function tandaiPernahSalahJudul(judulId: string, fenomenaId: string) {
  const p = progresJudul(judulId)
  p.pernahSalah[fenomenaId] = true
  simpanProgres(judulId, p)
}

export function beriLencanaJudul(judulId: string, fenomenaId: string) {
  const p = progresJudul(judulId)
  if (!p.lencana.includes(fenomenaId)) p.lencana.push(fenomenaId)
  simpanProgres(judulId, p)
}

export function tambahKaryaJudul(judulId: string, fenomenaId: string, baris: string[]) {
  const p = progresJudul(judulId)
  p.karya.push({ fenomenaId, baris, waktu: Date.now() })
  simpanProgres(judulId, p)
}

export function resetProgresJudul(judulId: string) {
  const semua = baca<Record<string, ProgresJudul>>(K_PROGRES, {})
  delete semua[judulId]
  tulis(K_PROGRES, semua)
}

/**
 * Kunci berurutan untuk pratinjau (mode 'wajib' = default; 'bebas' = semua
 * terbuka). Fenomena yang diarsipkan dilewati dari rantai kunci.
 */
export function tahapTerkunci(j: JudulGuru, fenIdx: number, tahapIdx: number): boolean {
  if (j.mode === 'bebas') return false
  const fens = fenomenaAktif(j)
  const p = progresJudul(j.id)
  for (let fi = 0; fi < fenIdx; fi++) {
    for (const t of fens[fi].tahap) {
      if (!p.selesai[`${fens[fi].id}:${t.id}`]) return true
    }
  }
  for (let ti = 0; ti < tahapIdx; ti++) {
    if (!p.selesai[`${fens[fenIdx].id}:${fens[fenIdx].tahap[ti].id}`]) return true
  }
  return false
}

/** Apakah fenomena ini sudah pernah dikerjakan siswa (pratinjau)? → tidak bisa dihapus, hanya diarsipkan. */
export function fenomenaDikerjakan(judulId: string, fenomenaId: string): boolean {
  const p = progresJudul(judulId)
  return Object.keys(p.selesai).some(k => k.startsWith(`${fenomenaId}:`))
}
