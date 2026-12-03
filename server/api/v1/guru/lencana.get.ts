import { useServiceDb } from '../../../utils/db'
import { getSessionUser } from '../../../utils/session'
import { lencanaDariBaris } from '../progress/lencana.get'

/**
 * GET /api/v1/guru/lencana — perolehan lencana tiap siswa di kelas guru
 * (untuk dasbor guru, 3 Des 2026).
 *
 * Sumber data: stage_progress tahap 'ekspresikan' milik siswa (aturan
 * yang sama dengan endpoint siswa /api/v1/progress/lencana: payload
 * membawa lencana atau ruang 'apresiasi'). Lencana yang hanya ada di
 * localStorage perangkat siswa TIDAK terlihat di sini — hanya yang
 * tercatat di server. Gagal rapi: kembalikan peta kosong, bukan 500.
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const db = useServiceDb()
  const perSiswa: Record<string, string[]> = {}

  const { data: kelasSaya } = await db.from('classes').select('id').eq('guru_id', user.id)
  const classIds = (kelasSaya || []).map((k: any) => k.id)
  if (!classIds.length) return { data: { per_siswa: perSiswa } }

  const { data: anggota, error: errAnggota } = await db.from('class_members')
    .select('user_id').in('class_id', classIds)
  if (errAnggota) return { data: { per_siswa: perSiswa } }
  const userIds = [...new Set((anggota || []).map((r: any) => r.user_id).filter(Boolean))]
  if (!userIds.length) return { data: { per_siswa: perSiswa } }

  const { data: baris, error } = await db.from('stage_progress')
    .select('user_id, phenomenon_id, response_payload')
    .in('user_id', userIds)
    .eq('stage_id', 'ekspresikan')
  if (error) return { data: { per_siswa: perSiswa } }

  const perUser = new Map<string, Array<{ phenomenon_id: string; response_payload: any }>>()
  for (const b of baris || []) {
    if (!perUser.has(b.user_id)) perUser.set(b.user_id, [])
    perUser.get(b.user_id)!.push({ phenomenon_id: b.phenomenon_id, response_payload: b.response_payload })
  }
  for (const [uid, rows] of perUser) {
    const ids = lencanaDariBaris(rows)
    if (ids.length) perSiswa[uid] = ids
  }
  return { data: { per_siswa: perSiswa } }
})
