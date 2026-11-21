import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable, PESAN_FITUR_BELUM_AKTIF,
} from '../../../../utils/works-akses'

/**
 * POST /api/v1/works/[id]/like — toggle like (sudah like -> unlike).
 * Kembalikan { disukai, jumlah_like } terbaru.
 * Bila tabel work_likes belum ada -> 503 (fitur belum aktif).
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

  const { data: sudah, error: errCek } = await db.from('work_likes')
    .select('id').eq('work_id', id).eq('user_id', user.id).maybeSingle()
  if (errCek) {
    if (isMissingTable(errCek)) throw createError({ statusCode: 503, message: PESAN_FITUR_BELUM_AKTIF })
    throw createError({ statusCode: 500, message: 'Gagal memproses like.' })
  }

  if (sudah) {
    const { error } = await db.from('work_likes').delete().eq('id', sudah.id)
    if (error) throw createError({ statusCode: 500, message: 'Gagal membatalkan like.' })
  } else {
    const { error } = await db.from('work_likes').insert({ work_id: id, user_id: user.id })
    if (error) {
      // Balapan dua klik bersamaan: unique(work_id, user_id) sudah
      // menang — anggap sudah like, jangan gagalkan.
      if (error.code !== '23505') throw createError({ statusCode: 500, message: 'Gagal memberi like.' })
    }
  }

  const { count, error: errHitung } = await db.from('work_likes')
    .select('id', { count: 'exact', head: true }).eq('work_id', id)
  if (errHitung) throw createError({ statusCode: 500, message: 'Gagal menghitung like.' })
  return { data: { disukai: !sudah, jumlah_like: count ?? 0 } }
})
