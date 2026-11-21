/**
 * Lencana yang didapat siswa — ditampilkan di Galeri Karya (bersama karya
 * pantun) dan di Rapor (tahap Evaluasi). Disimpan di localStorage
 * (perangkat) dan ikut terkirim dalam payload outbox tahap ekspresikan,
 * agar tidak hilang saat halaman dibuka ulang.
 */
import { ref } from 'vue'
import { cariLencana } from '~/data/lencana'

const KUNCI = 'kp-lencana'

/**
 * Fallback server untuk lencana (GET /api/v1/progress/lencana).
 * Diambil sekali per sesi, dibagikan antar komponen lewat ref modul ini;
 * gagal (endpoint belum ada / offline / tabel belum ada) = daftar kosong
 * dan TIDAK memblokir render — jalur localStorage tetap jalan.
 */
const serverFenomena = ref<string[] | null>(null)
let serverPromise: Promise<string[]> | null = null

export function useLencanaServer() {
  async function muat(): Promise<string[]> {
    if (serverFenomena.value !== null) return serverFenomena.value
    if (!serverPromise) {
      serverPromise = $fetch<{ data: { fenomenaIds: string[] } }>('/api/v1/progress/lencana')
        .then(r => (r?.data?.fenomenaIds || []).filter(Boolean))
        .catch(() => [])
        .then((list) => { serverFenomena.value = list; return list })
    }
    return serverPromise
  }
  return { serverFenomena, muat }
}

export interface LencanaDidapat {
  fenomenaId: string
  nama: string
  waktu: number
}

function baca(): LencanaDidapat[] {
  if (!import.meta.client) return []
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) || '[]')
    return Array.isArray(v) ? v : []
  } catch { return [] }
}

export function useLencana() {
  function daftar(): LencanaDidapat[] {
    return baca()
  }

  function punya(fenomenaId: string): boolean {
    return baca().some(l => l.fenomenaId === fenomenaId)
  }

  /** Beri lencana fenomena bila belum dimiliki; kembalikan true bila baru diberi. */
  function beri(fenomenaId: string): boolean {
    if (!import.meta.client) return false
    const l = cariLencana(fenomenaId)
    if (!l) return false
    const d = baca()
    if (d.some(x => x.fenomenaId === fenomenaId)) return false
    d.push({ fenomenaId, nama: l.nama, waktu: Date.now() })
    try { localStorage.setItem(KUNCI, JSON.stringify(d)) } catch {}
    return true
  }

  return { daftar, punya, beri }
}
