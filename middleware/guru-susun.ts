/**
 * Gerbang area Susun Judul (model A: akun + database).
 * Hanya guru yang login lewat akun yang boleh masuk; yang lain (belum
 * login / akun siswa) diarahkan ke halaman login susun-judul.
 * Pengganti judul-auth (gerbang kode tanggal) — kode tanggal untuk
 * susun-judul sudah tidak dipakai. Middleware auth-bff / panel guru
 * tidak diubah.
 */
export default defineNuxtRouteMiddleware(async () => {
  const { user, siap, me } = useAuth()
  if (!siap.value) await me()
  if (!user.value || user.value.role !== 'guru') return navigateTo('/susun-judul/masuk')
})
