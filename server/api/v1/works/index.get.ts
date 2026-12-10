import { useServiceDb } from '../../../utils/db'
import { getSessionUser } from '../../../utils/session'
import { cekPantunBenar } from '../../../../utils/validatePantun'
import { kelasPengguna, anggotaKelas, kelasUntukPengguna, isMissingColumn } from '../../../utils/works-akses'

/**
 * GET /api/v1/works — daftar karya privat (pemilik / guru kelasnya).
 * scope=kelas (siswa): karya valid teman SATU KELAS + karya sendiri
 * (ditandai milik_saya) — untuk tab "Karya Teman Sekelas" di /karya.
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Belum login.' })

  const q = getQuery(event)
  const limit = Math.min(Math.max(Number(q.limit) || 20, 1), 100)
  const phenomenon = String(q.phenomenon_id || '')
  const scopeKelas = String(q.scope || '') === 'kelas'
  const db = useServiceDb()

  // Anotasi guru per kata (migrasi 007): probe dulu supaya galeri tetap
  // menampilkan nilai_guru di DB lama yang belum menjalankan migrasi 007
  // (tanpa probe, select kolom yang belum ada akan menjatuhkan seluruh
  // daftar ke jalur fallback tanpa kolom penilaian).
  let adaAnotasi = false
  {
    const probe = await db.from('works').select('anotasi_guru').limit(1)
    adaAnotasi = !probe.error
  }

  let query = db.from('works')
    .select('id, user_id, phenomenon_id, judul, larik1, larik2, larik3, larik4, is_final, nilai_guru, komentar_guru, dinilai_at' + (adaAnotasi ? ', anotasi_guru' : '') + ', created_at, updated_at, users!inner(nama_lengkap)')
    .order('updated_at', { ascending: false })
    .limit(limit)
  if (phenomenon) query = query.eq('phenomenon_id', phenomenon)

  if (user.role === 'siswa') {
    if (scopeKelas) {
      // Teman sekelas: semua anggota kelas peminta (termasuk dirinya
      // sendiri — karya sendiri tetap tampil, ditandai milik_saya).
      const idsKelas = await kelasPengguna(db, user.id)
      if (!idsKelas.length) return { data: { items: [], next_cursor: null, has_more: false } }
      const uids = await anggotaKelas(db, idsKelas)
      if (!uids.length) return { data: { items: [], next_cursor: null, has_more: false } }
      query = query.in('user_id', uids)
    } else {
      query = query.eq('user_id', user.id)
    }
  } else if (user.role === 'guru') {
    // Hanya siswa di kelas guru ini
    const { data: kelasSaya } = await db.from('classes').select('id').eq('guru_id', user.id)
    const ids = (kelasSaya || []).map(k => k.id)
    if (!ids.length) return { data: { items: [], next_cursor: null, has_more: false } }
    const { data: anggota } = await db.from('class_members').select('user_id').in('class_id', ids)
    const uids = (anggota || []).map(a => a.user_id)
    if (!uids.length) return { data: { items: [], next_cursor: null, has_more: false } }
    query = query.in('user_id', uids)
  } else {
    throw createError({ statusCode: 403, message: 'Super admin tidak membaca isi karya.' })
  }

  // Toleran kolom penilaian: bila kolom nilai_guru dkk. belum ada di DB
  // (migrasi 003 belum diterapkan), ulangi tanpa kolom itu.
  let { data, error } = await query
  if (error && isMissingColumn(error)) {
    const ulang = db.from('works')
      .select('id, user_id, phenomenon_id, judul, larik1, larik2, larik3, larik4, is_final, created_at, updated_at, users!inner(nama_lengkap)')
      .order('updated_at', { ascending: false })
      .limit(limit)
    if (phenomenon) ulang.eq('phenomenon_id', phenomenon)
    if (user.role === 'siswa') {
      if (scopeKelas) ulang.in('user_id', await anggotaKelas(db, await kelasPengguna(db, user.id)))
      else ulang.eq('user_id', user.id)
    } else if (user.role === 'guru') {
      const { data: kelasSaya } = await db.from('classes').select('id').eq('guru_id', user.id)
      const ids = (kelasSaya || []).map(k => k.id)
      const { data: anggota } = await db.from('class_members').select('user_id').in('class_id', ids)
      ulang.in('user_id', (anggota || []).map(a => a.user_id))
    }
    const r2 = await ulang
    data = r2.data
    error = r2.error
  }
  if (error) throw createError({ statusCode: 500, message: 'Gagal memuat karya.' })
  // Hanya karya yang benar yang ditampilkan — di /karya maupun panel
  // guru (keduanya memakai endpoint ini). Karya lama yang tidak valid
  // disembunyikan, bukan dihapus.
  const items = (data || []).filter(w => cekPantunBenar([w.larik1, w.larik2, w.larik3, w.larik4]).valid)
  // Nama kelas penulis (untuk galeri teman & filter kelas dashboard guru).
  const petaKelas = await kelasUntukPengguna(db, items.map(w => w.user_id))
  for (const w of items) {
    w.kelas = petaKelas.get(w.user_id) || null
    if (scopeKelas && user.role === 'siswa') w.milik_saya = w.user_id === user.id
  }
  return { data: { items, next_cursor: null, has_more: false } }
})
