import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'
import {
  ambilKarya, aksesKarya, isMissingColumn, PESAN_KOLOM_PENILAIAN_BELUM_ADA,
} from '../../../../utils/works-akses'
import { normalisasiCentang, hitungNilai, normalisasiSkor, skorLengkap, hitungNilaiSkala } from '../../../../../data/penilaian'
import { normalisasiAnotasi } from '../../../../../utils/anotasi'

/**
 * POST /api/v1/works/[id]/nilai — guru menilai satu karya (tabel works).
 * Body (diutamakan, user 3 Des 2026): { skor?: {tema, amanat, diksi,
 *   kepaduan, kreativitas} (skala 1-4 per aspek), komentar?: string (maks 500) }
 *   Nilai dihitung otomatis = jumlah skor × 5 (5 aspek × skor 4 = 20 → 100)
 *   dan skor disimpan di kolom skor_guru; centang lama dibersihkan supaya
 *   tidak bertentangan dengan penilaian skala baru.
 * Body lama (kompatibel): { centang?: string[] (5 aspek rubrik) } → nilai =
 *   jumlah centang × 20; atau { nilai: 0-100 } (manual).
 * Anotasi per kata (opsional, migrasi 007): { anotasi?: [{ baris:1-4,
 *   kata, awal, akhir, jenis:'coret'|'sorot', komentar (maks 140) }] } —
 *   divalidasi terhadap larik karya (offset + kata cocok, tanpa tumpang
 *   tindih) lalu disimpan di kolom anotasi_guru. Bila body tidak membawa
 *   anotasi, kolom itu tidak disentuh (kompatibel DB lama tanpa 007).
 * Bila kolom penilaian belum ada di DB -> 503 dengan pesan yang sama
 * seperti peringatan di UI guru (bukan crash).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const id = String(getRouterParam(event, 'id') || '')
  if (!id) throw createError({ statusCode: 400, message: 'ID karya wajib diisi.' })

  const body = await readBody(event)
  // Rubrik skala 1-4 (diutamakan): nilai otomatis dari skor.
  const skor = body?.skor !== undefined ? normalisasiSkor(body.skor) : null
  let nilai: number
  let skorGuru: Record<string, number> | null = null
  let centangGuru: string[] | null = null
  if (skor !== null) {
    if (!skorLengkap(skor)) {
      throw createError({ statusCode: 422, message: 'Beri skor 1–4 untuk kelima aspek dulu ya.' })
    }
    skorGuru = skor as Record<string, number>
    nilai = hitungNilaiSkala(skor) as number
    centangGuru = null
  } else {
    // Kompatibel lama: centang (nilai = jumlah centang × 20).
    const centang = body?.centang !== undefined ? normalisasiCentang(body.centang) : null
    if (centang !== null) {
      centangGuru = centang
      nilai = hitungNilai(centang)
      skorGuru = null
    } else {
      // Kompatibel lama: nilai manual 0–100 (centang/skor lama dibersihkan
      // supaya tidak bertentangan dengan nilai manual).
      const n = Number(body?.nilai)
      if (body?.nilai === undefined || body?.nilai === null || Number.isNaN(n)) {
        throw createError({ statusCode: 422, message: 'Isi nilai dulu ya (0–100).' })
      }
      if (!Number.isInteger(n) || n < 0 || n > 100) {
        throw createError({ statusCode: 422, message: 'Nilai harus bilangan bulat 0 sampai 100.' })
      }
      nilai = n
      skorGuru = null
      centangGuru = null
    }
  }
  const komentar = String(body?.komentar ?? '').trim()
  if (komentar.length > 500) throw createError({ statusCode: 422, message: 'Komentar maksimal 500 karakter.' })

  const db = useServiceDb()
  const work = await ambilKarya(db, id)
  if (!work) throw createError({ statusCode: 404, message: 'Karya tidak ditemukan.' })
  const peran = await aksesKarya(db, user, work)
  if (peran !== 'guru') throw createError({ statusCode: 403, message: 'Bukan peserta didik kelasmu.' })

  // Anotasi per kata (opsional, migrasi 007): validasi terhadap larik
  // karya ASLI — kata harus cocok dengan substring pada offset itu.
  const adaAnotasi = body?.anotasi !== undefined && body?.anotasi !== null
  let anotasi: any[] = []
  if (adaAnotasi) {
    try {
      anotasi = normalisasiAnotasi(body.anotasi, [work.larik1, work.larik2, work.larik3, work.larik4])
    } catch (e: any) {
      throw createError({ statusCode: 422, message: e?.message || 'Koreksi tidak sah.' })
    }
  }

  const dinilaiAt = new Date().toISOString()
  const patch: Record<string, any> = {
    nilai_guru: nilai,
    komentar_guru: komentar || null,
    dinilai_at: dinilaiAt,
    centang_guru: centangGuru,
    skor_guru: skorGuru,
  }
  let kolomBalik = 'id, nilai_guru, komentar_guru, dinilai_at, centang_guru, skor_guru'
  if (adaAnotasi) {
    patch.anotasi_guru = anotasi
    kolomBalik += ', anotasi_guru'
  }
  const { data, error } = await db.from('works').update(patch).eq('id', id).select(kolomBalik).single()
  if (error) {
    if (isMissingColumn(error)) {
      throw createError({ statusCode: 503, message: PESAN_KOLOM_PENILAIAN_BELUM_ADA })
    }
    throw createError({ statusCode: 500, message: 'Gagal menyimpan penilaian.' })
  }
  return { data: { penilaian: data } }
})
