import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'

/**
 * DELETE /api/v1/guru/konten/:id — hapus satu override milik guru
 * (konten tahap itu kembali ke bawaan). Hanya baris milik guru yang
 * login yang bisa dihapus (filter guru_id); id orang lain dijawab sama
 * (ok) supaya keberadaannya tidak bisa diintip.
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 422, message: 'Id tidak ada.' })

  const db = useServiceDb()
  const { error } = await db.from('konten_guru').delete().eq('id', id).eq('guru_id', user.id)
  if (error) throw createError({ statusCode: 500, message: 'Gagal menghapus konten.' })
  return { data: { ok: true } }
})
