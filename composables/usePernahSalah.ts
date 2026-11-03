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
 * Disimpan di localStorage (perangkat) dan ikut terkirim dalam payload
 * outbox tahap eksplorasi, agar gerbang tetap bisa ditentukan walau
 * halaman dibuka ulang. Tanpa penanda (progres lama sebelum revisi):
 * gerbang default ke Ruang Refleksi (lencana tidak diberikan tanpa bukti
 * "tanpa pernah salah").
 */
const KUNCI = 'kp-pernah-salah'

function baca(): Record<string, boolean> {
  if (!import.meta.client) return {}
  try { return JSON.parse(localStorage.getItem(KUNCI) || '{}') } catch { return {} }
}

export function usePernahSalah() {
  function tandai(fenomenaId: string) {
    if (!import.meta.client) return
    try {
      const peta = baca()
      peta[fenomenaId] = true
      localStorage.setItem(KUNCI, JSON.stringify(peta))
    } catch {}
  }

  function pernahSalah(fenomenaId: string): boolean | null {
    const peta = baca()
    if (!(fenomenaId in peta)) return null
    return !!peta[fenomenaId]
  }

  return { tandai, pernahSalah }
}
