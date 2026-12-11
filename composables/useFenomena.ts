/**
 * Konten fenomena gabungan untuk siswa (override per guru — opsi A).
 *
 * Sumber: konten bawaan statis (data/fenomena.ts + data/revisi.ts) yang
 * ditimpa override guru siswa itu (GET /api/v1/fenomena). Bila offline
 * atau API gagal, dipakai cache localStorage terakhir; bila belum ada
 * cache, dipakai konten bawaan. Halaman tahap menunggu `siap` sebelum
 * merender komponen tahap, supaya konten tidak berganti di tengah jalan.
 */
import { FENOMENA, cariFenomena, type Fenomena } from '~/data/fenomena'
import { REVISI, cariRevisi, type RevisiFenomena } from '~/data/revisi'

const CACHE_KEY = 'kp:fenomena-merged'
const CACHE_TTL_MS = 24 * 3600 * 1000 // 1 hari (hanya untuk jalur offline)

export function useFenomena() {
  const mergedFenomena = useState<Fenomena[] | null>('kp-fenomena-merged', () => null)
  const mergedRevisi = useState<RevisiFenomena[] | null>('kp-revisi-merged', () => null)
  const siap = useState('kp-fenomena-siap', () => false)
  const memuat = useState('kp-fenomena-memuat', () => false)

  /** Daftar fenomena efektif (gabungan, atau bawaan bila belum termuat). */
  const fenomenaList = computed(() => mergedFenomena.value || FENOMENA)
  /** Daftar revisi efektif (gabungan, atau bawaan bila belum termuat). */
  const revisiList = computed(() => mergedRevisi.value || REVISI)

  const cariFenomenaMerged = (id: string) =>
    fenomenaList.value.find(f => f.id === id) || cariFenomena(id)
  const cariRevisiMerged = (id: string) =>
    revisiList.value.find(r => r.id === id) || cariRevisi(id)

  function bacaCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY)
      if (!raw) return
      const c = JSON.parse(raw)
      if (c && Date.now() - Number(c.waktu || 0) < CACHE_TTL_MS
        && Array.isArray(c.fenomena) && Array.isArray(c.revisi)) {
        mergedFenomena.value = c.fenomena
        mergedRevisi.value = c.revisi
      }
    } catch { /* cache rusak -> abaikan, pakai bawaan */ }
  }

  function tulisCache(fenomena: Fenomena[], revisi: RevisiFenomena[]) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ waktu: Date.now(), fenomena, revisi }))
    } catch { /* penyimpanan penuh -> abaikan */ }
  }

  /** Muat konten gabungan (sekali per sesi). Aman dipanggil berulang. */
  async function muat() {
    if (siap.value || memuat.value) return
    if (!import.meta.client) { siap.value = true; return }
    memuat.value = true
    try {
      bacaCache()
      if (navigator.onLine) {
        const r = await $fetch<{ data: { fenomena: Fenomena[]; revisi: RevisiFenomena[] } }>('/api/v1/fenomena')
        if (Array.isArray(r?.data?.fenomena) && Array.isArray(r?.data?.revisi)) {
          mergedFenomena.value = r.data.fenomena
          mergedRevisi.value = r.data.revisi
          tulisCache(r.data.fenomena, r.data.revisi)
        }
      }
    } catch { /* offline / API gagal -> cache atau bawaan */ }
    finally { memuat.value = false; siap.value = true }
  }

  return { fenomenaList, revisiList, cariFenomenaMerged, cariRevisiMerged, siap, muat }
}
