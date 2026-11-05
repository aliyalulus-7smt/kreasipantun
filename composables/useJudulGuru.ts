/**
 * Judul buatan guru (model A: akun + database).
 *
 * - CRUD judul lewat API /api/v1/judul (per akun guru; kepemilikan dicek
 *   server dari sesi BFF). Paket Bawaan tetap built-in (data/paketBawaan)
 *   dan tidak pernah ditulis ke database — hanya salinannya.
 * - Progres pratinjau siswa tetap localStorage ('kp-judul-progres'):
 *   progres pratinjau bersifat per perangkat dan tidak ikut ke server.
 * - Impor satu kali: bila localStorage masih menyimpan judul lokal lama
 *   ('kp-judul-guru', mis. contoh dari sesi browser sebelum model A),
 *   judul itu diimpor ke akun guru lewat API saat daftar pertama dimuat,
 *   lalu dihapus dari lokal per judul yang berhasil — tidak hilang diam-diam
 *   dan tidak terduplikasi saat login berikutnya (kunci lokal sudah bersih).
 */
import type { JudulGuru, FenomenaGuru } from '~/data/judulGuru'
import { paketBawaan, ID_PAKET_BAWAAN } from '~/data/paketBawaan'

const K_JUDUL_LEGASI = 'kp-judul-guru'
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

/** Pesan error $fetch yang layak tampil ke guru. */
export function pesanGalat(e: any): string {
  return e?.data?.message || e?.message || 'Terjadi kesalahan. Coba lagi.'
}

function kodeGalat(e: any): number | undefined {
  return e?.statusCode ?? e?.status
}

/* ---------------- Judul via API ---------------- */

function judulLokal(): JudulGuru[] {
  return baca<JudulGuru[]>(K_JUDUL_LEGASI, [])
}

function hapusJudulLokal(id: string) {
  tulis(K_JUDUL_LEGASI, judulLokal().filter(x => x.id !== id))
}

function buangKunciLokal() {
  if (typeof window === 'undefined') return
  try { window.localStorage.removeItem(K_JUDUL_LEGASI) } catch { /* abaikan */ }
}

/** Buang field yang hanya milik client (id/pemilik/bawaan/timestamp) sebelum kirim ke API. */
function dokumenKirim(j: JudulGuru): Record<string, any> {
  const { id: _id, pemilik: _p, bawaan: _b, dibuat: _d1, diubah: _d2, ...doc } = j as any
  return doc
}

/**
 * Impor judul lokal lama ke akun guru (sekali saja, per judul).
 * Judul berstatus terbit yang ditolak gerbang pra-terbit server diimpor
 * sebagai draf. Judul yang gagal diimpor DIBIARKAN di lokal agar bisa
 * dicoba lagi saat login berikutnya (tidak hilang diam-diam).
 */
export async function imporLokalJikaAda(): Promise<{ diimpor: number; jadiDraf: number }> {
  let diimpor = 0
  let jadiDraf = 0
  for (const j of [...judulLokal()]) {
    if (j.bawaan) { hapusJudulLokal(j.id); continue }
    const doc = dokumenKirim(j)
    try {
      await $fetch('/api/v1/judul', { method: 'POST', body: doc })
      diimpor++
    } catch (e: any) {
      if (doc.status === 'terbit' && kodeGalat(e) === 422) {
        try {
          await $fetch('/api/v1/judul', { method: 'POST', body: { ...doc, status: 'draf' } })
          diimpor++
          jadiDraf++
        } catch (e2) {
          console.warn('[judul] impor judul lokal gagal, dilewati:', j.nama, e2)
          continue
        }
      } else {
        console.warn('[judul] impor judul lokal gagal, dilewati:', j.nama, e)
        continue
      }
    }
    hapusJudulLokal(j.id)
  }
  if (!judulLokal().length) buangKunciLokal()
  return { diimpor, jadiDraf }
}

/** Daftar judul milik guru yang login (impor lokal dulu bila ada). */
export async function daftarJudul(): Promise<JudulGuru[]> {
  await imporLokalJikaAda()
  const r = await $fetch<{ data: { judul: JudulGuru[] } }>('/api/v1/judul')
  return r.data.judul
}

export async function ambilJudul(id: string): Promise<JudulGuru | null> {
  if (id === ID_PAKET_BAWAAN) return paketBawaan()
  try {
    const r = await $fetch<{ data: { judul: JudulGuru } }>(`/api/v1/judul/${id}`)
    return r.data.judul
  } catch (e: any) {
    if (kodeGalat(e) === 404) {
      // Fallback: judul lokal yang belum sempat diimpor (tautan dalam lama).
      const lokal = judulLokal().find(x => x.id === id)
      if (lokal) {
        try {
          const r = await $fetch<{ data: { judul: JudulGuru } }>(
            '/api/v1/judul', { method: 'POST', body: dokumenKirim(lokal) },
          )
          hapusJudulLokal(id)
          return r.data.judul
        } catch { return null }
      }
      return null
    }
    throw e
  }
}

export async function simpanJudul(j: JudulGuru): Promise<JudulGuru> {
  if (j.bawaan) throw new Error('Paket Bawaan tidak bisa diedit langsung — salin dulu.')
  const r = await $fetch<{ data: { judul: JudulGuru } }>(
    `/api/v1/judul/${j.id}`, { method: 'PUT', body: dokumenKirim(j) },
  )
  return r.data.judul
}

/** Judul baru kosong (pola prototipe "Mulai dari Kosong": 1 fenomena, 0 tahap). */
export async function judulBaru(): Promise<JudulGuru> {
  const r = await $fetch<{ data: { judul: JudulGuru } }>('/api/v1/judul', {
    method: 'POST',
    body: {
      nama: 'Judul Pembelajaran Baru',
      deskripsi: '',
      cover: '📘',
      mode: 'wajib',
      status: 'draf',
      kelas: ['VII-A'],
      fenomena: [{
        nama: 'Fenomena Baru',
        deskripsi: '',
        ilustrasi: '',
        warna: 'sky',
        ikon: '🌿',
        lencana: { nama: 'Lencana Baru', pesan: 'Hebat! Kamu menyelesaikan fenomena ini.' },
        tahap: [],
        arsip: false,
      }],
    },
  })
  return r.data.judul
}

/** Salinan Paket Bawaan yang bisa diedit (aslinya tidak bisa diedit). */
export async function salinPaketBawaan(): Promise<JudulGuru> {
  const p = paketBawaan()
  const doc = JSON.parse(JSON.stringify(p))
  delete doc.id
  delete doc.pemilik
  delete doc.bawaan
  delete doc.dibuat
  delete doc.diubah
  doc.nama = `${p.nama} (Salinan)`
  doc.status = 'draf'
  doc.kelas = []
  const r = await $fetch<{ data: { judul: JudulGuru } }>(
    '/api/v1/judul', { method: 'POST', body: doc },
  )
  return r.data.judul
}

export async function hapusJudul(id: string) {
  if (id === ID_PAKET_BAWAAN) return
  await $fetch(`/api/v1/judul/${id}`, { method: 'DELETE' })
  const p = baca<Record<string, ProgresJudul>>(K_PROGRES, {})
  delete p[id]
  tulis(K_PROGRES, p)
}

/* ---------------- Util tampilan (tidak berubah) ---------------- */

/** Fenomena aktif (bukan arsip) — yang tampil di pratinjau & cek pra-terbit. */
export function fenomenaAktif(j: JudulGuru): FenomenaGuru[] {
  return j.fenomena.filter(f => !f.arsip)
}

export function kunciTahap(judulId: string, fenomenaId: string, tahapId: string): string {
  return `${judulId}:${fenomenaId}:${tahapId}`
}

/* ---------------- Progres pratinjau (tetap localStorage) ---------------- */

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
