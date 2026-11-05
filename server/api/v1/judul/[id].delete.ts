import { useServiceDb } from '../../../utils/db'
import { requireGuru, uuidValid, ambilJudulMilik } from '../../../utils/judul'

/** DELETE /api/v1/judul/[id] — hapus judul milik guru yang login (anak ikut cascade). */
export default defineEventHandler(async (event) => {
  const user = await requireGuru(event)
  const id = getRouterParam(event, 'id') || ''
  if (!uuidValid(id)) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  const db = useServiceDb()
  const row = await ambilJudulMilik(db, id, user.id)
  if (!row) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  const { error } = await db.from('judul_pembelajaran').delete().eq('id', id)
  if (error) throw createError({ statusCode: 500, message: 'Gagal menghapus judul.' })
  return { data: { ok: true } }
})
