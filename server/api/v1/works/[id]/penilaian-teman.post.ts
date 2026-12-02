import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, karyaValid, isMissingTable, PESAN_FITUR_BELUM_AKTIF,
  ringkasanPenilaianTeman, ringkasanPenilaianKosong,
} from '../../../../utils/works-akses'
import { normalisasiCentang } from '../../../../../data/penilaian'

/**
 * POST /api/v1/works/[id]/penilaian-teman — siswa menilai karya teman
 * sekelas dengan 5 aspek rubrik (centang per aspek).
 * Body: { centang: string[] } — kosong [] = hapus penilaian saya.
 * Hanya peran 'teman' (bukan pemilik karya, bukan guru). Satu penilaian
 * per pasangan (karya, penilai) — kirim ulang = perbarui.
 * Kembalikan { data: { centang, ringkasan } } terbaru (ringkasan anonim).
 * Bila tabel belum ada -> 503 (fitur belum aktif).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })
  const db = useServiceDb()

  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  if (!karyaValid(work)) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (peran !== 'teman') {
    throw createError({ statusCode: 403, message: 'Hanya teman sekelas yang bisa menilai karya ini.' })
  }

  const body = await readBody(event)
  const centang = normalisasiCentang(body?.centang)

  // Probe tabel dulu (degradasi rapi bila migrasi 004 belum diterapkan).
  const probe = await db.from('work_penilaian_teman')
    .select('id', { count: 'exact', head: true }).eq('work_id', id)
  if (probe.error) {
    if (isMissingTable(probe.error)) throw createError({ statusCode: 503, message: PESAN_FITUR_BELUM_AKTIF })
    throw createError({ statusCode: 500, message: 'Gagal menyimpan penilaian.' })
  }

  if (!centang.length) {
    const { error } = await db.from('work_penilaian_teman')
      .delete().eq('work_id', id).eq('user_id', user.id)
    if (error) throw createError({ statusCode: 500, message: 'Gagal menghapus penilaian.' })
  } else {
    const { error } = await db.from('work_penilaian_teman').upsert(
      { work_id: id, user_id: user.id, centang, updated_at: new Date().toISOString() },
      { onConflict: 'work_id,user_id' },
    )
    if (error) throw createError({ statusCode: 500, message: 'Gagal menyimpan penilaian.' })
  }

  const ringkasan = await ringkasanPenilaianTeman(db, id) ?? ringkasanPenilaianKosong()
  return { data: { centang, ringkasan } }
})
