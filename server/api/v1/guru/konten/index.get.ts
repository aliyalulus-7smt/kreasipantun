import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'

/** GET /api/v1/guru/konten — daftar override konten milik guru yang login. */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const db = useServiceDb()
  const { data, error } = await db.from('konten_guru')
    .select('id, fenomena_id, tahap, konten, updated_at')
    .eq('guru_id', user.id)
    .order('fenomena_id')
    .order('tahap')
  if (error) throw createError({ statusCode: 500, message: 'Gagal memuat konten.' })
  return { data: { konten: data || [] } }
})
