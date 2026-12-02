import { cekPantunBenar } from '../../utils/validatePantun'
import { ID_ASPEK_PENILAIAN, normalisasiCentang } from '../../data/penilaian'

/**
 * Helper bersama endpoint karya (galeri teman, like/komentar, penilaian
 * guru). Murni fungsi atas client Supabase service_role — tidak ada
 * auto-import Nuxt di sini supaya bisa diuji langsung dengan node.
 */

export type PeranAkses = 'pemilik' | 'teman' | 'guru'

/** Error PostgREST "relation does not exist" (tabel belum dimigrasi). */
export function isMissingTable(err: any): boolean {
  if (!err) return false
  if (err.code === '42P01') return true
  return /relation .* does not exist/i.test(String(err.message ?? ''))
}

/** Error PostgREST "column does not exist" (kolom belum dimigrasi). */
export function isMissingColumn(err: any): boolean {
  if (!err) return false
  if (err.code === '42703') return true
  return /column .* does not exist/i.test(String(err.message ?? ''))
}

/** Pesan degradasi like/komentar bila migrasi 003 belum diterapkan. */
export const PESAN_FITUR_BELUM_AKTIF = 'Fitur like/komentar belum aktif — migrasi belum diterapkan.'

/** Pesan degradasi penilaian bila kolom nilai_guru belum ada. */
export const PESAN_KOLOM_PENILAIAN_BELUM_ADA =
  'Kolom penilaian belum tersedia di database. Minta admin menjalankan migrasi terbaru dulu ya.'

/** Batas isi komentar (karakter, setelah trim). */
export const MAKS_KOMENTAR = 280

/** Validasi isi komentar. Kembalikan { ok, isi } atau { ok:false, error }. */
export function validasiKomentar(isiMentah: unknown): { ok: true; isi: string } | { ok: false; error: string } {
  const isi = String(isiMentah ?? '').trim()
  if (!isi) return { ok: false, error: 'Tulis komentar dulu ya.' }
  if (isi.length > MAKS_KOMENTAR) return { ok: false, error: `Komentar maksimal ${MAKS_KOMENTAR} karakter.` }
  return { ok: true, isi }
}

/** Id kelas tempat pengguna terdaftar (siswa: satu kelas aktif). */
export async function kelasPengguna(db: any, userId: string): Promise<string[]> {
  const { data, error } = await db.from('class_members').select('class_id').eq('user_id', userId)
  if (error) return []
  return (data || []).map((r: any) => r.class_id)
}

/** Id pengguna anggota kelas-kelas tersebut. */
export async function anggotaKelas(db: any, classIds: string[]): Promise<string[]> {
  if (!classIds.length) return []
  const { data, error } = await db.from('class_members').select('user_id').in('class_id', classIds)
  if (error) return []
  return (data || []).map((r: any) => r.user_id)
}

/**
 * Peta user_id -> nama kelas (kelas pertama bila pengguna di >1 kelas).
 * Dipakai untuk menampilkan "Kelas VII-A" di galeri & dashboard guru.
 */
export async function kelasUntukPengguna(db: any, userIds: string[]): Promise<Map<string, string>> {
  const peta = new Map<string, string>()
  const unik = [...new Set(userIds.filter(Boolean))]
  if (!unik.length) return peta
  const { data: rel, error } = await db.from('class_members').select('user_id, class_id').in('user_id', unik)
  if (error || !rel?.length) return peta
  const classIds = [...new Set(rel.map((r: any) => r.class_id))]
  const { data: kelas, error: errKelas } = await db.from('classes').select('id, nama').in('id', classIds)
  if (errKelas) return peta
  const namaKelas = new Map((kelas || []).map((k: any) => [k.id, k.nama]))
  for (const r of rel) {
    if (!peta.has(r.user_id) && namaKelas.has(r.class_id)) peta.set(r.user_id, namaKelas.get(r.class_id))
  }
  return peta
}

/**
 * Peran peminta terhadap sebuah karya:
 * - 'pemilik': karya milik sendiri
 * - 'guru': guru di kelas pemilik karya
 * - 'teman': siswa satu kelas dengan pemilik karya
 * - null: bukan siapa-siapa -> 403
 */
export async function aksesKarya(db: any, peminta: { id: string; role: string }, work: { user_id: string }): Promise<PeranAkses | null> {
  if (peminta.id === work.user_id) return 'pemilik'
  if (peminta.role === 'guru') {
    const { data: kelasSaya } = await db.from('classes').select('id').eq('guru_id', peminta.id)
    const ids = (kelasSaya || []).map((k: any) => k.id)
    if (!ids.length) return null
    const { data: rel } = await db.from('class_members').select('id')
      .eq('user_id', work.user_id).in('class_id', ids).maybeSingle()
    return rel ? 'guru' : null
  }
  if (peminta.role === 'siswa') {
    const ids = await kelasPengguna(db, peminta.id)
    if (!ids.length) return null
    const { data: rel } = await db.from('class_members').select('id')
      .eq('user_id', work.user_id).in('class_id', ids).maybeSingle()
    return rel ? 'teman' : null
  }
  return null
}

/** Ambil satu karya by id (null bila tidak ada). */
export async function ambilKarya(db: any, id: string): Promise<any | null> {
  const { data, error } = await db.from('works')
    .select('id, user_id, phenomenon_id, judul, larik1, larik2, larik3, larik4, is_final, created_at, updated_at, users!inner(nama_lengkap)')
    .eq('id', id)
    .maybeSingle()
  if (error || !data) return null
  return data
}

/** Benar menurut satu-satunya sumber aturan pantun (utils/validatePantun). */
export function karyaValid(work: { larik1: string; larik2: string; larik3: string; larik4: string }): boolean {
  return cekPantunBenar([work.larik1, work.larik2, work.larik3, work.larik4]).valid
}

/**
 * Gerbang galeri teman sekelas: tab per fenomena terbuka bila tahap
 * Kenali fenomena itu sudah selesai. Memakai peta selesai yang sama
 * dengan useProgresSiswa ('kp-tahap-selesai', kunci `${fid}:kenali`).
 */
export function kenaliSelesai(selesai: Record<string, boolean>, fenomenaId: string): boolean {
  return !!selesai[`${fenomenaId}:kenali`]
}

/** Bentuk ringkasan penilaian teman: jumlah penilai + centang per aspek. */
export type RingkasanPenilaian = {
  total_penilai: number
  per_aspek: Record<string, number>
}

/** Ringkasan kosong (semua aspek 0) — dipakai saat tabel belum ada. */
export function ringkasanPenilaianKosong(): RingkasanPenilaian {
  return {
    total_penilai: 0,
    per_aspek: Object.fromEntries(ID_ASPEK_PENILAIAN.map(id => [id, 0])),
  }
}

/**
 * Ringkasan penilaian teman satu karya dari tabel work_penilaian_teman.
 * Anonim: hanya jumlah (tanpa nama penilai). Kembalikan null bila tabel
 * belum ada (migrasi 004 belum diterapkan) — pemanggil yang memutuskan
 * degradasinya.
 */
export async function ringkasanPenilaianTeman(db: any, workId: string): Promise<RingkasanPenilaian | null> {
  const { data, error } = await db.from('work_penilaian_teman')
    .select('centang').eq('work_id', workId)
  if (error) {
    if (isMissingTable(error)) return null
    throw error
  }
  const ringkasan = ringkasanPenilaianKosong()
  ringkasan.total_penilai = (data || []).length
  for (const row of data || []) {
    for (const id of normalisasiCentang(row?.centang)) {
      ringkasan.per_aspek[id] = (ringkasan.per_aspek[id] ?? 0) + 1
    }
  }
  return ringkasan
}
