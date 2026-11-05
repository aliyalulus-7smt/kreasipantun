/**
 * Middleware: area Susun Judul hanya bisa diakses setelah memasukkan kode guru.
 * Salinan perilaku guru-auth, tapi gerbangnya /susun-judul/masuk (bukan /guru),
 * supaya area ini tidak bergantung pada pages/guru.vue yang tidak punya
 * <NuxtPage> dan tidak mewarisi middleware auth-bff dari /guru.
 */
export default defineNuxtRouteMiddleware(() => {
  const guruAuthed = useState<boolean>('guru_authed')
  if (!guruAuthed.value) {
    return navigateTo('/susun-judul/masuk')
  }
})
