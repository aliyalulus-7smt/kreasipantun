import { useServiceDb } from '../../../utils/db'
import { getSessionUser } from '../../../utils/session'
import { gabungKonten } from '../../../utils/konten-guru'
import { FENOMENA } from '../../../../data/fenomena'
import { REVISI } from '../../../../data/revisi'

/**
 * GET /api/v1/fenomena — konten fenomena untuk siswa yang login,
 * sudah digabung dengan override gurunya (bila ada).
 *
 * Resolusi: siswa -> class_members -> classes.guru_id -> konten_guru
 * milik guru itu. Tahap yang tidak di-override memakai konten bawaan.
 * Bentuk balikan SAMA PERSIS dengan data statis (fenomena + revisi),
 * supaya client bisa memakai/menyimpannya tanpa logika khusus.
 * Tidak pernah membocorkan guru_id atau konten guru lain; bila tidak
 * ada sesi / bukan siswa / siswa belum punya kelas -> data statis.
 */
export default defineEventHandler(async (event) => {
  const statis = () => ({ data: { fenomena: FENOMENA, revisi: REVISI } })
  const user = await getSessionUser(event)
  if (!user || user.role !== 'siswa') {
    return statis()
  }

  // Gagal apa pun di bawah (DB belum dikonfigurasi, Supabase down,
  // tabel belum dimigrasi): siswa tetap bisa belajar dengan konten bawaan.
  try {
    const db = useServiceDb()
    const { data: anggota } = await db.from('class_members')
      .select('class_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle()
    if (!anggota?.class_id) {
      return statis()
    }
    const { data: kelas } = await db.from('classes')
      .select('guru_id')
      .eq('id', anggota.class_id)
      .maybeSingle()
    if (!kelas?.guru_id) {
      return statis()
    }

    const { data: overrides, error } = await db.from('konten_guru')
      .select('fenomena_id, tahap, konten')
      .eq('guru_id', kelas.guru_id)
    if (error || !overrides?.length) {
      return statis()
    }
    const gabung = gabungKonten(FENOMENA, REVISI, overrides as never)
    return { data: { fenomena: gabung.fenomena, revisi: gabung.revisi } }
  } catch {
    return statis()
  }
})
