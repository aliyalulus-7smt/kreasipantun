/**
 * Lencana per fenomena — nama dari dokumen revisi; pesan dari
 * Kartu_Apresiasi_dan_Lencana.html (Kartu Apresiasi per fenomena).
 * Lencana dirender sebagai kartu bergaya (nama + pesan + bintang), BUKAN
 * gambar eksternal: berkas lencana di dokumen revisi hanya berupa tautan
 * Drive yang tidak bisa di-hotlink andal, dan aturan "tanpa gambar AI"
 * tetap berlaku. Lihat anomali #7 di docs/rombak/anomali-revisi.md.
 */
import type { IdFenomena } from '~/data/fenomena'

export interface Lencana {
  fenomenaId: IdFenomena
  nama: string
  pesan: string
}

export const LENCANA: Lencana[] = [
  {
    fenomenaId: 'bijak-berteknologi',
    nama: 'Cermat Digital',
    pesan: 'Kamu hebat! Kamu tahu cara memakai teknologi dengan aman, sopan, dan bermanfaat. Teruslah menjadi teladan di dunia digital.',
  },
  {
    fenomenaId: 'cinta-lingkungan',
    nama: 'Pahlawan Bumi',
    pesan: 'Luar biasa! Kepedulianmu menjaga alam membuat bumi tetap hijau dan bersih. Terus rawat lingkungan di sekitarmu.',
  },
  {
    fenomenaId: 'tolong-menolong',
    nama: 'Penolong Sejati',
    pesan: 'Keren! Kamu mengerti bahwa membantu sesama membuat hidup lebih indah. Ulurkan tanganmu setiap ada yang membutuhkan.',
  },
  {
    fenomenaId: 'stop-perundungan',
    nama: 'Perisai Kawan',
    pesan: 'Hebat! Kamu berani berkata tidak pada perundungan dan melindungi teman. Kamu membuat sekolah menjadi tempat yang aman.',
  },
  {
    fenomenaId: 'semangat-belajar',
    nama: 'Penjelajah Pengetahuan',
    pesan: 'Selamat! Semangat dan ketekunanmu dalam belajar patut dicontoh. Jangan berhenti penasaran dan terus mencoba.',
  },
  {
    fenomenaId: 'lestarikan-budaya',
    nama: 'Penjaga Warisan Bangsa',
    pesan: 'Mantap! Kamu bangga dan peduli pada budaya Indonesia. Terus kenali, cintai, dan lestarikan warisan bangsa.',
  },
  {
    fenomenaId: 'berbeda-itu-istimewa',
    nama: 'Sahabat Semua Teman',
    pesan: 'Indah sekali! Kamu menghargai setiap perbedaan sebagai kekuatan. Bersama kita saling melengkapi.',
  },
  {
    fenomenaId: 'hidup-sehat',
    nama: 'Jagoan Sehat',
    pesan: 'Sempurna! Kamu paham pentingnya makan bergizi, olahraga, dan istirahat. Tubuh sehat membuat belajar lebih semangat.',
  },
]

export function cariLencana(fenomenaId: string): Lencana | undefined {
  return LENCANA.find(l => l.fenomenaId === fenomenaId)
}
