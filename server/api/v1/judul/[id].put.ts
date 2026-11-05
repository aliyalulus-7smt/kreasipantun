import { useServiceDb } from '../../../utils/db'
import {
  requireGuru, uuidValid, ambilJudulMilik, validasiDokumen, assertBisaTerbit,
  tulisAnak, hapusAnak, bacaJudulLengkap,
} from '../../../utils/judul'

/** PUT /api/v1/judul/[id] — ganti penuh satu judul milik guru yang login. */
export default defineEventHandler(async (event) => {
  const user = await requireGuru(event)
  const id = getRouterParam(event, 'id') || ''
  if (!uuidValid(id)) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  const body = await readBody(event)
  const doc = validasiDokumen(body, true)
  assertBisaTerbit(doc)
  const db = useServiceDb()
  const row = await ambilJudulMilik(db, id, user.id)
  if (!row) throw createError({ statusCode: 404, message: 'Judul tidak ditemukan.' })
  // Cadangan untuk pemulihan bila penulisan gagal di tengah jalan.
  const cadangan = await bacaJudulLengkap(db, row)
  try {
    await hapusAnak(db, id)
    const { error: eJudul } = await db.from('judul_pembelajaran').update({
      nama: doc.nama, deskripsi: doc.deskripsi, cover: doc.cover, mode: doc.mode,
      status: doc.status, kelas: doc.kelas, suplemen: doc.suplemen, diubah: new Date().toISOString(),
    }).eq('id', id)
    if (eJudul) throw createError({ statusCode: 500, message: 'Gagal menyimpan judul.' })
    await tulisAnak(db, id, doc.fenomena)
  } catch (e) {
    // Pulihkan sebaik mungkin dari cadangan (id anak baru, isi sama).
    try {
      await hapusAnak(db, id)
      await db.from('judul_pembelajaran').update({
        nama: cadangan.nama, deskripsi: cadangan.deskripsi, cover: cadangan.cover,
        mode: cadangan.mode, status: cadangan.status, kelas: cadangan.kelas,
        suplemen: cadangan.suplemen || '',
      }).eq('id', id)
      const { id: _i, pemilik: _p, bawaan: _b, ...cadDoc } = cadangan as any
      await tulisAnak(db, id, validasiDokumen(cadDoc, false).fenomena)
    } catch { /* pemulihan best-effort; kesalahan asli tetap dilaporkan */ }
    throw e
  }
  const { data: baru } = await db.from('judul_pembelajaran').select('*').eq('id', id).single()
  const judul = await bacaJudulLengkap(db, baru)
  return { data: { judul } }
})
