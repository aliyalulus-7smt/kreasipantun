/**
 * Konten per guru (override) — opsi A.
 *
 * Logika murni (tanpa I/O) supaya bisa diuji unit:
 * - validasiKonten: periksa isi override sebelum disimpan (API guru).
 * - gabungKonten: tempel override guru ke atas konten bawaan; tahap yang
 *   tidak di-override tetap memakai bawaan; input TIDAK pernah dimutasi.
 *
 * Bentuk konten per tahap (mengikuti struktur renderer yang sudah ada):
 * - kenali:     { judul, tipe, data } — TahapKonten data/fenomena.ts,
 *               dirender StimulusTahap (artikel/video/gambar/pilih-makanan).
 * - eksplorasi: { misi: [Misi x 4] } — bentuk data/revisi.ts,
 *               dirender MisiEksplorasi (tepat 4 misi, seperti bawaan).
 * - asah:       { tipe, instruksi, data } — AsahRevisi data/revisi.ts,
 *               dirender AsahDuaTugas.
 */
import { FENOMENA, type Fenomena, type IdFenomena } from '../../data/fenomena.ts'
import type { RevisiFenomena, MisiTipe } from '../../data/revisi.ts'

export type TahapOverride = 'kenali' | 'eksplorasi' | 'asah'
export const TAHAP_OVERRIDE: TahapOverride[] = ['kenali', 'eksplorasi', 'asah']
export const FENOMENA_IDS: IdFenomena[] = FENOMENA.map(f => f.id)

export interface HasilValidasi { ok: boolean; errors: string[] }
export interface OverrideRow { fenomena_id: string; tahap: TahapOverride; konten: any }

export function isYoutubeUrl(v: unknown): boolean {
  if (typeof v !== 'string') return false
  return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{6,}/.test(v.trim())
}

export function isHttpUrl(v: unknown): boolean {
  return typeof v === 'string' && /^https?:\/\/\S+$/.test(v.trim())
}

function teks(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0
}

function daftarTeks(v: unknown): v is string[] {
  return Array.isArray(v) && v.every(x => teks(x))
}

function tambah(errors: string[], kondisi: boolean, pesan: string) {
  if (!kondisi) errors.push(pesan)
}

/** Validasi satu soal kuis / situasi pilih-tindakan: teks + pilihan + kunci. */
function validasiSoalPilihan(data: any, kunciField: string, label: string, errors: string[]) {
  const daftar = data?.[kunciField]
  tambah(errors, Array.isArray(daftar) && daftar.length >= 1 && daftar.length <= 10,
    `${label} harus berisi 1–10 butir.`)
  if (!Array.isArray(daftar)) return
  daftar.forEach((s: any, i: number) => {
    const ke = `${label} ke-${i + 1}`
    tambah(errors, !!s && typeof s === 'object' && !Array.isArray(s), `${ke} tidak valid.`)
    if (!s || typeof s !== 'object') return
    tambah(errors, teks(s.teks), `${ke}: teks wajib diisi.`)
    tambah(errors, Array.isArray(s.pilihan) && s.pilihan.length >= 2 && s.pilihan.length <= 6 && daftarTeks(s.pilihan),
      `${ke}: pilihan harus 2–6 teks tak kosong.`)
    tambah(errors, Number.isInteger(s.kunci) && s.kunci >= 0 && Array.isArray(s.pilihan) && s.kunci < s.pilihan.length,
      `${ke}: kunci harus indeks pilihan yang valid.`)
    if (s.penjelasan !== undefined) tambah(errors, typeof s.penjelasan === 'string', `${ke}: penjelasan harus teks.`)
  })
}

function validasiMisi(m: any, idx: number, errors: string[]) {
  const label = `Misi ke-${idx + 1}`
  if (!m || typeof m !== 'object' || Array.isArray(m)) { errors.push(`${label} tidak valid.`); return }
  tambah(errors, teks(m.judul), `${label}: judul wajib diisi.`)
  const tipe = m.tipe as MisiTipe
  const TIPE_MISI: string[] = ['benar-salah', 'pilah', 'pilih-tindakan', 'kuis', 'susun-larik', 'pasang-rima', 'pasang-rima-kelompok', 'hitung-suku-kata', 'kelompok-suku-kata', 'isi-rumpang', 'perbaiki-suku-kata']
  tambah(errors, TIPE_MISI.includes(tipe), `${label}: tipe tidak dikenal.`)
  if (m.instruksi !== undefined) tambah(errors, typeof m.instruksi === 'string', `${label}: instruksi harus teks.`)
  const d = m.data
  tambah(errors, !!d && typeof d === 'object' && !Array.isArray(d), `${label}: data harus berupa objek.`)
  if (!d || typeof d !== 'object') return
  switch (tipe) {
    case 'kuis':
      validasiSoalPilihan(d, 'soal', `${label} (kuis)`, errors)
      break
    case 'pilih-tindakan':
      validasiSoalPilihan(d, 'situasi', `${label} (pilih tindakan)`, errors)
      break
    case 'benar-salah': {
      tambah(errors, Array.isArray(d.pernyataan) && d.pernyataan.length >= 1 && d.pernyataan.length <= 10,
        `${label}: pernyataan harus berisi 1–10 butir.`)
      ;(Array.isArray(d.pernyataan) ? d.pernyataan : []).forEach((s: any, i: number) => {
        tambah(errors, !!s && typeof s === 'object', `${label} pernyataan ke-${i + 1} tidak valid.`)
        if (!s || typeof s !== 'object') return
        tambah(errors, teks(s.teks), `${label} pernyataan ke-${i + 1}: teks wajib diisi.`)
        tambah(errors, typeof s.benar === 'boolean', `${label} pernyataan ke-${i + 1}: benar harus true/false.`)
      })
      break
    }
    case 'pilah': {
      tambah(errors, Array.isArray(d.kelompok) && d.kelompok.length >= 2 && daftarTeks(d.kelompok),
        `${label}: kelompok harus berisi minimal 2 nama tak kosong.`)
      tambah(errors, Array.isArray(d.item) && d.item.length >= 1,
        `${label}: item harus berisi minimal 1 butir.`)
      ;(Array.isArray(d.item) ? d.item : []).forEach((it: any, i: number) => {
        tambah(errors, teks(it?.teks), `${label} item ke-${i + 1}: teks wajib diisi.`)
        tambah(errors, Array.isArray(d.kelompok) && d.kelompok.includes(it?.kelompok),
          `${label} item ke-${i + 1}: kelompok harus salah satu kelompok yang ada.`)
      })
      break
    }
    case 'susun-larik': {
      const acakOk = Array.isArray(d.acak) && d.acak.length >= 2 && d.acak.length <= 8 && daftarTeks(d.acak)
      const benarOk = Array.isArray(d.benar) && d.benar.length >= 2 && d.benar.length <= 8 && daftarTeks(d.benar)
      tambah(errors, acakOk, `${label}: acak harus 2–8 larik tak kosong.`)
      tambah(errors, benarOk, `${label}: benar harus 2–8 larik tak kosong.`)
      if (acakOk && benarOk) {
        const sama = [...d.acak].sort().join('|') === [...d.benar].sort().join('|')
        tambah(errors, sama, `${label}: acak dan benar harus berisi larik yang sama.`)
      }
      break
    }
    case 'pasang-rima': {
      tambah(errors, Array.isArray(d.kata) && d.kata.length >= 4 && daftarTeks(d.kata),
        `${label}: kata harus berisi minimal 4 kata tak kosong.`)
      tambah(errors, Array.isArray(d.pasangan) && d.pasangan.length >= 1,
        `${label}: pasangan harus berisi minimal 1 pasangan.`)
      ;(Array.isArray(d.pasangan) ? d.pasangan : []).forEach((p: any, i: number) => {
        const ok = Array.isArray(p) && p.length === 2 && (d.kata || []).includes(p[0]) && (d.kata || []).includes(p[1]) && p[0] !== p[1]
        tambah(errors, ok, `${label} pasangan ke-${i + 1}: harus dua kata berbeda dari daftar kata.`)
      })
      break
    }
    case 'pasang-rima-kelompok': {
      tambah(errors, teks(d.utama), `${label}: kata utama wajib diisi.`)
      tambah(errors, Array.isArray(d.kelompok) && d.kelompok.length >= 1 && daftarTeks(d.kelompok),
        `${label}: kelompok harus berisi minimal 1 kata.`)
      tambah(errors, Array.isArray(d.pengecoh) && d.pengecoh.length >= 1 && daftarTeks(d.pengecoh),
        `${label}: pengecoh harus berisi minimal 1 kata.`)
      if (Array.isArray(d.kelompok) && Array.isArray(d.pengecoh)) {
        tambah(errors, !d.kelompok.some((k: string) => d.pengecoh.includes(k)),
          `${label}: kata kelompok dan pengecoh tidak boleh sama.`)
        tambah(errors, !d.kelompok.includes(d.utama) && !d.pengecoh.includes(d.utama),
          `${label}: kata utama tidak boleh ada di kelompok/pengecoh.`)
      }
      break
    }
    case 'hitung-suku-kata': {
      tambah(errors, Array.isArray(d.larik) && d.larik.length >= 1 && d.larik.length <= 10,
        `${label}: larik harus berisi 1–10 butir.`)
      ;(Array.isArray(d.larik) ? d.larik : []).forEach((l: any, i: number) => {
        tambah(errors, teks(l?.teks), `${label} larik ke-${i + 1}: teks wajib diisi.`)
        tambah(errors, Number.isInteger(l?.kunci) && l.kunci >= 1 && l.kunci <= 30,
          `${label} larik ke-${i + 1}: kunci harus jumlah suku kata (1–30).`)
      })
      break
    }
    case 'isi-rumpang': {
      tambah(errors, Array.isArray(d.pantun) && d.pantun.length >= 1 && daftarTeks(d.pantun),
        `${label}: pantun harus berisi minimal 1 larik.`)
      tambah(errors, Array.isArray(d.pilihan) && d.pilihan.length >= 2 && daftarTeks(d.pilihan),
        `${label}: pilihan harus berisi minimal 2 kata.`)
      const kunci = d.kunci
      tambah(errors, !!kunci && typeof kunci === 'object' && !Array.isArray(kunci) && Object.keys(kunci).length >= 1,
        `${label}: kunci wajib diisi.`)
      if (kunci && typeof kunci === 'object') {
        Object.values(kunci).forEach((v: any) => {
          tambah(errors, (d.pilihan || []).includes(v), `${label}: kunci "${v}" harus ada di pilihan.`)
        })
      }
      break
    }
    case 'perbaiki-suku-kata': {
      tambah(errors, teks(d.baris), `${label}: baris wajib diisi.`)
      tambah(errors, teks(d.kataTarget), `${label}: kata target wajib diisi.`)
      if (teks(d.baris) && teks(d.kataTarget)) {
        tambah(errors, d.baris.includes(d.kataTarget), `${label}: kata target harus ada di dalam baris.`)
      }
      tambah(errors, Array.isArray(d.pilihan) && d.pilihan.length >= 2 && daftarTeks(d.pilihan),
        `${label}: pilihan harus berisi minimal 2 kata.`)
      tambah(errors, (d.pilihan || []).includes(d.kunci), `${label}: kunci harus salah satu pilihan.`)
      break
    }
    case 'kelompok-suku-kata': {
      tambah(errors, Array.isArray(d.keranjang) && d.keranjang.length >= 2 && daftarTeks(d.keranjang),
        `${label}: keranjang harus berisi minimal 2 kelompok.`)
      tambah(errors, Array.isArray(d.baris) && d.baris.length >= 1,
        `${label}: baris harus berisi minimal 1 butir.`)
      ;(Array.isArray(d.baris) ? d.baris : []).forEach((b: any, i: number) => {
        tambah(errors, teks(b?.teks), `${label} baris ke-${i + 1}: teks wajib diisi.`)
        tambah(errors, Array.isArray(d.keranjang) && d.keranjang.includes(b?.kelompok),
          `${label} baris ke-${i + 1}: kelompok harus salah satu keranjang yang ada.`)
      })
      break
    }
  }
}

function validasiTambahanRima(v: any, label: string, errors: string[]) {
  if (v === undefined) return
  tambah(errors, Array.isArray(v), `${label}: tambahan rima harus berupa daftar.`)
  if (!Array.isArray(v)) return
  v.forEach((t: any, i: number) => {
    tambah(errors, teks(t?.akhiran), `${label} ke-${i + 1}: akhiran wajib diisi.`)
    tambah(errors, Array.isArray(t?.kata) && t.kata.length >= 1, `${label} ke-${i + 1}: kata wajib diisi.`)
    ;(Array.isArray(t?.kata) ? t.kata : []).forEach((k: any, j: number) => {
      tambah(errors, teks(k?.teks), `${label} ke-${i + 1} kata ke-${j + 1}: teks wajib diisi.`)
      tambah(errors, ['benda', 'sifat', 'kerja'].includes(k?.kategori),
        `${label} ke-${i + 1} kata ke-${j + 1}: kategori harus benda/sifat/kerja.`)
    })
  })
}

/**
 * Validasi isi override satu tahap. Mengembalikan { ok, errors } —
 * TIDAK melempar, supaya API bisa mengubahnya jadi 422 dengan rincian.
 */
export function validasiKonten(tahap: string, konten: any): HasilValidasi {
  const errors: string[] = []
  if (!TAHAP_OVERRIDE.includes(tahap as TahapOverride)) {
    return { ok: false, errors: [`Tahap tidak dikenal: ${String(tahap)}.`] }
  }
  if (!konten || typeof konten !== 'object' || Array.isArray(konten)) {
    return { ok: false, errors: ['Konten harus berupa objek.'] }
  }

  if (tahap === 'kenali') {
    tambah(errors, teks(konten.judul), 'Judul tahap wajib diisi.')
    const tipe = konten.tipe
    tambah(errors, ['artikel', 'video', 'gambar', 'pilih-makanan'].includes(tipe),
      'Tipe Kenali harus artikel/video/gambar/pilih-makanan.')
    const d = konten.data
    tambah(errors, !!d && typeof d === 'object' && !Array.isArray(d), 'Data Kenali harus berupa objek.')
    if (d && typeof d === 'object') {
      tambah(errors, Array.isArray(d.pertanyaan) && d.pertanyaan.length >= 1 && d.pertanyaan.length <= 10 && daftarTeks(d.pertanyaan),
        'Pertanyaan harus berisi 1–10 pertanyaan tak kosong.')
      if (tipe === 'artikel') tambah(errors, teks(d.artikel), 'Artikel wajib diisi.')
      if (tipe === 'video') {
        tambah(errors, isYoutubeUrl(d.videoUrl), 'Link video harus tautan YouTube (youtube.com/watch atau youtu.be).')
        if (d.judulVideo !== undefined) tambah(errors, teks(d.judulVideo), 'Judul video wajib diisi bila ada.')
      }
      if (tipe === 'gambar') {
        tambah(errors, isHttpUrl(d.gambarUrl) || (typeof d.gambarUrl === 'string' && d.gambarUrl.startsWith('/')),
          'Link gambar harus diawali http://, https://, atau / (file lokal aplikasi).')
        if (d.catatan !== undefined) tambah(errors, typeof d.catatan === 'string', 'Catatan gambar harus teks.')
      }
      if (tipe === 'pilih-makanan') {
        tambah(errors, Array.isArray(d.makanan) && d.makanan.length >= 1,
          'Daftar makanan harus berisi minimal 1 makanan.')
        ;(Array.isArray(d.makanan) ? d.makanan : []).forEach((m: any, i: number) => {
          tambah(errors, teks(m?.nama), `Makanan ke-${i + 1}: nama wajib diisi.`)
          tambah(errors, typeof m?.sehat === 'boolean', `Makanan ke-${i + 1}: sehat harus true/false.`)
        })
      }
    }
  }

  if (tahap === 'eksplorasi') {
    tambah(errors, Array.isArray(konten.misi) && konten.misi.length === 4,
      'Eksplorasi harus berisi tepat 4 misi.')
    if (Array.isArray(konten.misi)) konten.misi.forEach((m: any, i: number) => validasiMisi(m, i, errors))
  }

  if (tahap === 'asah') {
    tambah(errors, teks(konten.instruksi), 'Instruksi Asah wajib diisi.')
    const TIPE_ASAH = ['tulis-kata-kunci', 'lengkapi-isi', 'tulis-sampiran', 'tulis-tantangan', 'tulis-pertanyaan', 'tulis-ajakan']
    tambah(errors, TIPE_ASAH.includes(konten.tipe), 'Tipe Asah tidak dikenal.')
    const d = konten.data
    tambah(errors, !!d && typeof d === 'object' && !Array.isArray(d), 'Data Asah harus berupa objek.')
    if (d && typeof d === 'object') {
      switch (konten.tipe) {
        case 'tulis-kata-kunci':
          tambah(errors, Array.isArray(d.kataKunci) && d.kataKunci.length >= 1 && d.kataKunci.length <= 8 && daftarTeks(d.kataKunci),
            'Kata kunci harus berisi 1–8 kata tak kosong.')
          break
        case 'lengkapi-isi':
          tambah(errors, Array.isArray(d.sampiran) && d.sampiran.length >= 1 && d.sampiran.length <= 4 && daftarTeks(d.sampiran),
            'Sampiran harus berisi 1–4 larik tak kosong.')
          validasiTambahanRima(d.tambahanRima, 'Tambahan rima', errors)
          break
        case 'tulis-sampiran':
          tambah(errors, Array.isArray(d.isi) && d.isi.length >= 1 && d.isi.length <= 4 && daftarTeks(d.isi),
            'Isi harus berisi 1–4 larik tak kosong.')
          validasiTambahanRima(d.tambahanRima, 'Tambahan rima', errors)
          break
        case 'tulis-tantangan':
          tambah(errors, Array.isArray(d.tantangan) && d.tantangan.length >= 1 && d.tantangan.length <= 8 && daftarTeks(d.tantangan),
            'Tantangan harus berisi 1–8 teks tak kosong.')
          break
        case 'tulis-pertanyaan':
        case 'tulis-ajakan':
          tambah(errors, teks(d.perintah), 'Perintah wajib diisi.')
          break
      }
    }
  }

  return { ok: errors.length === 0, errors }
}

/**
 * Tempel override guru ke atas konten bawaan.
 * - kenali: ganti seluruh TahapKonten fenomena itu.
 * - eksplorasi: ganti daftar 4 misi fenomena itu.
 * - asah: ganti seluruh AsahRevisi fenomena itu.
 * Tahap/fenomena yang tidak di-override memakai bawaan.
 * Mengembalikan objek BARU (deep clone) — input tidak pernah dimutasi.
 * Override dengan fenomena_id tak dikenal diabaikan diam-diam.
 */
export function gabungKonten(
  fenomenaStatis: Fenomena[],
  revisiStatis: RevisiFenomena[],
  overrides: OverrideRow[],
): { fenomena: Fenomena[]; revisi: RevisiFenomena[] } {
  const fenomena = structuredClone(fenomenaStatis) as Fenomena[]
  const revisi = structuredClone(revisiStatis) as RevisiFenomena[]
  for (const o of overrides || []) {
    if (!o || typeof o !== 'object') continue
    if (o.tahap === 'kenali') {
      const f = fenomena.find(x => x.id === o.fenomena_id)
      if (f && o.konten && typeof o.konten === 'object') {
        f.tahap.kenali = structuredClone(o.konten)
      }
    } else if (o.tahap === 'eksplorasi') {
      const r = revisi.find(x => x.id === o.fenomena_id)
      if (r && o.konten && Array.isArray(o.konten.misi)) {
        r.misi = structuredClone(o.konten.misi) as RevisiFenomena['misi']
      }
    } else if (o.tahap === 'asah') {
      const r = revisi.find(x => x.id === o.fenomena_id)
      if (r && o.konten && typeof o.konten === 'object') {
        r.asah = structuredClone(o.konten)
      }
    }
  }
  return { fenomena, revisi }
}
