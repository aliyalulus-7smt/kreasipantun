/**
 * Konten REVISI Tahap 2 — dari KREASI_PANTUN_KONSEP_BARU.docx + file HTML
 * Kartu Apresiasi (3 Nov 2026). Tetap 8 fenomena × 5 tahap 5E; yang berubah:
 * - Eksplorasi: 4 MISI per fenomena (bukan 1 aktivitas).
 * - Ekspresikan: gerbang bercabang dari hasil Eksplorasi — pernah salah →
 *   Ruang Refleksi (latihan rumpang 6 soal/7 isian + suplemen), tanpa pernah
 *   salah sama sekali → Ruang Apresiasi (lencana + suplemen yang sama).
 * - Asah: 2 tugas tulis (tugas spesifik per fenomena + tulis dari Kenali)
 *   + tips yang sama di semua fenomena + checklist.
 * - Evaluasi: Lembar Refleksi Diri (10 pernyataan) + Rapor.
 * Kenali TIDAK berubah (tetap dari data/fenomena.ts).
 *
 * Anomali dokumen + pilihan implementasi: docs/rombak/anomali-revisi.md.
 * Jangan mengubah file ini tanpa mencatat anomali baru di dokumen itu.
 */
import type { IdFenomena } from '~/data/fenomena'

export type MisiTipe =
  | 'benar-salah' | 'pilah' | 'pilih-tindakan' | 'kuis'
  | 'susun-larik' | 'pasang-rima' | 'pasang-rima-kelompok'
  | 'hitung-suku-kata' | 'kelompok-suku-kata' | 'isi-rumpang' | 'perbaiki-suku-kata'

export interface Misi {
  judul: string
  tipe: MisiTipe
  instruksi?: string
  data: Record<string, any>
}

export interface KunciRefleksi {
  jumlahBaris: string
  sampiran: string
  isi: string
  sajak: string
  rimaBaris1: string
  rimaBaris2: string
  sukuBaris3: string
}

export interface RefleksiFenomena {
  pantun: string[]
  kunci: KunciRefleksi
}

export interface TambahanRima {
  akhiran: string
  kata: { teks: string; kategori: 'benda' | 'sifat' | 'kerja' }[]
}

export interface AsahRevisi {
  tipe: string
  instruksi: string
  data: Record<string, any>
}

export interface RevisiFenomena {
  id: IdFenomena
  misi: [Misi, Misi, Misi, Misi]
  refleksi: RefleksiFenomena
  asah: AsahRevisi
}

/** Tips menulis — SAMA di semua fenomena (dokumen revisi). */
export const TIPS_ASAH = {
  judul: 'Tips Menulis Pantun',
  isi: 'Tulis isi dulu, baru sampiran',
  penjelasan: 'Isi (baris 3 dan 4) adalah bagian terpenting karena membawa pesan. Sampiran (baris 1 dan 2) bisa dicari belakangan, menyesuaikan bunyi akhir isi.',
}

/** Checklist Asah — item 3 memakai nama fenomena masing-masing (anomali #1). */
export function checklistAsah(namaFenomena: string): string[] {
  return [
    'Setiap baris terdiri atas 8-12 suku kata',
    'Akhir baris membentuk sajak a-b-a-b',
    `Isi pantunku memuat gagasan/pesan tentang fenomena ${namaFenomena}`,
    'Pilihan kata dalam pantunku tepat dan indah',
  ]
}

/** Lembar Refleksi Diri Menulis Pantun — 10 pernyataan, sama semua fenomena. */
export const REFLEKSI_DIRI = {
  struktur: [
    'Saya dapat menyusun pantun yang terdiri atas empat baris dengan dua baris sampiran dan dua baris isi.',
    'Saya dapat menyusun sampiran yang mendukung penyampaian isi atau pesan pantun.',
    'Saya dapat menggunakan pola rima akhir ABAB dalam pantun.',
    'Saya dapat memperhatikan jumlah suku kata dalam setiap baris pantun.',
    'Saya dapat menggunakan pilihan kata yang tepat dan kalimat yang jelas dalam menulis pantun.',
  ],
  kreativitas: [
    'Saya dapat menemukan gagasan berdasarkan fenomena.',
    'Saya dapat mengembangkan gagasan menjadi pesan yang sesuai dengan fenomena.',
    'Saya dapat menyampaikan pesan melalui pantun dengan cara yang menarik.',
    'Saya dapat menggunakan pilihan kata atau ungkapan yang kreatif dan bervariasi.',
    'Saya dapat menghasilkan pantun dengan gagasan dan isi yang orisinal.',
  ],
}

/** Rapor — kata motivasi bila TIDAK mendapat lencana. */
export const MOTIVASI_STANDAR = {
  judul: 'Jangan Berkecil Hati!',
  subjudul: 'Setiap Proses adalah Kemajuan',
  isi: 'Belum mendapatkan lencana bukan berarti kamu gagal. Setiap usaha adalah langkah menuju keberhasilan. Teruslah belajar, berlatih, dan jangan menyerah untuk menulis pantun terbaikmu! Yuk, lanjutkan petualanganmu dan coba tantangan pada fenomena selanjutnya. Siapa tahu, lencana berikutnya berhasil kamu dapatkan!',
}

/** Rapor khusus fenomena terakhir (Hidup Sehat) — teks dokumen revisi. */
export const MOTIVASI_TERAKHIR = {
  judul: 'Jangan Berkecil Hati!',
  subjudul: 'Setiap Proses adalah Kemajuan',
  isi: 'Belum mendapatkan lencana bukan berarti kamu gagal. Setiap usaha adalah langkah menuju keberhasilan. Teruslah belajar, berlatih, dan jangan menyerah untuk menulis pantun terbaikmu! Perjalananmu mungkin telah sampai di penghujung fenomena, tetapi semangat berkaryamu jangan sampai berhenti. Teruslah berlatih dan ciptakan pantun-pantun hebat lainnya!',
}

export const REVISI: RevisiFenomena[] = [
  // ================= 1. BIJAK BERTEKNOLOGI =================
  {
    id: 'bijak-berteknologi',
    misi: [
      {
        judul: 'Misi 1 — Benar atau Salah?',
        tipe: 'benar-salah',
        instruksi: 'Tentukan Benar atau Salah untuk setiap pernyataan berdasarkan informasi yang kamu peroleh dari tahap sebelumnya.',
        data: {
          pernyataan: [
            { teks: 'Internet dapat dimanfaatkan untuk mencari informasi, belajar, dan mengembangkan kreativitas.', benar: true, penjelasan: 'Internet memang berguna untuk mencari informasi, belajar, dan mengembangkan kreativitas jika digunakan dengan bijak.' },
            { teks: 'Semua informasi yang ditemukan di internet dapat langsung dipercaya dan dibagikan kepada orang lain.', benar: false, penjelasan: 'Tidak semua informasi di internet benar. Kita harus memeriksa kebenarannya dulu sebelum percaya atau membagikannya.' },
            { teks: 'Remaja dapat memanfaatkan teknologi untuk menghasilkan karya kreatif, termasuk pantun yang berisi pesan positif.', benar: true, penjelasan: 'Teknologi dapat dipakai untuk berkarya, misalnya membuat pantun digital yang berisi pesan positif.' },
            { teks: 'Menjaga keamanan di internet dapat dilakukan dengan membagikan kata sandi kepada teman agar akun lebih mudah diakses.', benar: false, penjelasan: 'Kata sandi adalah rahasia pribadi. Membagikannya kepada orang lain justru membuat akun tidak aman.' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Tidur cukup belajar pun tenang', 'Pergi ke kebun memetik jambu', 'Main gim bijak atur waktu', 'Dibawa pulang dalam keranjang'],
          benar: ['Pergi ke kebun memetik jambu', 'Dibawa pulang dalam keranjang', 'Main gim bijak atur waktu', 'Tidur cukup belajar pun tenang'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima',
        tipe: 'pasang-rima',
        instruksi: 'Pasangkan kata yang memiliki kesamaan rima.',
        data: {
          kata: ['Sabar', 'Ilmu', 'Layar', 'Aman', 'Topik', 'Nyata', 'Jaringan', 'Tahu', 'Data', 'Cerdik'],
          pasangan: [['Layar', 'Sabar'], ['Data', 'Nyata'], ['Jaringan', 'Aman'], ['Topik', 'Cerdik'], ['Ilmu', 'Tahu']],
        },
      },
      {
        judul: 'Misi 4 — Hitung Suku Kata',
        tipe: 'hitung-suku-kata',
        instruksi: 'Hitung jumlah suku kata pada baris berikut (ketuk 👏 per suku kata).',
        data: {
          larik: [{ teks: 'Gunakan gawai dengan bijaksana', kunci: 11, pecah: 'Gu - na - kan - ga - wai - de - ngan - bi - jak - sa - na' }],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Bunga melati mekar di taman',
        'Kumbang terbang mencari madu',
        'Gunakan gawai dengan pertimbangan',
        'Jangan sebarkan kabar yang semu',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'pertimbangan', rimaBaris2: 'semu', sukuBaris3: '11' },
    },
    asah: {
      tipe: 'tulis-kata-kunci',
      instruksi: 'Tuliskan sebuah pantun berdasarkan kata kunci berikut. Kata kunci ditulis pada setiap akhir baris pantun.',
      data: { kataKunci: ['Becak', 'Kayutangan', 'Bijak', 'Kecanduan'] },
    },
  },

  // ================= 2. CINTA LINGKUNGAN =================
  {
    id: 'cinta-lingkungan',
    misi: [
      {
        judul: 'Misi 1 — Pilah Sampah',
        tipe: 'pilah',
        instruksi: 'Kelompokkan jenis sampah menjadi organik dan anorganik.',
        data: {
          kelompok: ['Organik', 'Anorganik'],
          item: [
            { teks: 'Kantong plastik', kelompok: 'Anorganik' },
            { teks: 'Kulit pisang', kelompok: 'Organik' },
            { teks: 'Sisa nasi', kelompok: 'Organik' },
            { teks: 'Botol plastik', kelompok: 'Anorganik' },
            { teks: 'Daun kering', kelompok: 'Organik' },
            { teks: 'Kaleng bekas', kelompok: 'Anorganik' },
          ],
        },
      },
      {
        // ANOMALI #2: pantun misi ini bertema tolong-menolong, bukan lingkungan.
        // Dipertahankan apa adanya sesuai dokumen; lihat anomali-revisi.md.
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Bantu sesama dengan ringan', 'Hati pun hangat karena berbagi', 'Di tepi kali tumbuh dahan', 'Anak berlari saat pagi'],
          benar: ['Di tepi kali tumbuh dahan', 'Anak berlari saat pagi', 'Bantu sesama dengan ringan', 'Hati pun hangat karena berbagi'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima',
        tipe: 'pasang-rima',
        instruksi: 'Pasangkan kata yang memiliki kesamaan rima.',
        data: {
          kata: ['Cerah', 'Embun', 'Mengalir', 'Agung', 'Bumi', 'Sampah', 'Air', 'Lestari', 'Rimbun', 'Gunung'],
          pasangan: [['Sampah', 'Cerah'], ['Air', 'Mengalir'], ['Bumi', 'Lestari'], ['Gunung', 'Agung'], ['Embun', 'Rimbun']],
        },
      },
      {
        judul: 'Misi 4 — Hitung Suku Kata',
        tipe: 'hitung-suku-kata',
        instruksi: 'Hitung jumlah suku kata pada baris berikut (ketuk 👏 per suku kata).',
        data: {
          larik: [{ teks: 'Rawat bumi dan jaga alam sekitar', kunci: 12 }],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Kupu-kupu hinggap di dahan',
        'Sungai jernih mengalir tenang',
        'Rawat bumi dengan kepedulian',
        'Buang sampah jangan sembarang',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'kepedulian', rimaBaris2: 'sembarang', sukuBaris3: '11' },
    },
    asah: {
      tipe: 'lengkapi-isi',
      instruksi: 'Lengkapi isi pantun dari sampiran berikut.',
      data: {
        sampiran: ['Kupu-kupu terbang ke pegunungan', 'Mentari terbit di pagi hari'],
        tambahanRima: [
          { akhiran: '-an', kata: [{ teks: 'lingkungan', kategori: 'benda' }] },
          { akhiran: '-ri', kata: [{ teks: 'lestari', kategori: 'sifat' }] },
        ] as TambahanRima[],
      },
    },
  },

  // ================= 3. TOLONG MENOLONG =================
  {
    id: 'tolong-menolong',
    misi: [
      {
        judul: 'Misi 1 — Pilih Tindakan',
        tipe: 'pilih-tindakan',
        instruksi: 'Pilih tindakan yang tepat untuk tiap situasi.',
        data: {
          situasi: [
            { teks: 'Warga mengungsi dan kedinginan.', pilihan: ['Memotret lalu mengunggahnya ke sosial media', 'Mengumpulkan selimut dan pakaian layak', 'Menonton saja'], kunci: 1, penjelasan: 'Saat warga kedinginan, bantuan yang paling tepat adalah memberikan selimut dan pakaian layak, bukan sekadar memotret atau menonton.' },
            { teks: 'Teman sekelas kehilangan buku karena banjir.', pilihan: ['Meminjamkan dan menyumbang buku', 'Menjual buku yang kita punya', 'Pura-pura tidak tahu'], kunci: 0, penjelasan: 'Meminjamkan atau menyumbang buku membantu teman tetap bisa belajar setelah kehilangan bukunya.' },
            { teks: 'Ada ajakan donasi dari akun tak dikenal.', pilihan: ['Langsung transfer', 'Menyebarkannya tanpa cek', 'Cek dulu lembaganya yang terpercaya'], kunci: 2, penjelasan: 'Sebelum berdonasi, pastikan dulu lembaga atau akunnya terpercaya agar bantuan tidak disalahgunakan.' },
          ],
        },
      },
      {
        // ANOMALI #2: pantun misi ini bertema lingkungan, bukan tolong-menolong.
        // Dipertahankan apa adanya sesuai dokumen; lihat anomali-revisi.md.
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Pagi cerah menyusur kali', 'Agar lestari sepanjang zaman', 'Rawat bumi sepenuh hati', 'Daun kering jatuh ke taman'],
          benar: ['Pagi cerah menyusur kali', 'Daun kering jatuh ke taman', 'Rawat bumi sepenuh hati', 'Agar lestari sepanjang zaman'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima',
        tipe: 'pasang-rima',
        instruksi: 'Pasangkan kata yang memiliki kesamaan rima.',
        data: {
          kata: ['Kabut', 'Sakit', 'Anak', 'Tolong', 'Malam', 'Takut', 'Langit', 'Bentak', 'Geram', 'Kantong', 'Tulus', 'Proses', 'Beras', 'Boros', 'Manis', 'Kudus', 'Ikhlas', 'Ongkos', 'Sukses', 'Tangis'],
          pasangan: [['Kabut', 'Takut'], ['Langit', 'Sakit'], ['Anak', 'Bentak'], ['Kantong', 'Tolong'], ['Malam', 'Geram'], ['Beras', 'Ikhlas'], ['Tangis', 'Manis'], ['Kudus', 'Tulus'], ['Proses', 'Sukses'], ['Ongkos', 'Boros']],
        },
      },
      {
        judul: 'Misi 4 — Hitung Suku Kata',
        tipe: 'hitung-suku-kata',
        instruksi: 'Hitung jumlah suku kata pada tiap baris berikut (ketuk 👏 per suku kata).',
        data: {
          larik: [
            { teks: 'Buah mangga masak di dahan', kunci: 9, pecah: 'Bu - ah - mang - ga - ma - sak - di - da - han' },
            { teks: 'Dipetik anak di pagi hari', kunci: 10, pecah: 'Di - pe - tik - a - nak - di - pa - gi - ha - ri' },
            { teks: 'Mari kita saling bantu kawan', kunci: 10, pecah: 'Ma - ri - ki - ta - sa - ling - ban - tu - ka - wan' },
            { teks: 'Tolong menolong hati pun berseri', kunci: 11, pecah: 'To - long - me - no - long - ha - ti - pun - ber - se - ri' },
          ],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Ikan kecil berenang di kolam,',
        'Teratai mekar di pagi hari.',
        'Ringankan beban kawan, jangan diam,',
        'Saling menolong hati berseri.',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'diam', rimaBaris2: 'berseri', sukuBaris3: '11' },
    },
    asah: {
      tipe: 'tulis-sampiran',
      instruksi: 'Tulis sampiran (baris 1-2) untuk isi pantun berikut.',
      data: {
        isi: ['Mari saling tolong menolong', 'Hidup rukun dan saling peduli'],
        tambahanRima: [
          { akhiran: '-ong', kata: [{ teks: 'tolong', kategori: 'kerja' }, { teks: 'gotong', kategori: 'kerja' }, { teks: 'kosong', kategori: 'sifat' }] },
          { akhiran: '-li', kata: [{ teks: 'peduli', kategori: 'kerja' }, { teks: 'kembali', kategori: 'kerja' }, { teks: 'mandiri', kategori: 'sifat' }] },
        ] as TambahanRima[],
      },
    },
  },

  // ================= 4. STOP PERUNDUNGAN! =================
  {
    id: 'stop-perundungan',
    misi: [
      {
        judul: 'Misi 1 — Pilah Kalimat',
        tipe: 'pilah',
        instruksi: 'Kelompokkan kalimat berdasarkan sifatnya.',
        data: {
          kelompok: ['Menyakiti', 'Tidak menyakiti'],
          item: [
            { teks: 'Kamu tidak boleh ikut bermain bersama kami!', kelompok: 'Menyakiti' },
            { teks: 'Ayo, aku bantu kamu memahami soal yang sulit itu.', kelompok: 'Tidak menyakiti' },
            { teks: 'Dasar jelek! Wajahmu aneh sekali!', kelompok: 'Menyakiti' },
            { teks: 'Tidak apa-apa kalau pendapatmu berbeda denganku.', kelompok: 'Tidak menyakiti' },
            { teks: 'Ayo, bergabung dengan kelompok kami agar kita bisa mengerjakan tugas bersama.', kelompok: 'Tidak menyakiti' },
            { teks: 'Kalau kamu melaporkan aku, awas saja nanti!', kelompok: 'Menyakiti' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Hentikan semua bentuk perundungan', 'Ejekan membuat kawan terpuruk', 'Kapal layar berlabuh di teluk', 'Nelayan pulang membawa tangkapan'],
          benar: ['Kapal layar berlabuh di teluk', 'Nelayan pulang membawa tangkapan', 'Ejekan membuat kawan terpuruk', 'Hentikan semua bentuk perundungan'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima Berkelompok',
        tipe: 'pasang-rima-kelompok',
        instruksi: 'Ketuk semua kata yang berima dengan kata utama.',
        data: {
          utama: 'Jahat',
          kelompok: ['Hormat', 'Kuat'],
          pengecoh: ['Korban', 'Lapor', 'Sekolah', 'Adil', 'Ejek', 'Tegas', 'Berani', 'Guru'],
        },
      },
      {
        judul: 'Misi 4 — Hitung Suku Kata',
        tipe: 'hitung-suku-kata',
        instruksi: 'Hitung jumlah suku kata pada tiap baris berikut (ketuk 👏 per suku kata).',
        data: {
          larik: [
            { teks: 'Layang-layang terbang di langit biru', kunci: 11 },
            { teks: 'Anak-anak bermain di taman', kunci: 10 },
            { teks: 'Kawan diejek hatinya pilu', kunci: 10 },
            { teks: 'Hentikan perundungan, hargai teman', kunci: 11 },
          ],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Burung gereja hinggap di taman',
        'Embun menetes di daun jati',
        'Hentikan ejekan pada teman',
        'Kawan yang sedih jangan disakiti',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'teman', rimaBaris2: 'disakiti', sukuBaris3: '10' },
    },
    asah: {
      tipe: 'tulis-tantangan',
      instruksi: 'Pilih satu tantangan, lalu tulis pantunmu.',
      data: {
        tantangan: [
          'Akhiri baris sampiran dengan kata "taman".',
          'Akhiri baris sampiran dengan kata "kayutangan".',
          'Akhiri baris sampiran dengan kata "hujan".',
          'Akhiri baris sampiran dengan kata "lapangan".',
        ],
      },
    },
  },

  // ================= 5. SEMANGAT BELAJAR =================
  {
    id: 'semangat-belajar',
    misi: [
      {
        judul: 'Misi 1 — Pilah Perilaku',
        tipe: 'pilah',
        instruksi: 'Identifikasi perilaku positif seorang pelajar.',
        data: {
          kelompok: ['Positif', 'Negatif'],
          item: [
            { teks: 'Begadang bermain game', kelompok: 'Negatif' },
            { teks: 'Berlatih rutin setiap hari', kelompok: 'Positif' },
            { teks: 'Bertanya jika belum paham', kelompok: 'Positif' },
            { teks: 'Menyontek saat ulangan', kelompok: 'Negatif' },
            { teks: 'Membantu teman yang kesulitan', kelompok: 'Positif' },
            { teks: 'Menunda tugas sampai besok', kelompok: 'Negatif' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Raih cita-cita dengan bekal ilmu', 'Semangat belajar jangan sampai pudar', 'Kupu-kupu singgah menghisap madu', 'Bunga melati mekar di pagar'],
          benar: ['Bunga melati mekar di pagar', 'Kupu-kupu singgah menghisap madu', 'Semangat belajar jangan sampai pudar', 'Raih cita-cita dengan bekal ilmu'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima Berkelompok',
        tipe: 'pasang-rima-kelompok',
        instruksi: 'Ketuk semua kata yang berima dengan kata utama.',
        data: {
          utama: 'Pandai',
          kelompok: ['Sampai', 'Usai', 'Santai', 'Pantai', 'Badai'],
          pengecoh: ['Bermain', 'Buku', 'Pulau', 'Cita', 'Ujian'],
        },
      },
      {
        judul: 'Misi 4 — Kelompokkan Suku Kata',
        tipe: 'kelompok-suku-kata',
        instruksi: 'Kelompokkan baris berdasarkan jumlah suku katanya.',
        data: {
          keranjang: ['9 suku kata', '11 suku kata'],
          baris: [
            { teks: 'Semangat belajar tak pernah padam', kelompok: '11 suku kata' },
            { teks: 'Giat belajar raih cita', kelompok: '9 suku kata' },
            { teks: 'Gigih berlatih tak menyerah', kelompok: '9 suku kata' },
            { teks: 'Ilmu didapat dengan ketekunan', kelompok: '11 suku kata' },
          ],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Kancil berlari ke tepi hutan',
        'Air jernih menetes di batu',
        'Rajin belajar raih impian',
        'Tekun berlatih menimba ilmu',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'impian', rimaBaris2: 'ilmu', sukuBaris3: '10' },
    },
    asah: {
      tipe: 'tulis-tantangan',
      instruksi: 'Pilih satu tantangan, lalu tulis pantunmu.',
      data: {
        tantangan: [
          'Akhiri baris isi dengan kata "pelajaran".',
          'Akhiri baris isi dengan kata "impian".',
          'Akhiri baris isi dengan kata "pengetahuan".',
          'Akhiri baris isi dengan kata "kesungguhan".',
        ],
      },
    },
  },

  // ================= 6. LESTARIKAN BUDAYA! =================
  {
    id: 'lestarikan-budaya',
    misi: [
      {
        judul: 'Misi 1 — Kuis Budaya',
        tipe: 'kuis',
        data: {
          soal: [
            { teks: 'Tari Saman merupakan kesenian tradisional yang berasal dari?', pilihan: ['Aceh', 'Bali', 'Jawa Barat'], kunci: 0, penjelasan: 'Tari Saman berasal dari Aceh dan dikenal dengan gerakan tangan yang cepat dan serempak.' },
            { teks: 'Alat musik angklung menghasilkan bunyi ketika dimainkan dengan cara?', pilihan: ['Dipetik', 'Digoyangkan', 'Ditiup'], kunci: 1, penjelasan: 'Angklung terbuat dari bambu dan berbunyi saat digoyangkan.' },
            { teks: 'Mengapa kesenian tradisional Indonesia perlu dilestarikan?', pilihan: ['Agar hanya dikenal oleh masyarakat daerah asalnya', 'Agar tidak tergantikan oleh kesenian dari luar negeri', 'Agar tetap dikenal dan diwariskan kepada generasi berikutnya'], kunci: 2, penjelasan: 'Kesenian tradisional perlu dilestarikan agar tetap dikenal dan dapat diwariskan kepada generasi berikutnya.' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Kabut tipis membasahi rumput', 'Semangat lestarikan semoga tak surut', 'Budaya daerah semoga tak hilang', 'Anak kijang melompat di ladang'],
          benar: ['Anak kijang melompat di ladang', 'Kabut tipis membasahi rumput', 'Budaya daerah semoga tak hilang', 'Semangat lestarikan semoga tak surut'],
        },
      },
      {
        judul: 'Misi 3 — Pasang Rima Berkelompok',
        tipe: 'pasang-rima-kelompok',
        instruksi: 'Ketuk semua kata yang berima dengan kata utama.',
        data: {
          utama: 'Wayang',
          kelompok: ['Tembang', 'Dendang', 'Hilang', 'Gambang', 'Sayang', 'Terang', 'Orang', 'Ladang'],
          pengecoh: ['Gong', 'Gending'],
        },
      },
      {
        judul: 'Misi 4 — Kelompokkan Suku Kata',
        tipe: 'kelompok-suku-kata',
        instruksi: 'Kelompokkan baris berdasarkan jumlah suku katanya.',
        data: {
          keranjang: ['9 suku kata', '10 suku kata', '11 suku kata'],
          baris: [
            { teks: 'Tarian daerah jangan hilang', kelompok: '10 suku kata' },
            { teks: 'Cintai batik warisan bangsa', kelompok: '9 suku kata' },
            { teks: 'Lagu daerah terus dinyanyikan', kelompok: '11 suku kata' },
            { teks: 'Pakai batik bangga budaya', kelompok: '9 suku kata' },
            { teks: 'Kenalkan wayang pada generasi', kelompok: '11 suku kata' },
            { teks: 'Rawat adat dan seni leluhur', kelompok: '10 suku kata' },
          ],
        },
      },
    ],
    refleksi: {
      pantun: [
        'Pergi ke hutan mencari rotan',
        'Rotan dianyam menjadi tikar',
        'Lestarikan adat dan kesenian',
        'Jaga warisan jangan sampai pudar',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'kesenian', rimaBaris2: 'pudar', sukuBaris3: '11' },
    },
    asah: {
      tipe: 'tulis-tantangan',
      instruksi: 'Pilih satu tantangan, lalu tulis pantunmu.',
      data: {
        tantangan: [
          'Baris 1 diakhiri "taman", baris 4 diakhiri "budaya".',
          'Baris 1 diakhiri "Kayutangan", baris 4 diakhiri "bangsa".',
          'Baris 1 diakhiri "lautan", baris 4 diakhiri "nusantara".',
          'Baris 1 diakhiri "halaman", baris 4 diakhiri "lestari".',
        ],
      },
    },
  },

  // ================= 7. BERBEDA ITU ISTIMEWA =================
  {
    id: 'berbeda-itu-istimewa',
    misi: [
      {
        // ANOMALI #3: item ke-6 dokumen ("Kerja kelompok bersama semua teman",
        // kunci "tidak sesuai") TIDAK dimasukkan — kunci itu sudah diragukan
        // di catatan PRD baseline dan belum diputuskan. Lihat anomali-revisi.md.
        judul: 'Misi 1 — Pilah Sikap',
        tipe: 'pilah',
        instruksi: 'Tentukan sikap yang sesuai dengan keberagaman.',
        data: {
          kelompok: ['Sesuai', 'Tidak sesuai'],
          item: [
            { teks: 'Berteman dengan siapa saja', kelompok: 'Sesuai' },
            { teks: 'Mengejek logat teman', kelompok: 'Tidak sesuai' },
            { teks: 'Ikut merayakan hari besar teman', kelompok: 'Sesuai' },
            { teks: 'Tidak mau sebangku karena beda suku', kelompok: 'Tidak sesuai' },
            { teks: 'Belajar lagu daerah teman', kelompok: 'Sesuai' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Burung pipit terbang ke timur', 'Walau tak sama, tetap berharga', 'Bunga melati di tepi telaga', 'Rangkul perbedaan dengan luhur'],
          benar: ['Bunga melati di tepi telaga', 'Burung pipit terbang ke timur', 'Walau tak sama, tetap berharga', 'Rangkul perbedaan dengan luhur'],
        },
      },
      {
        judul: 'Misi 3 — Isi Rumpang Pantun',
        tipe: 'isi-rumpang',
        instruksi: 'Pilih kata yang tepat untuk melengkapi pantun (perhatikan rimanya).',
        data: {
          pantun: ['Gamelan merdu berbunyi di Jawa', 'Bintang berkelip bulan (1) ________', 'Berbeda itu (2) ________', 'Saling menghargai dengan sesama'],
          pilihan: ['Istana', 'Purba', 'Istimewa', 'Pura', 'Purnama', 'Isyarat', 'Purna', 'Istirahat', 'Istiadat', 'Purwa', 'Istiqomah', 'Purnawirawan'],
          kunci: { 1: 'Purnama', 2: 'Istimewa' },
          alasan: ['(1) Purnama — rima -ama, sama dengan "sesama".', '(2) Istimewa — rima -wa, sama dengan "Jawa".'],
        },
      },
      {
        judul: 'Misi 4 — Perbaiki Suku Kata',
        tipe: 'perbaiki-suku-kata',
        instruksi: 'Baris ini jumlah suku katanya belum tepat (di luar 8–12). Pilih kata pengganti yang membuatnya tepat.',
        data: {
          baris: 'Beda itu keistimewaan bagi kita',
          kataTarget: 'keistimewaan',
          pilihan: ['Anugerah', 'Keberagaman', 'Keajaiban', 'Kemuliaan', 'Keanekaragaman'],
          kunci: 'Anugerah',
          penjelasan: '"Beda itu keistimewaan bagi kita" terdiri atas 14 suku kata. Mengganti "keistimewaan" dengan "Anugerah" menjadi "Beda itu Anugerah bagi kita" = 12 suku kata.',
        },
      },
    ],
    refleksi: {
      pantun: [
        'Kapal berlayar ke pelabuhan',
        'Camar terbang di langit biru',
        'Hormati teman beda pandangan',
        'Beda itu indah, kita tetap satu',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'pandangan', rimaBaris2: 'satu', sukuBaris3: '10' },
    },
    asah: {
      tipe: 'tulis-pertanyaan',
      instruksi: 'Buat pantun dengan baris terakhir berupa pertanyaan.',
      data: { perintah: 'Buat pantun dengan baris terakhir berupa pertanyaan.' },
    },
  },

  // ================= 8. HIDUP SEHAT =================
  {
    id: 'hidup-sehat',
    misi: [
      {
        judul: 'Misi 1 — Mitos atau Fakta?',
        tipe: 'benar-salah',
        data: {
          labelBenar: 'Fakta',
          labelSalah: 'Mitos',
          pernyataan: [
            { teks: 'Olahraga hanya perlu dilakukan ketika ingin menurunkan berat badan.', benar: false, penjelasan: 'Olahraga secara teratur bermanfaat untuk menjaga kebugaran dan kesehatan tubuh.' },
            { teks: 'Melewatkan sarapan dapat membantu tubuh menjadi lebih sehat dan bugar.', benar: false, penjelasan: 'Sarapan memberi energi untuk beraktivitas dan belajar, jadi melewatkannya justru membuat tubuh lemas.' },
            { teks: 'Tidur yang cukup membantu tubuh memulihkan energi dan menjaga konsentrasi saat belajar.', benar: true, penjelasan: 'Saat tidur, tubuh memulihkan energi dan memperbaiki diri, sehingga kita lebih fokus saat belajar.' },
            { teks: 'Mencuci tangan dengan sabun dan air mengalir dapat membantu mencegah penyebaran kuman penyebab penyakit.', benar: true, penjelasan: 'Sabun dan air mengalir membersihkan kuman di tangan, sehingga penyakit lebih sulit menyebar.' },
            { teks: 'Minum air putih hanya diperlukan ketika kita merasa haus.', benar: false, penjelasan: 'Tubuh membutuhkan air secara teratur sepanjang hari, bukan hanya saat merasa haus.' },
          ],
        },
      },
      {
        judul: 'Misi 2 — Susun Larik Pantun',
        tipe: 'susun-larik',
        instruksi: 'Ketuk baris sesuai urutan yang benar.',
        data: {
          acak: ['Badan bugar hati pun santai', 'Jaga gizi, rutin bergerak pagi', 'Pohon kelapa tumbuh di pantai', 'Ombak berdebur sore nan sepi'],
          benar: ['Pohon kelapa tumbuh di pantai', 'Ombak berdebur sore nan sepi', 'Badan bugar hati pun santai', 'Jaga gizi, rutin bergerak pagi'],
        },
      },
      {
        judul: 'Misi 3 — Isi Rumpang Pantun',
        tipe: 'isi-rumpang',
        instruksi: 'Pilih kata yang tepat untuk melengkapi pantun (perhatikan rimanya).',
        data: {
          pantun: ['Gadis kecil menimba air sumur', 'Burung layang-layang terbang (1) ________', 'Makan bergizi dan tidur (2) ________', 'Olahraga rutin agar tubuh sehat'],
          pilihan: ['Meleset', 'Teratai', 'Melesat', 'Melepas', 'Teratur', 'Terurai', 'Melintas', 'Terampil', 'Melebar', 'Terasing', 'Melesap', 'Terbatas'],
          kunci: { 1: 'Melesat', 2: 'Teratur' },
          alasan: ['(1) Melesat — rima -at, sama dengan "sehat".', '(2) Teratur — rima -ur, sama dengan "sumur".'],
        },
      },
      {
        judul: 'Misi 4 — Perbaiki Suku Kata',
        tipe: 'perbaiki-suku-kata',
        instruksi: 'Baris ini jumlah suku katanya belum tepat (di luar 8–12). Pilih kata pengganti yang membuatnya tepat.',
        data: {
          baris: 'Tidur cukup membuat badan berenergi',
          kataTarget: 'berenergi',
          pilihan: ['Bertenaga', 'Bersemangat', 'Bugar', 'Terlindungi', 'Berkebugaran'],
          kunci: 'Bugar',
          penjelasan: '"Tidur cukup membuat badan berenergi" terdiri atas 13 suku kata. Mengganti "berenergi" dengan "Bugar" menjadi "Tidur cukup membuat badan Bugar" = 11 suku kata.',
        },
      },
    ],
    refleksi: {
      pantun: [
        'Kupu-kupu hinggap di semak lebat',
        'Ayam berkokok di depan rumah',
        'Rajin olahraga agar tubuh sehat',
        'Makan bergizi hidup pun cerah',
      ],
      kunci: { jumlahBaris: '4', sampiran: '1 dan 2', isi: '3 dan 4', sajak: 'abab', rimaBaris1: 'sehat', rimaBaris2: 'cerah', sukuBaris3: '12' },
    },
    // ANOMALI #4: deskripsi dokumen "baris terakhir berupa ajakan" dipakai;
    // baris perintah dokumen ("Buat pantun berupa pertanyaan") tampak
    // tersalin dari F7. Lihat anomali-revisi.md.
    asah: {
      tipe: 'tulis-ajakan',
      instruksi: 'Buat pantun dengan baris terakhir berupa ajakan.',
      data: { perintah: 'Buat pantun dengan baris terakhir berupa ajakan.' },
    },
  },
]

export function cariRevisi(id: string): RevisiFenomena | undefined {
  return REVISI.find(r => r.id === id)
}
