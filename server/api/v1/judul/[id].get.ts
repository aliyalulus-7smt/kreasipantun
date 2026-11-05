import { useServiceDb } from '../../../utils/db'
import { requireGuru, uuidValid, ambilJudulMilik, bacaJudulLengkap } from '../../../utils/judul'

/** GET /api/v1/judul/[id] — baca satu judul milik guru yang login (404 bila tidak ada / bukan milik). */
export default defineEventHandler(async (event) => {
  const user = await requireGuru(event)
  const id = getRouterParam(event, 'id') || ''
  if (!uuidValid(id)) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  const db = useServiceDb()
  const row = await ambilJudulMilik(db, id, user.id)
  if (!row) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  const judul = await bacaJudulLengkap(db, row)
  return { data: { judul } }
})
