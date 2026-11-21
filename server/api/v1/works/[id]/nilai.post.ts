import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, isMissingColumn, PESAN_KOLOM_PENILAIAN_BELUM_ADA,
} from '../../../../utils/works-akses'

/**
 * POST /api/v1/works/[id]/nilai — guru menilai satu karya (tabel works).
 * Body: { nilai: 0-100, komentar?: string (maks 500 karakter) }.
 * Bila kolom penilaian belum ada di DB -> 503 dengan pesan yang sama
 * seperti peringatan di UI guru (bukan crash).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })

  const body = await readBody(event)
  const nilai = Number(body?.nilai)
  if (body?.nilai === undefined || body?.nilai === null || Number.isNaN(nilai)) {
    throw createError({ statusCode: 422, message: 'Isi nilai dulu ya (0–100).' })
  }
  if (!Number.isInteger(nilai) || nilai < 0 || nilai > 100) {
    throw createError({ statusCode: 422, message: 'Nilai harus bilangan bulat 0 sampai 100.' })
  }
  const komentar = String(body?.komentar ?? '').trim()
  if (komentar.length > 500) throw createError({ statusCode: 422, message: 'Komentar maksimal 500 karakter.' })

  const db = useServiceDb()
  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (peran !== 'guru') throw createError({ statusCode: 403, message: 'Bukan siswa kelasmu.' })

  const dinilaiAt = new Date().toISOString()
  const { data, error } = await db.from('works').update({
    nilai_guru: nilai,
    komentar_guru: komentar || null,
    dinilai_at: dinilaiAt,
  }).eq('id', id).select('id, nilai_guru, komentar_guru, dinilai_at').single()
  if (error) {
    if (isMissingColumn(error)) {
      throw createError({ statusCode: 503, message: PESAN_KOLOM_PENILAIAN_BELUM_ADA })
    }
    throw createError({ statusCode: 500, message: 'Gagal menyimpan penilaian.' })
  }
  return { data: { penilaian: data } }
})
