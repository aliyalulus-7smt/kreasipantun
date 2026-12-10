// GET /api/panduan — sajikan PDF Panduan Penggunaan langsung dari server.
// Dipakai tombol "Panduan Penggunaan (PDF)" di halaman login.
// Alasan: berkas statis di public/ sempat 404 di browser padahal ada di
// deployment (edge static Vercel tidak melayani file-nya ke browser);
// lewat route server, PDF dibaca dari server/assets yang ikut ter-bundle.
export default defineEventHandler(async (event) => {
  const storage = useStorage('assets:server')
  const pdf = await storage.getItemRaw('Panduan-Penggunaan.pdf')
  if (!pdf) {
    throw createError({ statusCode: 404, message: 'Panduan tidak ditemukan.' })
  }
  setHeader(event, 'Content-Type', 'application/pdf')
  setHeader(event, 'Content-Disposition', 'inline; filename="Panduan-Penggunaan.pdf"')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return pdf
})
