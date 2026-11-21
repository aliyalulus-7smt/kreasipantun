import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable,
} from '../../../../utils/works-akses'

/**
 * GET /api/v1/works/[id]/interaksi — jumlah like, status like peminta,
 * dan daftar komentar (terbaru dulu, maks 50).
 * DEGRADASI: bila tabel work_likes/work_comments belum ada, kembalikan
 * { data: { tersedia: false, ... } } tanpa error (UI menyembunyikan
 * tombol like/komen).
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

  const kosong = { tersedia: false, jumlah_like: 0, disukai: false, komentar: [] }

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
  return { data: { tersedia: true, jumlah_like: jumlahLike, disukai: !!likeSaya, komentar, peran } }
})
