/**
 * Peta tampilan per fenomena (kelas Tailwind statis agar terbaca JIT).
 * Dipakai kartu fenomena, kartu lanjutkan, dan item aktivitas.
 */
export const GAYA_FENOMENA: Record<string, { tile: string; bar: string; badge: string; teks: string }> = {
  sky: { tile: 'from-sky-100 to-sky-200', bar: 'bg-sky-400', badge: 'bg-sky-100 text-sky-700', teks: 'text-sky-600' },
  emerald: { tile: 'from-emerald-100 to-emerald-200', bar: 'bg-emerald-400', badge: 'bg-emerald-100 text-emerald-700', teks: 'text-emerald-600' },
  amber: { tile: 'from-amber-100 to-amber-200', bar: 'bg-amber-400', badge: 'bg-amber-100 text-amber-700', teks: 'text-amber-600' },
  rose: { tile: 'from-rose-100 to-rose-200', bar: 'bg-rose-400', badge: 'bg-rose-100 text-rose-700', teks: 'text-rose-600' },
  violet: { tile: 'from-violet-100 to-violet-200', bar: 'bg-violet-400', badge: 'bg-violet-100 text-violet-700', teks: 'text-violet-600' },
  orange: { tile: 'from-orange-100 to-orange-200', bar: 'bg-orange-400', badge: 'bg-orange-100 text-orange-700', teks: 'text-orange-600' },
  pink: { tile: 'from-pink-100 to-pink-200', bar: 'bg-pink-400', badge: 'bg-pink-100 text-pink-700', teks: 'text-pink-600' },
  lime: { tile: 'from-lime-100 to-lime-200', bar: 'bg-lime-500', badge: 'bg-lime-100 text-lime-700', teks: 'text-lime-600' },
}

export const GAYA_DEFAULT = GAYA_FENOMENA.emerald

/** Warna identitas fenomena (hex) — selaras token Stitch "Colorful Clean". */
export const HEX_FENOMENA: Record<string, string> = {
  sky: '#38BDF8',
  emerald: '#34D399',
  amber: '#FBBF24',
  rose: '#FB7185',
  violet: '#A78BFA',
  orange: '#FB923C',
  pink: '#F472B6',
  lime: '#A3E635',
}

/** Warna identitas per tahap (hex + kelas Tailwind statis). */
export const WARNA_TAHAP: Record<string, { hex: string; bg: string; bgSoft: string; teks: string; badge: string }> = {
  kenali: { hex: '#0EA5E9', bg: 'bg-sky-500', bgSoft: 'bg-sky-100', teks: 'text-sky-600', badge: 'bg-sky-100 text-sky-700' },
  eksplorasi: { hex: '#14B8A6', bg: 'bg-teal-500', bgSoft: 'bg-teal-100', teks: 'text-teal-600', badge: 'bg-teal-100 text-teal-700' },
  ekspresikan: { hex: '#8B5CF6', bg: 'bg-violet-500', bgSoft: 'bg-violet-100', teks: 'text-violet-600', badge: 'bg-violet-100 text-violet-700' },
  asah: { hex: '#F59E0B', bg: 'bg-amber-500', bgSoft: 'bg-amber-100', teks: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
  evaluasi: { hex: '#10B981', bg: 'bg-emerald-500', bgSoft: 'bg-emerald-100', teks: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
}

export const WARNA_TAHAP_DEFAULT = WARNA_TAHAP.kenali

/** Ikon per tahap untuk daftar aktivitas. */
export const IKON_TAHAP: Record<string, string> = {
  kenali: '🔍',
  eksplorasi: '🧭',
  ekspresikan: '💡',
  asah: '✏️',
  evaluasi: '⭐',
}

/**
 * Gaya per misi Eksplorasi (indeks 0–3, konsisten di semua fenomena).
 * Satu warna + satu emoji per misi; semua kelas Tailwind tertulis lengkap
 * sebagai string statis agar terbaca JIT (jangan dirangkai dinamis).
 * - Misi 1 🔎 sky (mengamati), Misi 2 🧩 amber (memilah),
 *   Misi 3 🎯 violet (membidik), Misi 4 🏆 emerald (menang).
 */
export interface GayaMisi {
  emoji: string
  /** Pil misi aktif di navigasi. */
  aktif: string
  /** Pil misi yang sudah selesai di navigasi. */
  selesai: string
  /** Hover border untuk pil/tombol yang bisa dibuka. */
  hoverBorder: string
  /** Keadaan terpilih (jawaban/wadah/kelompok yang dipilih). */
  dipilih: string
  /** Strip aksen di atas kartu soal. */
  bar: string
  /** Lencana kecil (nomor soal / "Misi N dari 4"). */
  badge: string
  /** Teks aksen. */
  teks: string
  /** Lingkaran emoji di kartu judul. */
  cincin: string
}

export const GAYA_MISI: GayaMisi[] = [
  {
    emoji: '🔎', aktif: '!bg-sky-600 !text-white !border-sky-600',
    selesai: '!bg-sky-100 !border-sky-400 text-sky-700', hoverBorder: 'hover:border-sky-300',
    dipilih: '!bg-sky-100 !border-sky-400', bar: 'bg-sky-400', badge: 'bg-sky-100 text-sky-700', teks: 'text-sky-600', cincin: 'bg-sky-500 text-white',
  },
  {
    emoji: '🧩', aktif: '!bg-amber-500 !text-white !border-amber-500',
    selesai: '!bg-amber-100 !border-amber-400 text-amber-700', hoverBorder: 'hover:border-amber-300',
    dipilih: '!bg-amber-100 !border-amber-400', bar: 'bg-amber-400', badge: 'bg-amber-100 text-amber-700', teks: 'text-amber-600', cincin: 'bg-amber-500 text-white',
  },
  {
    emoji: '🎯', aktif: '!bg-violet-600 !text-white !border-violet-600',
    selesai: '!bg-violet-100 !border-violet-400 text-violet-700', hoverBorder: 'hover:border-violet-300',
    dipilih: '!bg-violet-100 !border-violet-400', bar: 'bg-violet-400', badge: 'bg-violet-100 text-violet-700', teks: 'text-violet-600', cincin: 'bg-violet-500 text-white',
  },
  {
    emoji: '🏆', aktif: '!bg-emerald-600 !text-white !border-emerald-600',
    selesai: '!bg-emerald-100 !border-emerald-400 text-emerald-700', hoverBorder: 'hover:border-emerald-300',
    dipilih: '!bg-emerald-100 !border-emerald-400', bar: 'bg-emerald-400', badge: 'bg-emerald-100 text-emerald-700', teks: 'text-emerald-600', cincin: 'bg-emerald-500 text-white',
  },
]

/** Format waktu ramah: "Hari ini, 09.41" / "Kemarin, 16.05" / "12 Okt 2026, 10.12". */
export function waktuRamah(ms: number): string {
  const d = new Date(ms)
  const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
  const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0)
  const kemarin = new Date(hariIni); kemarin.setDate(kemarin.getDate() - 1)
  const tgl = new Date(d); tgl.setHours(0, 0, 0, 0)
  if (tgl.getTime() === hariIni.getTime()) return `Hari ini, ${jam}`
  if (tgl.getTime() === kemarin.getTime()) return `Kemarin, ${jam}`
  return `${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}, ${jam}`
}
