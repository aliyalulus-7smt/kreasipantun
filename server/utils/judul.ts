/**
 * Util server untuk Judul Pembelajaran milik guru (model A: akun + database).
 *
 * Kepemilikan TIDAK PERNAH diambil dari body/query client. Satu-satunya
 * sumber kebenaran adalah sesi BFF (getSessionUser): setiap query difilter
 * guru_id = user.id, dan setiap akses per id dicek guru_id-nya dulu.
 * Akun siswa (dan yang belum login) ditolak 403 di requireGuru.
 *
 * Pemetaan: dokumen JudulGuru (nested) <-> tabel ternormalisasi
 * judul_pembelajaran / fenomena_guru / lencana_guru / tahap_guru
 * (supabase/migrasi-judul-guru.sql). butir_tahap sengaja TIDAK ditulis
 * (opsional; sumber kebenaran tetap tahap_guru.data). progres_judul juga
 * TIDAK dipakai API ini — progres pratinjau tetap localStorage di client.
 */
import { useServiceDb } from './db'
import { getSessionUser } from './session'
import { cekPraTerbit } from '../../utils/cekPraTerbit'
import type { JudulGuru, FenomenaGuru, TahapGuru } from '../../data/judulGuru'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function uuidValid(id: string) { return UUID_RE.test(id) }

/** Guru yang sedang login (sesi BFF). 403 bila belum login / bukan guru. */
export async function requireGuru(event: any) {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })
  return user
}

/* ---------------- Validasi dokumen (tidak percaya input client) ---------------- */

function gagal422(pesan: string): never { throw createError({ statusCode: 422, message: pesan }) }

function teksWajib(v: any, nama: string, maks = 200): string {
  const s = typeof v === 'string' ? v.trim() : ''
  if (!s) gagal422(`${nama} wajib diisi.`)
  if (s.length > maks) gagal422(`${nama} maksimal ${maks} karakter.`)
  return s
}

function teksOpsional(v: any, maks: number, def = ''): string {
  const s = typeof v === 'string' ? v : def
  if (s.length > maks) gagal422(`Isian melebihi ${maks} karakter.`)
  return s
}

function enumValid(v: any, pilihan: string[], def: string): string {
  if (v === undefined || v === null) return def
  if (!pilihan.includes(v)) gagal422(`Nilai tidak valid: ${String(v)}.`)
  return v
}

export interface DokumenTahap {
  id?: string
  nama: string
  template: string
  label5E: string
  syarat: 'semua' | 'baca'
  umpan: 'langsung' | 'tunda'
  bolehUlang: boolean
  data: Record<string, any>
}

export interface DokumenFenomena {
  id?: string
  nama: string
  deskripsi: string
  ilustrasi: string
  warna: string
  ikon: string
  arsip: boolean
  lencana: { nama: string; pesan: string; gambar_url: string }
  tahap: DokumenTahap[]
}

export interface DokumenJudul {
  nama: string
  deskripsi: string
  cover: string
  mode: 'wajib' | 'bebas'
  status: 'draf' | 'terbit' | 'arsip'
  kelas: string[]
  suplemen: string
  fenomena: DokumenFenomena[]
}

/**
 * Bersihkan + validasi dokumen judul dari client.
 * `pertahankanId`: true = id fenomena/tahap berbentuk UUID dipertahankan
 * (jalur update, supaya id stabil antar simpan); false = semua id diabaikan
 * dan server membangkitkan UUID baru (jalur buat/salin/impor).
 * Field id/pemilik/bawaan/dibuat/diubah dari client SELALU diabaikan.
 */
export function validasiDokumen(body: any, pertahankanId: boolean): DokumenJudul {
  if (!body || typeof body !== 'object' || Array.isArray(body)) gagal422('Dokumen judul tidak valid.')
  const idValid = (v: any): string | undefined =>
    (pertahankanId && typeof v === 'string' && uuidValid(v)) ? v : undefined

  const kelasRaw = body.kelas === undefined ? [] : body.kelas
  if (!Array.isArray(kelasRaw)) gagal422('Kelas harus berupa daftar.')
  const kelas = kelasRaw
    .map((k: any) => (typeof k === 'string' ? k.trim() : ''))
    .filter(Boolean)
    .slice(0, 50)
  if (kelas.some(k => k.length > 50)) gagal422('Nama kelas maksimal 50 karakter.')

  const fenRaw = body.fenomena === undefined ? [] : body.fenomena
  if (!Array.isArray(fenRaw)) gagal422('Fenomena harus berupa daftar.')
  if (fenRaw.length > 50) gagal422('Maksimal 50 fenomena per judul.')

  const fenomena: DokumenFenomena[] = fenRaw.map((f: any, fi: number) => {
    if (!f || typeof f !== 'object' || Array.isArray(f)) gagal422(`Fenomena ke-${fi + 1} tidak valid.`)
    const tahapRaw = f.tahap === undefined ? [] : f.tahap
    if (!Array.isArray(tahapRaw)) gagal422(`Tahap fenomena "${f.nama || fi + 1}" harus berupa daftar.`)
    if (tahapRaw.length > 100) gagal422(`Maksimal 100 tahap per fenomena.`)
    const lencana = (f.lencana && typeof f.lencana === 'object' && !Array.isArray(f.lencana)) ? f.lencana : {}
    const tahap: DokumenTahap[] = tahapRaw.map((t: any, ti: number) => {
      if (!t || typeof t !== 'object' || Array.isArray(t)) gagal422(`Tahap ke-${ti + 1} fenomena "${f.nama || fi + 1}" tidak valid.`)
      const data = t.data === undefined ? {} : t.data
      if (!data || typeof data !== 'object' || Array.isArray(data)) gagal422(`Data tahap "${t.nama || ti + 1}" harus berupa objek.`)
      return {
        id: idValid(t.id),
        nama: teksWajib(t.nama, `Nama tahap ke-${ti + 1}`),
        template: teksWajib(t.template, `Template tahap "${t.nama || ti + 1}"`, 100),
        label5E: teksOpsional(t.label5E, 200),
        syarat: enumValid(t.syarat, ['semua', 'baca'], 'semua') as 'semua' | 'baca',
        umpan: enumValid(t.umpan, ['langsung', 'tunda'], 'langsung') as 'langsung' | 'tunda',
        bolehUlang: t.bolehUlang === undefined ? true : !!t.bolehUlang,
        data,
      }
    })
    return {
      id: idValid(f.id),
      nama: teksWajib(f.nama, `Nama fenomena ke-${fi + 1}`),
      deskripsi: teksOpsional(f.deskripsi, 2000),
      ilustrasi: teksOpsional(f.ilustrasi, 500),
      warna: teksOpsional(f.warna, 50, 'sky'),
      ikon: teksOpsional(f.ikon, 50, '🌿'),
      arsip: !!f.arsip,
      lencana: {
        nama: teksOpsional(lencana.nama, 200),
        pesan: teksOpsional(lencana.pesan, 1000),
        gambar_url: teksOpsional(lencana.gambar_url, 500),
      },
      tahap,
    }
  })

  return {
    nama: teksWajib(body.nama, 'Nama judul'),
    deskripsi: teksOpsional(body.deskripsi, 2000),
    cover: teksOpsional(body.cover, 200, '📘'),
    mode: enumValid(body.mode, ['wajib', 'bebas'], 'wajib') as 'wajib' | 'bebas',
    status: enumValid(body.status, ['draf', 'terbit', 'arsip'], 'draf') as 'draf' | 'terbit' | 'arsip',
    kelas,
    suplemen: teksOpsional(body.suplemen, 100000),
    fenomena,
  }
}

/**
 * Gerbang Terbit di sisi server (backstop dari tombol Terbit di UI):
 * dokumen yang hendak berstatus 'terbit' HARUS lolos cek pra-terbit yang sama.
 * Draf/arsip boleh disimpan dalam keadaan belum lengkap.
 */
export function assertBisaTerbit(doc: DokumenJudul) {
  if (doc.status !== 'terbit') return
  const hasil = cekPraTerbit({ ...doc, id: '', pemilik: '', dibuat: 0, diubah: 0 } as unknown as JudulGuru)
  if (hasil.error.length) {
    const rincian = hasil.error.slice(0, 3).map(e => `${e.lokasi}: ${e.pesan}`).join(' | ')
    throw createError({ statusCode: 422, message: `Tidak bisa diterbitkan (${hasil.error.length} temuan): ${rincian}` })
  }
}

/* ---------------- Pemetaan DB -> JudulGuru ---------------- */

function rakitJudul(j: any, fenRows: any[], lencanaByFen: Map<string, any>, tahapByFen: Map<string, any[]>): JudulGuru {
  const fenomena: FenomenaGuru[] = fenRows.map(f => ({
    id: f.id,
    nama: f.nama,
    deskripsi: f.deskripsi || '',
    ilustrasi: f.ilustrasi || '',
    warna: f.warna || 'sky',
    ikon: f.ikon || '🌿',
    lencana: (() => {
      const l = lencanaByFen.get(f.id)
      return { nama: l?.nama || '', pesan: l?.pesan || '', gambar_url: l?.gambar_url || '' }
    })(),
    tahap: (tahapByFen.get(f.id) || []).map((t): TahapGuru => ({
      id: t.id,
      nama: t.nama,
      template: t.template,
      label5E: t.label_5e || '',
      syarat: t.syarat === 'baca' ? 'baca' : 'semua',
      umpan: t.umpan === 'tunda' ? 'tunda' : 'langsung',
      bolehUlang: t.boleh_ulang !== false,
      data: (t.data && typeof t.data === 'object' && !Array.isArray(t.data)) ? t.data : {},
    })),
    arsip: !!f.arsip,
  }))
  return {
    id: j.id,
    pemilik: j.guru_id,
    nama: j.nama,
    deskripsi: j.deskripsi || '',
    cover: j.cover || '📘',
    mode: j.mode === 'bebas' ? 'bebas' : 'wajib',
    status: (['draf', 'terbit', 'arsip'].includes(j.status) ? j.status : 'draf') as JudulGuru['status'],
    kelas: Array.isArray(j.kelas) ? j.kelas : [],
    suplemen: j.suplemen || '',
    fenomena,
    dibuat: Date.parse(j.dibuat) || 0,
    diubah: Date.parse(j.diubah) || 0,
  }
}

/** Baca banyak judul lengkap (3 query bulk, bukan N+1). */
export async function bacaJudulBanyak(db: any, judulRows: any[]): Promise<JudulGuru[]> {
  if (!judulRows.length) return []
  const ids = judulRows.map(j => j.id)
  const { data: fenRows } = await db.from('fenomena_guru').select('*').in('judul_id', ids).order('urutan')
  const fenIds = (fenRows || []).map((f: any) => f.id)
  const { data: lencanaRows } = fenIds.length
    ? await db.from('lencana_guru').select('*').in('fenomena_id', fenIds)
    : { data: [] }
  const { data: tahapRows } = fenIds.length
    ? await db.from('tahap_guru').select('*').in('fenomena_id', fenIds)
    : { data: [] }
  const lencanaByFen = new Map((lencanaRows || []).map((l: any) => [l.fenomena_id, l]))
  const tahapByFen = new Map<string, any[]>()
  for (const t of tahapRows || []) {
    if (!tahapByFen.has(t.fenomena_id)) tahapByFen.set(t.fenomena_id, [])
    tahapByFen.get(t.fenomena_id)!.push(t)
  }
  for (const arr of tahapByFen.values()) arr.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
  const fenByJudul = new Map<string, any[]>()
  for (const f of fenRows || []) {
    if (!fenByJudul.has(f.judul_id)) fenByJudul.set(f.judul_id, [])
    fenByJudul.get(f.judul_id)!.push(f)
  }
  for (const arr of fenByJudul.values()) arr.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
  return judulRows.map(j => rakitJudul(j, fenByJudul.get(j.id) || [], lencanaByFen, tahapByFen))
}

export async function bacaJudulLengkap(db: any, judulRow: any): Promise<JudulGuru> {
  return (await bacaJudulBanyak(db, [judulRow]))[0]
}

/**
 * Baris judul bila id ada DAN guru_id-nya sama dengan guru yang login.
 * Mengembalikan null untuk "tidak ada" maupun "bukan milik" (jawaban sama,
 * supaya id judul guru lain tidak bisa diintip keberadaannya).
 */
export async function ambilJudulMilik(db: any, id: string, guruId: string) {
  const { data } = await db.from('judul_pembelajaran').select('*').eq('id', id).maybeSingle()
  if (!data || data.guru_id !== guruId) return null
  return data
}

/* ---------------- Tulis anak (fenomena/lencana/tahap) ---------------- */

/** Tulis seluruh anak satu judul (urutan = urutan array). Id UUID yang valid dipakai ulang; sisanya dibangkitkan DB. */
export async function tulisAnak(db: any, judulId: string, fenomena: DokumenFenomena[]) {
  for (let fi = 0; fi < fenomena.length; fi++) {
    const f = fenomena[fi]
    const { data: fenRow, error: eFen } = await db.from('fenomena_guru').insert({
      ...(f.id ? { id: f.id } : {}),
      judul_id: judulId, urutan: fi, nama: f.nama, deskripsi: f.deskripsi,
      ilustrasi: f.ilustrasi, warna: f.warna, ikon: f.ikon, arsip: f.arsip,
    }).select('id').single()
    if (eFen || !fenRow) throw createError({ statusCode: 500, message: 'Gagal menyimpan fenomena.' })
    const { error: eL } = await db.from('lencana_guru').insert({
      fenomena_id: fenRow.id, nama: f.lencana.nama, pesan: f.lencana.pesan, gambar_url: f.lencana.gambar_url,
    })
    if (eL) throw createError({ statusCode: 500, message: 'Gagal menyimpan lencana.' })
    for (let ti = 0; ti < f.tahap.length; ti++) {
      const t = f.tahap[ti]
      const { error: eT } = await db.from('tahap_guru').insert({
        ...(t.id ? { id: t.id } : {}),
        fenomena_id: fenRow.id, urutan: ti, nama: t.nama, template: t.template,
        label_5e: t.label5E, syarat: t.syarat, umpan: t.umpan, boleh_ulang: t.bolehUlang, data: t.data,
      })
      if (eT) throw createError({ statusCode: 500, message: 'Gagal menyimpan tahap.' })
    }
  }
}

/** Hapus seluruh anak satu judul (cascade lencana+tahap ikut terhapus). */
export async function hapusAnak(db: any, judulId: string) {
  await db.from('fenomena_guru').delete().eq('judul_id', judulId)
}
