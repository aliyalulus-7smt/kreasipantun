import { useServiceDb } from '../../../utils/db'
import { getSessionUser } from '../../../utils/session'

/**
 * GET /api/v1/progress/lencana — lencana dari server (fallback localStorage).
 *
 * Membaca stage_progress milik siswa yang login, stage_id 'ekspresikan',
 * dan mengembalikan fenomenaId yang payload-nya (response_payload, jsonb)
 * menyatakan ruang 'apresiasi' atau membawa lencana (tidak null).
 * Dipakai Rapor & Galeri Lencana bila localStorage perangkat kosong —
 * mis. lencana diraih sebelum tombol "Simpan Jawaban" ditekan, atau
 * siswa ganti perangkat. Gagal rapi: bila tabel/kolom belum ada di DB
 * live (atau query gagal apa pun), kembalikan daftar kosong, bukan 500.
 */
export function lencanaDariBaris(
  baris: Array<{ phenomenon_id: string; response_payload: any }>,
): string[] {
  const hasil: string[] = []
  for (const b of baris || []) {
    const p = (b && b.response_payload) || {}
    const dapatLencana = p.ruang === 'apresiasi' || (p.lencana !== null && p.lencana !== undefined)
    if (dapatLencana && b.phenomenon_id && !hasil.includes(b.phenomenon_id)) {
      hasil.push(b.phenomenon_id)
    }
  }
  return hasil
}

export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const db = useServiceDb()
  const { data, error } = await db.from('stage_progress')
    .select('phenomenon_id, response_payload')
    .eq('user_id', user.id)
    .eq('stage_id', 'ekspresikan')
  // Tabel/kolom belum ada di DB live → daftar kosong, bukan error.
  if (error) return { data: { fenomenaIds: [] } }
  return { data: { fenomenaIds: lencanaDariBaris(data || []) } }
})
