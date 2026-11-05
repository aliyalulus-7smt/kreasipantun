import { useServiceDb } from '../../../utils/db'
import { requireGuru, bacaJudulBanyak } from '../../../utils/judul'

/** GET /api/v1/judul — daftar judul milik guru yang login (dokumen lengkap, urutan diubah terbaru dulu). */
export default defineEventHandler(async (event) => {
  const user = await requireGuru(event)
  const db = useServiceDb()
  const { data: rows, error } = await db.from('judul_pembelajaran')
    .select('*').eq('guru_id', user.id).order('diubah', { ascending: false })
  if (error) throw createError({ statusCode: 500, message: 'Gagal memuat judul.' })
  const judul = await bacaJudulBanyak(db, rows || [])
  return { data: { judul } }
})
