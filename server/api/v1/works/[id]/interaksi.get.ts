import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable,
  ringkasanPenilaianTeman, ringkasanPenilaianKosong,
} from '../../../../utils/works-akses'
import { normalisasiCentang, normalisasiSkor } from '../../../../../data/penilaian'

/**
 * GET /api/v1/works/[id]/interaksi — jumlah like, status like peminta,
 * daftar komentar (terbaru dulu, maks 50), ringkasan penilaian teman
 * (5 aspek, anonim) + penilaian guru karya ini.
 * DEGRADASI: bila tabel work_likes/work_comments belum ada, kembalikan
 * { data: { tersedia: false, ... } } tanpa error (UI menyembunyikan
 * tombol like/komen). Penilaian teman/guru punya degradasi sendiri
 * (penilaian.tersedia:false) bila migrasi 004 belum diterapkan.
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })
  const db = useServiceDb()

  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  if (!karyaValid(work)) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (!peran) throw createError({ statusCode: 403, message: 'Karya ini bukan untukmu.' })

  const kosong = {
    tersedia: false, jumlah_like: 0, disukai: false, komentar: [],
    penilaian: {
      tersedia: false, ringkasan: ringkasanPenilaianKosong(), centang_saya: [] as string[], guru: null as any,
    },
  }

  // Probe tabel like: bila belum ada -> fitur belum aktif (degradasi rapi).
  const probe = await db.from('work_likes')
    .select('id', { count: 'exact', head: true }).eq('work_id', id)
  if (probe.error) {
    if (isMissingTable(probe.error)) return { data: { ...kosong, peran } }
    throw createError({ statusCode: 500, message: 'Gagal memuat interaksi.' })
  }
  const jumlahLike = probe.count ?? 0
  const { data: likeSaya } = await db.from('work_likes')
    .select('id').eq('work_id', id).eq('user_id', user.id).maybeSingle()

  const { data: rows, error: errKomen } = await db.from('work_comments')
    .select('id, user_id, isi, created_at, users!inner(nama_lengkap)')
    .eq('work_id', id).order('created_at', { ascending: false }).limit(50)
  if (errKomen) {
    if (isMissingTable(errKomen)) return { data: { ...kosong, peran } }
    throw createError({ statusCode: 500, message: 'Gagal memuat komentar.' })
  }
  const komentar = (rows || []).map((k: any) => ({
    id: k.id,
    user_id: k.user_id,
    nama: k.users?.nama_lengkap ?? '—',
    isi: k.isi,
    created_at: k.created_at,
    milik_saya: k.user_id === user.id,
    // Hapus: pemilik komentar, atau guru kelas pemilik karya.
    boleh_hapus: k.user_id === user.id || peran === 'guru',
  }))

  // ---- Penilaian teman (5 aspek) + penilaian guru karya ini ----
  const penilaian = await muatPenilaian(db, id, user.id)
  return { data: { tersedia: true, jumlah_like: jumlahLike, disukai: !!likeSaya, komentar, peran, penilaian } }
})

/**
 * Blok penilaian untuk satu karya. Ringkasan teman anonim (hanya jumlah
 * per aspek + jumlah penilai); centang_saya = centang peminta sendiri
 * (bila ada); guru = nilai + centang + komentar guru (bila sudah dinilai).
 * Bila tabel/kolom 004 belum ada -> tersedia:false (UI menyembunyikan
 * blok penilaian saja, like/komen tetap jalan).
 */
async function muatPenilaian(db: any, workId: string, userId: string) {
  const kosong = {
    tersedia: false,
    ringkasan: ringkasanPenilaianKosong(),
    centang_saya: [] as string[],
    guru: null as any,
  }
  let ringkasan
  try {
    ringkasan = await ringkasanPenilaianTeman(db, workId)
  } catch {
    return kosong
  }
  if (!ringkasan) return kosong
  const { data: saya } = await db.from('work_penilaian_teman')
    .select('centang').eq('work_id', workId).eq('user_id', userId).maybeSingle()
  // Penilaian guru dari kolom works (nilai_guru dkk. ada sejak 003;
  // centang_guru ditanyakan terpisah supaya tetap jalan bila 004 belum
  // diterapkan penuh).
  let guru = null as any
  const { data: w } = await db.from('works')
    .select('nilai_guru, komentar_guru, dinilai_at').eq('id', workId).maybeSingle()
  if (w && w.nilai_guru !== null && w.nilai_guru !== undefined) {
    let centangGuru: string[] = []
    const { data: w2, error: errC } = await db.from('works')
      .select('centang_guru').eq('id', workId).maybeSingle()
    if (!errC && Array.isArray(w2?.centang_guru)) centangGuru = normalisasiCentang(w2.centang_guru)
    // Skor skala 1-4 (migrasi 006): bila ada, itu yang ditampilkan.
    let skorGuru: Record<string, number> | null = null
    const { data: w3, error: errS } = await db.from('works')
      .select('skor_guru').eq('id', workId).maybeSingle()
    if (!errS && w3?.skor_guru && typeof w3.skor_guru === 'object') {
      const s = normalisasiSkor(w3.skor_guru)
      if (Object.keys(s).length) skorGuru = s as Record<string, number>
    }
    guru = {
      nilai: w.nilai_guru,
      komentar: w.komentar_guru ?? '',
      centang: centangGuru,
      skor: skorGuru,
      dinilai_at: w.dinilai_at,
    }
  }
  return {
    tersedia: true,
    ringkasan,
    centang_saya: Array.isArray(saya?.centang) ? normalisasiCentang(saya.centang) : [],
    guru,
  }
}
