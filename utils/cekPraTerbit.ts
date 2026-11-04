/**
 * Cek Pra-Terbit (Tahap 3): memvalidasi judul buatan guru SEBELUM terbit.
 * Tombol Terbit DIBLOKIR bila ada error. Aturan dari dokumen konsep §7 +
 * prototipe + brief tugas:
 * - judul tanpa nama / tanpa fenomena → error
 * - fenomena tanpa tahap → error
 * - tahap tanpa soal/aktivitas, soal tanpa kunci, pasangan rima
 *   kosong/duplikat → error
 * - pantun contoh tidak valid (cekPantunBenar yang sama dengan Asah) → error
 * - lencana tanpa nama → error (nama wajib diisi, §13)
 * Fenomena yang diarsipkan tidak ikut dicek (bukan bagian judul aktif).
 * CATATAN: cek ini juga menemukan bahwa 5 pantun contoh Paket Bawaan
 * tidak lolos cekPantunBenar (anomali #9, docs/rombak/anomali-revisi.md) —
 * salinan Paket Bawaan baru bisa terbit setelah pantun itu diperbaiki.
 */
import { cekPantunBenar } from '~/utils/validatePantun'
import type { JudulGuru, FenomenaGuru, TahapGuru } from '~/data/judulGuru'

export interface TemuanPraTerbit {
  lokasi: string
  pesan: string
}

export interface HasilPraTerbit {
  error: TemuanPraTerbit[]
  peringatan: TemuanPraTerbit[]
  bisaTerbit: boolean
}

const kosong = (v: any) => typeof v !== 'string' || !v.trim()
const daftarBersih = (v: any): string[] => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()) : []

function cekPantun(lokasi: string, baris: string[], out: TemuanPraTerbit[]) {
  if (baris.length !== 4 || baris.some(b => kosong(b))) {
    out.push({ lokasi, pesan: 'Pantun contoh harus 4 baris terisi.' })
    return
  }
  const c = cekPantunBenar(baris)
  if (!c.valid) {
    const sebab: string[] = []
    if (!c.sukuOk) sebab.push(`jumlah suku kata per baris ${c.suku.join('/')} (harus 8–12)`)
    if (!c.sajakOk) sebab.push(`sajak akhir ${c.akhir.join('/')} bukan a-b-a-b menurut penghitung bunyi akhir`)
    out.push({ lokasi, pesan: `Pantun contoh tidak valid: ${sebab.join('; ')}.` })
  }
}

/** Validasi isi satu tahap menurut template-nya. `lokasi` = "Fenomena › Tahap". */
export function cekTahap(t: TahapGuru, lokasi: string, out: TemuanPraTerbit[]) {
  const d: any = t.data || {}
  const err = (pesan: string) => out.push({ lokasi, pesan })
  switch (t.template) {
    case 'artikel':
      if (kosong(d.teks)) err('Artikel belum ada teksnya.')
      if (!daftarBersih(d.pertanyaan).length) err('Artikel belum ada pertanyaan pemantik.')
      break
    case 'video':
      if (kosong(d.url)) err('Video belum ada tautannya.')
      if (!daftarBersih(d.pertanyaan).length) err('Video belum ada pertanyaan pemantik.')
      break
    case 'gambar':
      if (kosong(d.url)) err('Gambar belum ada tautannya.')
      if (!daftarBersih(d.pertanyaan).length) err('Gambar belum ada pertanyaan pemantik.')
      break
    case 'bebas':
      if (kosong(d.teks)) err('Materi bebas belum ada teksnya.')
      break
    case 'pilah': {
      const k = daftarBersih(d.kelompok)
      if (k.length < 2) err('Pilah butuh 2 nama kelompok terisi.')
      else if (k[0] === k[1]) err('Dua nama kelompok pilah tidak boleh sama.')
      const item = Array.isArray(d.item) ? d.item : []
      if (!item.length) err('Pilah belum ada item.')
      item.forEach((it: any, i: number) => {
        if (kosong(it?.teks)) err(`Item pilah ke-${i + 1} kosong.`)
        else if (k.length >= 2 && !k.includes(it.kelompok)) err(`Item pilah "${it.teks}" kelompoknya tidak sesuai nama kelompok.`)
      })
      break
    }
    case 'benarSalah': {
      const item = Array.isArray(d.item) ? d.item : []
      if (!item.length) err('Benar–Salah belum ada pernyataan.')
      item.forEach((it: any, i: number) => { if (kosong(it?.teks)) err(`Pernyataan Benar–Salah ke-${i + 1} kosong.`) })
      break
    }
    case 'kuis': {
      const soal = Array.isArray(d.soal) ? d.soal : []
      if (!soal.length) err('Kuis belum ada soal.')
      soal.forEach((s: any, i: number) => {
        if (kosong(s?.teks)) err(`Soal kuis ke-${i + 1} kosong.`)
        const pil = daftarBersih(s?.pilihan)
        if (pil.length < 2) err(`Soal kuis ke-${i + 1} butuh minimal 2 pilihan terisi.`)
        else if (typeof s?.kunci !== 'number' || s.kunci < 0 || s.kunci >= s.pilihan.length) err(`Soal kuis ke-${i + 1} kuncinya tidak valid (tanpa kunci).`)
      })
      break
    }
    case 'susun': {
      const acak = daftarBersih(d.acak)
      const benar = daftarBersih(d.benar)
      if (acak.length !== 4) err('Susun larik butuh 4 baris acak terisi.')
      if (benar.length !== 4) err('Susun larik butuh 4 baris urutan benar terisi.')
      else {
        if (new Set(benar).size !== 4) err('Urutan benar susun larik harus 4 baris berbeda.')
        if (acak.length === 4 && [...acak].sort().join('|') !== [...benar].sort().join('|')) err('Baris acak dan urutan benar susun larik harus berisi baris yang sama.')
        if (benar.length === 4) cekPantun(lokasi, benar, out)
      }
      break
    }
    case 'pasangRima': {
      const pas = Array.isArray(d.pasangan) ? d.pasangan : []
      if (!pas.length) err('Pasang rima belum ada pasangan.')
      const semua: string[] = []
      const duplikat = new Set<string>()
      pas.forEach((p: any, i: number) => {
        if (!Array.isArray(p) || kosong(p[0]) || kosong(p[1])) { err(`Pasangan rima ke-${i + 1} kosong.`); return }
        const kunci = `${p[0].trim().toLowerCase()}|${p[1].trim().toLowerCase()}`
        if (duplikat.has(kunci)) err(`Pasangan rima "${p[0]}–${p[1]}" duplikat.`)
        duplikat.add(kunci)
        semua.push(p[0].trim().toLowerCase(), p[1].trim().toLowerCase())
      })
      if (new Set(semua).size !== semua.length) err('Satu kata dipakai lebih dari sekali di pasangan rima (ambigu).')
      break
    }
    case 'pasangKelompok': {
      if (kosong(d.utama)) err('Pasang rima berkelompok belum ada kata utama.')
      const kel = daftarBersih(d.kelompok)
      if (!kel.length) err('Pasang rima berkelompok belum ada kelompok rima.')
      if (new Set(kel).size !== kel.length) err('Kelompok rima ada yang duplikat.')
      if (!kosong(d.utama) && kel.includes(d.utama.trim())) err('Kata utama tidak boleh masuk kelompok rimanya sendiri.')
      ;(Array.isArray(d.pengecoh) ? d.pengecoh : []).forEach((p: any, i: number) => { if (typeof p === 'string' && p.trim() && kel.includes(p.trim())) err(`Pengecoh "${p}" masuk kelompok rima.`) })
      break
    }
    case 'hitungSuku': {
      const larik = Array.isArray(d.larik) ? d.larik : []
      if (!larik.length) err('Hitung suku kata belum ada baris.')
      larik.forEach((l: any, i: number) => {
        if (kosong(l?.teks)) err(`Baris hitung suku kata ke-${i + 1} kosong.`)
        if (typeof l?.kunci !== 'number' || l.kunci < 0) err(`Baris hitung suku kata ke-${i + 1} kuncinya belum diisi.`)
      })
      break
    }
    case 'kelompokSuku': {
      const ker = daftarBersih(d.keranjang)
      if (ker.length < 2) err('Kelompokkan suku kata butuh minimal 2 keranjang terisi.')
      if (new Set(ker).size !== ker.length) err('Nama keranjang suku kata ada yang duplikat.')
      const baris = Array.isArray(d.baris) ? d.baris : []
      if (!baris.length) err('Kelompokkan suku kata belum ada baris.')
      baris.forEach((b: any, i: number) => {
        if (kosong(b?.teks)) err(`Baris kelompok suku kata ke-${i + 1} kosong.`)
        else if (ker.length >= 2 && !ker.includes(b.kelompok)) err(`Baris "${b.teks}" keranjangnya tidak sesuai nama keranjang.`)
      })
      break
    }
    case 'perbaikiSuku': {
      if (kosong(d.baris)) err('Perbaiki suku kata belum ada barisnya.')
      if (kosong(d.kataTarget)) err('Perbaiki suku kata belum ada kata target.')
      else if (!kosong(d.baris) && !d.baris.includes(d.kataTarget)) err(`Kata target "${d.kataTarget}" tidak ada di dalam baris.`)
      const pil = daftarBersih(d.pilihan)
      if (pil.length < 2) err('Perbaiki suku kata butuh minimal 2 pilihan kata pengganti.')
      else if (kosong(d.kunci) || !pil.includes(d.kunci)) err('Perbaiki suku kata kuncinya tidak ada di pilihan.')
      break
    }
    case 'isiRumpang': {
      const pantun = Array.isArray(d.pantun) ? d.pantun : []
      if (pantun.length !== 4 || pantun.some((b: any) => kosong(b))) err('Isi rumpang butuh pantun 4 baris terisi.')
      const pil = daftarBersih(d.pilihan)
      if (pil.length < 2) err('Isi rumpang butuh minimal 2 pilihan kata.')
      const k1 = d.kunci?.[1] ?? d.kunci?.['1']
      const k2 = d.kunci?.[2] ?? d.kunci?.['2']
      if (kosong(k1) || !pil.includes(k1)) err('Isi rumpang kunci (1) tidak ada di pilihan.')
      if (kosong(k2) || !pil.includes(k2)) err('Isi rumpang kunci (2) tidak ada di pilihan.')
      if (pantun.length === 4 && !pantun.some((b: any) => kosong(b)) && !kosong(k1) && !kosong(k2)) {
        const terisi = pantun.map((b: string) => b.replace(/\(1\)\s*_+/, k1).replace(/\(2\)\s*_+/, k2))
        if (terisi.join('') === pantun.join('')) err('Pantun isi rumpang tidak memuat penanda (1) ________ / (2) ________.')
        else cekPantun(lokasi, terisi, out)
      }
      break
    }
    case 'tulis':
      if (kosong(d.instruksi)) err('Tulis belum ada instruksinya.')
      cekTulis(d, lokasi, out)
      break
    case 'refleksiApresiasi': {
      const pantun = Array.isArray(d.pantun) ? d.pantun : []
      if (pantun.length === 4 && !pantun.some((b: any) => kosong(b))) cekPantun(lokasi, pantun, out)
      else err('Refleksi/Apresiasi butuh pantun 4 baris terisi.')
      const kunci = d.kunci || {}
      const wajib = ['jumlahBaris', 'sampiran', 'isi', 'sajak', 'rimaBaris1', 'rimaBaris2', 'sukuBaris3']
      wajib.forEach(k => { if (kosong(kunci[k])) err(`Refleksi/Apresiasi kunci "${k}" belum diisi.`) })
      break
    }
    case 'evaluasi': {
      if (!daftarBersih(d.struktur).length) err('Evaluasi belum ada pernyataan struktur/kaidah.')
      if (!daftarBersih(d.kreativitas).length) err('Evaluasi belum ada pernyataan kreativitas.')
      break
    }
    case 'eksplorasi4': {
      const misi = Array.isArray(d.misi) ? d.misi : []
      if (misi.length !== 4) err(`Eksplorasi harus tepat 4 misi (saat ini ${misi.length}).`)
      misi.forEach((m: any, i: number) => {
        cekTahap({ id: '', nama: m?.nama || `Misi ${i + 1}`, template: m?.template || '', label5E: '', syarat: 'semua', umpan: 'langsung', bolehUlang: true, data: m?.data || {} }, `${lokasi} › ${m?.nama || `Misi ${i + 1}`}`, out)
      })
      break
    }
    case 'tulis2': {
      const tugas = Array.isArray(d.tugas) ? d.tugas : []
      if (tugas.length !== 2) err(`Asah harus tepat 2 tugas (saat ini ${tugas.length}).`)
      tugas.forEach((tg: any, i: number) => {
        if (kosong(tg?.instruksi)) err(`Tugas Asah ke-${i + 1} belum ada instruksinya.`)
        cekTulis(tg || {}, `${lokasi} › Tugas ${i + 1}`, out)
      })
      break
    }
    case 'pilihMakanan': {
      const m = Array.isArray(d.makanan) ? d.makanan : []
      if (!m.length) err('Pilih makanan belum ada daftar makanan.')
      else if (!m.some((x: any) => x?.sehat)) err('Pilih makanan belum ada makanan sehat.')
      m.forEach((x: any, i: number) => { if (kosong(x?.nama)) err(`Makanan ke-${i + 1} namanya kosong.`) })
      break
    }
    default:
      err(`Template "${t.template}" tidak dikenali.`)
  }
}

/** Validasi isi tugas tulis menurut mode-nya (dipakai template 'tulis' & 'tulis2'). */
function cekTulis(d: any, lokasi: string, out: TemuanPraTerbit[]) {
  const err = (pesan: string) => out.push({ lokasi, pesan })
  const mode = d.mode || 'bebas'
  if (mode === 'kataKunci' && !daftarBersih(d.kataKunci).length) err('Tulis butuh minimal 1 kata kunci.')
  if (mode === 'sampiran' && daftarBersih(d.sampiran).length < 2) err('Tulis (sampiran disediakan) butuh 2 baris sampiran.')
  if (mode === 'isi' && daftarBersih(d.isi).length < 2) err('Tulis (isi disediakan) butuh 2 baris isi.')
  if (mode === 'tantangan' && !daftarBersih(d.tantangan).length) err('Tulis (tantangan) butuh minimal 1 tantangan.')
}

export function cekPraTerbit(j: JudulGuru): HasilPraTerbit {
  const error: TemuanPraTerbit[] = []
  const peringatan: TemuanPraTerbit[] = []
  if (kosong(j.nama)) error.push({ lokasi: 'Judul', pesan: 'Nama judul belum diisi.' })
  if (kosong(j.deskripsi)) peringatan.push({ lokasi: 'Judul', pesan: 'Deskripsi judul masih kosong (tidak memblokir terbit).' })
  const fens = j.fenomena.filter(f => !f.arsip)
  if (!fens.length) error.push({ lokasi: 'Judul', pesan: 'Judul belum punya fenomena aktif.' })
  fens.forEach((f: FenomenaGuru) => {
    const lok = f.nama || 'Fenomena'
    if (kosong(f.lencana?.nama)) error.push({ lokasi: lok, pesan: 'Nama lencana fenomena wajib diisi.' })
    if (!f.tahap.length) { error.push({ lokasi: lok, pesan: 'Fenomena belum punya tahap.' }); return }
    f.tahap.forEach((t: TahapGuru) => cekTahap(t, `${lok} › ${t.nama || t.template}`, error))
  })
  return { error, peringatan, bisaTerbit: error.length === 0 }
}
