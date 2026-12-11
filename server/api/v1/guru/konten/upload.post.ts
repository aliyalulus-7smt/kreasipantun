import { randomBytes } from 'node:crypto'
import { useServiceDb } from '../../../../utils/db'
import { getSessionUser } from '../../../../utils/session'

const TIPE_BOLEH: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const MAKS_BYTE = 2 * 1024 * 1024 // 2 MB

/**
 * POST /api/v1/guru/konten/upload — upload satu gambar stimulus guru.
 * Form multipart, field "file". Hanya jpg/png/webp ≤ 2 MB. Disimpan di
 * bucket konten-guru di bawah folder guru_id/; mengembalikan URL publik.
 * Video tidak di-upload (cukup tautan YouTube di konten Kenali).
 */
export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user || user.role !== 'guru') throw createError({ statusCode: 403, message: 'Hanya guru.' })

  const parts = await readMultipartFormData(event)
  const file = (parts || []).find(p => p.name === 'file' && p.filename)
  if (!file || !file.data) throw createError({ statusCode: 422, message: 'Tidak ada file gambar.' })
  const ext = TIPE_BOLEH[file.type || '']
  if (!ext) throw createError({ statusCode: 422, message: 'Gambar harus jpg, png, atau webp.' })
  if (file.data.length > MAKS_BYTE) throw createError({ statusCode: 422, message: 'Ukuran gambar maksimal 2 MB.' })

  const db = useServiceDb()
  const nama = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`
  const path = `${user.id}/${nama}`
  const { error } = await db.storage.from('konten-guru').upload(path, file.data, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw createError({ statusCode: 500, message: 'Gagal mengunggah gambar.' })

  const config = useRuntimeConfig()
  const base = (process.env.SUPABASE_URL || config.public.supabaseUrl || '').replace(/\/$/, '')
  return { data: { url: `${base}/storage/v1/object/public/konten-guru/${path}`, path } }
})
