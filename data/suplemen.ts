/**
 * Kartu Suplemen Materi Pantun — 3 bagian, SAMA untuk semua fenomena.
 * Sumber: Kartu_Apresiasi_dan_Lencana.html (file revisi, 3 Nov 2026).
 * Ditampilkan di Ruang Refleksi maupun Ruang Apresiasi (tahap Ekspresikan).
 * Bagian 5–7 dihapus atas permintaan pemilik (17 Nov 2026): Langkah
 * Menyusun Pantun, Latihan, dan Rubrik Penilaian tidak diperlukan.
 * Bagian 4–5 dihapus atas permintaan pemilik (2 Des 2026): Jenis-jenis
 * Pantun, dan Pantun di Ruang Apresiasi dan Ruang Refleksi.
 */

export interface BagianSuplemen {
  nomor: number
  judul: string
  isi: string[]
}

export const SUPLEMEN: BagianSuplemen[] = [
  {
    nomor: 1,
    judul: 'Pengertian Pantun',
    isi: [
      'Pantun adalah puisi lama khas Melayu dan Nusantara yang awalnya diucapkan secara lisan. Pantun dipakai untuk menyampaikan nasihat, pujian, canda, dan salam dengan cara yang indah dan santun.',
      'Pantun diakui UNESCO sebagai Warisan Budaya Takbenda pada tahun 2020, hasil pengajuan bersama Indonesia dan Malaysia.',
    ],
  },
  {
    nomor: 2,
    judul: 'Ciri-ciri Pantun',
    isi: [
      'Setiap bait terdiri atas 4 baris.',
      'Tiap baris terdiri atas sekitar 8 sampai 12 suku kata.',
      'Bersajak a-b-a-b (bunyi akhir baris 1 sama dengan baris 3, baris 2 sama dengan baris 4).',
      'Baris 1 dan 2 adalah sampiran; baris 3 dan 4 adalah isi.',
      'Sampiran biasanya tentang alam, hewan, atau makanan, dan tidak harus berhubungan dengan isi.',
    ],
  },
  {
    nomor: 3,
    judul: 'Struktur: Sampiran dan Isi',
    isi: [
      'Contoh pantun: "Ke pasar membeli kelapa, / Dibawa pulang dengan keranjang. / Bila melihat teman berduka, / Ulurkan tangan, jangan menghilang."',
      'Baris 1 — Sampiran — bunyi akhir -pa (a). Baris 2 — Sampiran — bunyi akhir -ang (b). Baris 3 — Isi — bunyi akhir -ka (a). Baris 4 — Isi — bunyi akhir -ang (b).',
    ],
  },
]
