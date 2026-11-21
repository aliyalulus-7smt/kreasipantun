import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable, PESAN_FITUR_BELUM_AKTIF,
} from '../../../../utils/works-akses'

/**
 * DELETE /api/v1/works/[id]/komentar?komentar_id=...
 * Hapus komentar: siswa hanya komentarnya sendiri; guru boleh menghapus
 * komentar apa pun di karya siswa kelasnya.
 * Bila tabel work_comments belum ada -> 503 (fitur belum aktif).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const id = String(getRouterParam(event, 'id') || '')
  const komentarId = String(getQuery(event).komentar_id || '')
  if (!id || !komentarId) throw createError({ statusCode: 400, message: 'ID karya dan ID komentar wajib diisi.' })
  const db = useServiceDb()

  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  if (!karyaValid(work)) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (!peran) throw createError({ statusCode: 403, message: 'Karya ini bukan untukmu.' })

  const { data: komen, error: errCari } = await db.from('work_comments')
    .select('id, user_id').eq('id', komentarId).eq('work_id', id).maybeSingle()
  if (errCari) {
    if (isMissingTable(errCari)) throw createError({ statusCode: 503, message: PESAN_FITUR_BELUM_AKTIF })
    throw createError({ statusCode: 500, message: 'Gagal memuat komentar.' })
  }
  if (!komen) throw createError({ statusCode: 404, message: 'Komentar tidak ditemukan.' })
  if (komen.user_id !== user.id && peran !== 'guru') {
    throw createError({ statusCode: 403, message: 'Kamu hanya boleh menghapus komentarmu sendiri.' })
  }

  const { error } = await db.from('work_comments').delete().eq('id', komentarId)
  if (error) throw createError({ statusCode: 500, message: 'Gagal menghapus komentar.' })
  return { data: { terhapus: true } }
})
