/**
 * Lencana per fenomena — nama dari dokumen revisi; pesan dari
 * Kartu_Apresiasi_dan_Lencana.html (Kartu Apresiasi per fenomena).
 * Gambar: lembar 8 badge dari tautan Drive di dokumen revisi
 * (KREASI_PANTUN_KONSEP_BARU.pdf) — diserahkan user 17 Nov 2026,
 * dipotong jadi 8 PNG (public/lencana/<fenomenaId>.png) dengan latar
 * transparan. Syarat anomali #7 terpenuhi ("bila user menyerahkan berkas
 * gambar lencana, kartu bisa ditambah gambar tanpa mengubah logika"):
 * kartu lencana kini menampilkan gambar asli, bukan lagi emoji 🏅.
 * Gambar-gambar ini berkas milik user dari dokumennya sendiri, bukan
 * gambar AI buatan asisten. Lihat anomali #7 di docs/rombak/anomali-revisi.md.
 */
import type { IdFenomena } from '~/data/fenomena'

export interface Lencana {
  fenomenaId: IdFenomena
  nama: string
  pesan: string
  /** Jalur gambar badge di public/, mis. '/lencana/bijak-berteknologi.png'. */
  gambar: string
}

export const LENCANA: Lencana[] = [
  {
    fenomenaId: 'bijak-berteknologi',
    nama: 'Cermat Digital',
    pesan: 'Kamu hebat! Kamu tahu cara memakai teknologi dengan aman, sopan, dan bermanfaat. Teruslah menjadi teladan di dunia digital.',
    gambar: '/lencana/bijak-berteknologi.png',
  },
  {
    fenomenaId: 'cinta-lingkungan',
    nama: 'Pahlawan Bumi',
    pesan: 'Luar biasa! Kepedulianmu menjaga alam membuat bumi tetap hijau dan bersih. Terus rawat lingkungan di sekitarmu.',
    gambar: '/lencana/cinta-lingkungan.png',
  },
  {
    fenomenaId: 'tolong-menolong',
    nama: 'Penolong Sejati',
    pesan: 'Keren! Kamu mengerti bahwa membantu sesama membuat hidup lebih indah. Ulurkan tanganmu setiap ada yang membutuhkan.',
    gambar: '/lencana/tolong-menolong.png',
  },
  {
    fenomenaId: 'stop-perundungan',
    nama: 'Perisai Kawan',
    pesan: 'Hebat! Kamu berani berkata tidak pada perundungan dan melindungi teman. Kamu membuat sekolah menjadi tempat yang aman.',
    gambar: '/lencana/stop-perundungan.png',
  },
  {
    fenomenaId: 'semangat-belajar',
    nama: 'Penjelajah Pengetahuan',
    pesan: 'Selamat! Semangat dan ketekunanmu dalam belajar patut dicontoh. Jangan berhenti penasaran dan terus mencoba.',
    gambar: '/lencana/semangat-belajar.png',
  },
  {
    fenomenaId: 'lestarikan-budaya',
    nama: 'Penjaga Warisan Bangsa',
    pesan: 'Mantap! Kamu bangga dan peduli pada budaya Indonesia. Terus kenali, cintai, dan lestarikan warisan bangsa.',
    gambar: '/lencana/lestarikan-budaya.png',
  },
  {
    fenomenaId: 'berbeda-itu-istimewa',
    nama: 'Sahabat Semua Teman',
    pesan: 'Indah sekali! Kamu menghargai setiap perbedaan sebagai kekuatan. Bersama kita saling melengkapi.',
    gambar: '/lencana/berbeda-itu-istimewa.png',
  },
  {
    fenomenaId: 'hidup-sehat',
    nama: 'Jagoan Sehat',
    pesan: 'Sempurna! Kamu paham pentingnya makan bergizi, olahraga, dan istirahat. Tubuh sehat membuat belajar lebih semangat.',
    gambar: '/lencana/hidup-sehat.png',
  },
]

export function cariLencana(fenomenaId: string): Lencana | undefined {
  return LENCANA.find(l => l.fenomenaId === fenomenaId)
}
