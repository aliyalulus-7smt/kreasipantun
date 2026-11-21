/**
 * Penanda "pernah salah" di Eksplorasi — penentu gerbang Ekspresikan
 * (dokumen revisi): pernah salah → Ruang Refleksi; tanpa pernah salah
 * sama sekali → Ruang Apresiasi (lencana).
 *
 * Definisi yang dipakai (anomali #6): "pernah salah" = pernah ada
 * pemeriksaan/penyelesaian misi yang hasilnya belum semua benar —
 * yaitu tombol Periksa yang menemukan jawaban salah, atau penyelesaian
 * pilah/kelompok dengan penempatan yang belum semua benar. Jawaban yang
 * diperbaiki SEBELUM ditekan Periksa tidak dihitung salah.
 *
 * Disimpan di localStorage dan ikut terkirim dalam payload outbox tahap
 * eksplorasi, agar gerbang tetap bisa ditentukan walau halaman dibuka
 * ulang. Tanpa penanda (progres lama sebelum revisi): gerbang default
 * ke Ruang Refleksi (lencana tidak diberikan tanpa bukti "tanpa pernah
 * salah").
 *
 * PER-SISWA (perbaikan 18 Nov 2026, DIAKTIFKAN 20 Nov 2026): penanda
 * disimpan per siswa yang sedang login (`kp-pernah-salah:<siswaId>`),
 * bukan satu kunci untuk semua orang di perangkat itu. Sebelumnya satu
 * HP yang dipakai bergantian membuat siswa B mewarisi penanda siswa A
 * — B yang sebenarnya sempurna tetap jatuh ke Ruang Refleksi.
 * `siswaId` dibaca dari sesi tersimpan (`kreasi-pantun-sesi-v1`); tanpa
 * sesi (tamu/demo) perilakunya tetap seperti dulu, satu kunci
 * `kp-pernah-salah`.
 *
 * AKAR MASALAH 20 Nov 2026: `siswaId` di useSession TIDAK PERNAH diisi
 * oleh alur apa pun (hanya di-restore dari simpanan yang selalu kosong),
 * sehingga perbaikan per-siswa di atas tidak pernah aktif — semua siswa
 * tetap memakai kunci bersama. useAuth kini menjembatani id siswa v2 ke
 * useSession setiap kali identitas diketahui (me/login/daftar).
 *
 * TIDAK ADA ADOPSI dari kunci lama (dihapus 20 Nov 2026): peta lama
 * milik bersama perangkat dan tidak bisa diatribusikan ke siswa yang
 * login — mengadopsinya membuat siswa baru mewarisi penanda siswa lain
 * (mis. F4=true dari tes sebelumnya). Siswa dengan sesi mulai dari peta
 * kosong; tanpa sesi, kunci lama tetap dipakai.
 */
const KUNCI = 'kp-pernah-salah'
const KUNCI_SESI = 'kreasi-pantun-sesi-v1'

/** Id siswa yang sedang login, dibaca dari sesi tersimpan. '' bila tidak ada sesi. */
function idSiswa(): string {
  if (!import.meta.client) return ''
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI_SESI) || 'null')
    return typeof d?.siswaId === 'string' ? d.siswaId : ''
  } catch { return '' }
}

/** Kunci penyimpanan untuk siswa saat ini (atau kunci lama bila tanpa sesi). */
function kunci(): string {
  const id = idSiswa()
  return id ? `${KUNCI}:${id}` : KUNCI
}

function baca(): Record<string, boolean> {
  if (!import.meta.client) return {}
  try {
    const k = kunci()
    const raw = localStorage.getItem(k)
    if (raw !== null) return JSON.parse(raw)
    // TIDAK ada adopsi dari kunci lama (lihat komentar di atas): peta
    // lama milik bersama perangkat, bukan milik siswa yang login.
    return {}
  } catch { return {} }
}

function tulis(peta: Record<string, boolean>) {
  if (!import.meta.client) return
  try { localStorage.setItem(kunci(), JSON.stringify(peta)) } catch {}
}

export function usePernahSalah() {
  function tandai(fenomenaId: string) {
    const peta = baca()
    peta[fenomenaId] = true
    tulis(peta)
  }

  /**
   * Tetapkan penanda ke nilai tertentu. Dipakai saat Eksplorasi disimpan:
   * bila siswa tidak pernah salah, penanda ditulis `false` agar gerbang
   * Ekspresikan bisa ke Ruang Apresiasi (lencana). Tanpa ini penanda
   * hanya pernah `true`/kosong, sehingga lencana tidak pernah keluar.
   */
  function tetapkan(fenomenaId: string, nilai: boolean) {
    const peta = baca()
    peta[fenomenaId] = nilai
    tulis(peta)
  }

  function pernahSalah(fenomenaId: string): boolean | null {
    const peta = baca()
    if (!(fenomenaId in peta)) return null
    return !!peta[fenomenaId]
  }

  return { tandai, tetapkan, pernahSalah }
}
