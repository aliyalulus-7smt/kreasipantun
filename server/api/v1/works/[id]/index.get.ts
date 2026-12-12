import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import { ambilKarya, aksesKarya, isMissingColumn, kelasUntukPengguna } from '../../../../utils/works-akses'
import { FENOMENA } from '../../../../../data/fenomena'

/**
 * GET /api/v1/works/[id] — detail satu karya untuk guru.
 * Toleran kolom: bila kolom penilaian (nilai_guru/komentar_guru/
 * dinilai_at) belum ada di DB, karya dikembalikan TANPA field penilaian
 * + flag fiturPenilaian:false (bukan crash).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })
  const db = useServiceDb()

  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (peran !== 'guru') throw createError({ statusCode: 403, message: 'Bukan peserta didik kelasmu.' })

  // Coba varian lengkap dulu; bila kolom penilaian belum ada, mundur
  // ke varian tanpa kolom itu.
  let fiturPenilaian = true
  let row: any = null
  const lengkap = await db.from('works')
    .select('id, user_id, phenomenon_id, judul, larik1, larik2, larik3, larik4, is_final, nilai_guru, komentar_guru, dinilai_at, created_at, updated_at, users!inner(nama_lengkap, no_absen)')
    .eq('id', id).maybeSingle()
  if (lengkap.error) {
    if (!isMissingColumn(lengkap.error)) throw createError({ statusCode: 500, message: 'Gagal memuat karya.' })
    fiturPenilaian = false
    const minimal = await db.from('works')
      .select('id, user_id, phenomenon_id, judul, larik1, larik2, larik3, larik4, is_final, created_at, updated_at, users!inner(nama_lengkap, no_absen)')
      .eq('id', id).maybeSingle()
    if (minimal.error || !minimal.data) throw createError({ statusCode: 500, message: 'Gagal memuat karya.' })
    row = minimal.data
  } else {
    row = lengkap.data
  }
  if (!row) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })

  const petaKelas = await kelasUntukPengguna(db, [row.user_id])
  const karya = {
    ...row,
    // Bentuk yang dipakai halaman guru (kompatibel dengan tampilan lama):
    siswa: {
      nama_lengkap: row.users?.nama_lengkap ?? '—',
      no_absen: row.users?.no_absen ?? null,
      kelas: petaKelas.get(row.user_id) || null,
    },
    fenomena: { nama: FENOMENA.find(f => f.id === row.phenomenon_id)?.nama || row.phenomenon_id },
    baris1: row.larik1, baris2: row.larik2, baris3: row.larik3, baris4: row.larik4,
    skor: null,
  }

  // Centang guru (migrasi 004): bila kolom belum ada, form penilaian
  // rubrik dianggap belum tersedia (halaman menampilkan peringatan).
  let centangGuru: string[] | null = null
  const probeCentang = await db.from('works').select('centang_guru').eq('id', id).maybeSingle()
  if (probeCentang.error) {
    if (isMissingColumn(probeCentang.error)) fiturPenilaian = false
  } else if (Array.isArray(probeCentang.data?.centang_guru)) {
    centangGuru = probeCentang.data.centang_guru
  }
  karya.centang_guru = centangGuru
  // Skor guru skala 1-4 (migrasi 006): bila kolom belum ada, abaikan
  // (penilaian lama tetap tampil lewat centang_guru di atas).
  let skorGuru: Record<string, number> | null = null
  const probeSkor = await db.from('works').select('skor_guru').eq('id', id).maybeSingle()
  if (!probeSkor.error && probeSkor.data?.skor_guru && typeof probeSkor.data.skor_guru === 'object') {
    skorGuru = probeSkor.data.skor_guru as Record<string, number>
  }
  karya.skor_guru = skorGuru
  // Anotasi guru per kata (migrasi 007): bila kolom belum ada, abaikan
  // (halaman nilai menampilkan editor kosong; simpan akan gagal dengan
  // pesan migrasi bila guru mencoba memakai koreksi).
  let anotasiGuru: any[] | null = null
  const probeAnotasi = await db.from('works').select('anotasi_guru').eq('id', id).maybeSingle()
  if (!probeAnotasi.error && Array.isArray(probeAnotasi.data?.anotasi_guru)) {
    anotasiGuru = probeAnotasi.data.anotasi_guru
  }
  karya.anotasi_guru = anotasiGuru
  // Skor otomatis validator (ditulis siswa saat mengumpulkan karya):
  // bila kolom belum ada, kartu Skor Otomatis tampil "—".
  const probeSkorOtomatis = await db.from('works').select('skor').eq('id', id).maybeSingle()
  if (!probeSkorOtomatis.error && typeof probeSkorOtomatis.data?.skor === 'number') {
    karya.skor = probeSkorOtomatis.data.skor
  }
  return { data: { karya, fiturPenilaian } }
})
