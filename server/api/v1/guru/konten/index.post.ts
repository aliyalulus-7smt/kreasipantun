import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import { validasiKonten, FENOMENA_IDS, type TahapOverride } from '../../../../utils/konten-guru'

/**
 * POST /api/v1/guru/konten — simpan (upsert) satu override tahap.
 * Body: { fenomena_id, tahap: 'kenali'|'eksplorasi'|'asah', konten }.
 * Kepemilikan diambil dari sesi (guru_id = user.id), BUKAN dari body.
 * Isi selalu divalidasi dulu; gagal validasi -> 422 dengan rincian.
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const body = await readBody(event)
  const fenomenaId = String(body?.fenomena_id || '')
  const tahap = String(body?.tahap || '') as TahapOverride
  const konten = body?.konten
  if (!FENOMENA_IDS.includes(fenomenaId as never)) {
    throw createError({ statusCode: 422, message: 'Fenomena tidak dikenal.' })
  }
  const hasil = validasiKonten(tahap, konten)
  if (!hasil.ok) {
    throw createError({ statusCode: 422, message: `Konten tidak valid: ${hasil.errors.slice(0, 3).join(' ')}` })
  }

  const db = useServiceDb()
  const { data, error } = await db.from('konten_guru')
    .upsert(
      { guru_id: user.id, fenomena_id: fenomenaId, tahap, konten, updated_at: new Date().toISOString() },
      { onConflict: 'guru_id,fenomena_id,tahap' },
    )
    .select('id, fenomena_id, tahap, konten, updated_at')
    .single()
  if (error || !data) throw createError({ statusCode: 500, message: 'Gagal menyimpan konten.' })
  return { data: { konten: data } }
})
