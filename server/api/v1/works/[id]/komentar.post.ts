import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable, validasiKomentar, PESAN_FITUR_BELUM_AKTIF,
} from '../../../../utils/works-akses'

/**
 * POST /api/v1/works/[id]/komentar — tambah komentar (maks 280 karakter).
 * Bila tabel work_comments belum ada -> 503 (fitur belum aktif).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })

  const body = await readBody(event)
  const cek = validasiKomentar(body?.isi)
  if (!cek.ok) throw createError({ statusCode: 422, message: cek.error })

  const db = useServiceDb()
  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  if (!karyaValid(work)) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (!peran) throw createError({ statusCode: 403, message: 'Karya ini bukan untukmu.' })

  const { data, error } = await db.from('work_comments').insert({
    work_id: id, user_id: user.id, isi: cek.isi,
  }).select('id, user_id, isi, created_at').single()
  if (error) {
    if (isMissingTable(error)) throw createError({ statusCode: 503, message: PESAN_FITUR_BELUM_AKTIF })
    throw createError({ statusCode: 500, message: 'Gagal menyimpan komentar.' })
  }
  return { data: { komentar: { ...data, nama: user.nama_lengkap ?? '—', milik_saya: true, boleh_hapus: true } } }
})
