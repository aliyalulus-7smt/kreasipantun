/**
 * Kartu Suplemen Materi Pantun — 8 bagian, SAMA untuk semua fenomena.
 * Sumber: Kartu_Apresiasi_dan_Lencana.html (file revisi, 3 Nov 2026).
 * Ditampilkan di Ruang Refleksi maupun Ruang Apresiasi (tahap Ekspresikan).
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
  {
    nomor: 4,
    judul: 'Jenis-jenis Pantun',
    isi: [
      'Pantun Anak-anak: "Burung pipit makan padi, / Hinggap sebentar di pohon jambu. / Bermain riang di pagi hari, / Bersama kawan senang selalu."',
      'Pantun Perkenalan dan Persahabatan: "Kapal berlayar di lautan biru, / Layarnya putih tertiup angin. / Salam hangat dariku untukmu, / Semoga persahabatan kita terjalin."',
      'Pantun Nasihat: "Padi menguning di tengah sawah, / Dituai petani saat pagi. / Hormati guru agar berkah, / Ilmu bermanfaat sepanjang hari."',
      'Pantun Jenaka: "Kucing mengeong di atas pagar, / Tikus lari masuk ke lubang. / Aku berangkat sekolah dengan sabar, / Ternyata hari ini libur panjang."',
      'Pantun Teka-teki: "Pagi-pagi pergi ke kebun, / Mencari buah berkulit duri. / Raja buah bau semerbun, / Apakah namanya? Tebak sendiri!" (Jawaban: durian.)',
    ],
  },
  {
    nomor: 5,
    judul: 'Langkah Menyusun Pantun',
    isi: [
      'Tentukan pesan yang ingin disampaikan (nasihat, pujian, atau canda).',
      'Tulis isi pada baris 3 dan 4.',
      'Catat bunyi akhir baris 3 dan 4.',
      'Cari sampiran untuk baris 1 dan 2 dengan bunyi akhir yang sama (a-b-a-b).',
      'Hitung suku kata tiap baris (sekitar 8 sampai 12).',
      'Bacakan keras-keras, lalu perbaiki irama dan pilihan katanya.',
      'Contoh: pesan "rajin belajar" menjadi isi, lalu sampirannya "burung bangau terbang tinggi" dipilih karena bunyi akhirnya cocok.',
    ],
  },
  {
    nomor: 6,
    judul: 'Latihan',
    isi: [
      'Lengkapi baris terakhir: "Burung bangau terbang tinggi, / Hinggap sebentar di tepi kali. / Rajin belajar setiap hari, / ................................" (Contoh jawaban: "Pasti cita-cita tercapai nanti.")',
      'Pada pantun di bawah, tulis baris mana yang sampiran dan mana yang isi, lalu tentukan pola sajaknya: "Menanam pohon di tepi taman, / Pagi hari disiram air. / Kamu peduli pada lingkungan, / Semoga kebiasaan baik terus mengalir."',
      'Buat satu pantun tentang salah satu tema: Bijak Berteknologi, Cinta Lingkungan, Tolong Menolong, Stop Perundungan!, Semangat Belajar, Lestarikan Budaya!, Berbeda Itu Istimewa, atau Hidup Sehat.',
    ],
  },
  {
    nomor: 7,
    judul: 'Rubrik Penilaian Pantun',
    isi: [
      'Kriteria (skor 1–4): jumlah baris (4 baris); sajak a-b-a-b; sampiran dan isi tepat; jumlah suku kata sekitar 8 sampai 12; isi sesuai tema dan santun.',
      'Skor 4 = sangat baik, 3 = baik, 2 = cukup, 1 = perlu bimbingan.',
    ],
  },
  {
    nomor: 8,
    judul: 'Pantun di Ruang Apresiasi dan Ruang Refleksi',
    isi: [
      'Ruang Apresiasi: peserta didik membacakan atau menyusun pantun pujian untuk teman atau diri sendiri, misalnya tentang tema yang sudah dikuasai.',
      'Ruang Refleksi: peserta didik membaca pantun nasihat, menjelaskan pesannya, lalu menyusun pantun berisi perbaikan sikap atau pemahaman setelah memperbaiki jawaban yang salah.',
    ],
  },
]
