import { useServiceDb } from '../../../utils/db'
import { requireGuru, validasiDokumen, assertBisaTerbit, tulisAnak, bacaJudulLengkap } from '../../../utils/judul'

/** POST /api/v1/judul — buat judul baru milik guru yang login. guru_id SELALU dari sesi, bukan body. */
export default defineEventHandler(async (event) => {
  const user = await requireGuru(event)
  const body = await readBody(event)
  const doc = validasiDokumen(body, false)
  assertBisaTerbit(doc)
  const db = useServiceDb()
  const { data: row, error } = await db.from('judul_pembelajaran').insert({
    guru_id: user.id, nama: doc.nama, deskripsi: doc.deskripsi, cover: doc.cover,
    mode: doc.mode, status: doc.status, kelas: doc.kelas, suplemen: doc.suplemen,
  }).select('*').single()
  if (error || !row) throw createError({ statusCode: 500, message: 'Gagal membuat judul.' })
  try {
    await tulisAnak(db, row.id, doc.fenomena)
  } catch (e) {
    // Jangan sisakan judul tanpa anak bila penulisan anak gagal.
    await db.from('judul_pembelajaran').delete().eq('id', row.id)
    throw e
  }
  const judul = await bacaJudulLengkap(db, row)
  return { data: { judul } }
})
