/**
 * Paket Bawaan (Tahap 3): konten hasil Tahap 1+2 dalam model JudulGuru.
 * Paket ini HANYA bisa disalin guru lalu diedit — tidak bisa diedit
 * langsung (aturan rombak). Salinan mendapat id + pemilik baru dan
 * status 'draf'; kontennya di-deep-copy.
 *
 * Pemetaan dari model v2/revisi ke model guru (dicatat di docs/rombak/tahap-3.md):
 * - Kenali: artikel/video/gambar dipetakan 1:1; pilih-makanan → template
 *   kontainer 'pilihMakanan' (tidak ada di pemilih template).
 * - Eksplorasi: kontainer 'eksplorasi4' berisi 4 misi; 'pilih-tindakan'
 *   dipetakan ke template 'kuis' (situasi → soal, penjelasan → pembahasan)
 *   karena katalog prototipe tidak punya pilih-tindakan.
 * - Ekspresikan: template 'refleksiApresiasi' (pantun + kunci revisi).
 * - Asah: kontainer 'tulis2' berisi 2 tugas (tugas spesifik revisi +
 *   tulis pantun berdasarkan tahap Kenali); mode tulis diturunkan dari
 *   data (sampiran disediakan → 'sampiran', isi disediakan → 'isi').
 * - Evaluasi: template 'evaluasi' (REFLEKSI_DIRI 5 struktur + 5 kreativitas).
 * - Suplemen: teks gabungan 8 bagian SUPLEMEN disimpan di judul.suplemen
 *   (ditampilkan di cabang Ekspresikan + Galeri).
 */
import { FENOMENA } from '~/data/fenomena'
import { REVISI, REFLEKSI_DIRI, TIPS_ASAH } from '~/data/revisi'
import { LENCANA } from '~/data/lencana'
import { SUPLEMEN } from '~/data/suplemen'
import type { JudulGuru, FenomenaGuru, TahapGuru } from '~/data/judulGuru'

export const ID_PAKET_BAWAAN = 'bawaan'

function kenaliKeTahap(f: (typeof FENOMENA)[number]): TahapGuru {
  const k: any = f.tahap.kenali
  const base = { id: `bawaan-${f.id}-k`, nama: 'Kenali Fenomena', label5E: 'Kenali (Engage)', syarat: 'baca' as const, umpan: 'langsung' as const, bolehUlang: true }
  if (k.tipe === 'artikel') return { ...base, template: 'artikel', data: { teks: k.data.artikel || '', pertanyaan: k.data.pertanyaan || [] } }
  if (k.tipe === 'video') return { ...base, template: 'video', data: { url: k.data.videoUrl || k.data.url || '', pertanyaan: k.data.pertanyaan || [] } }
  if (k.tipe === 'gambar') return { ...base, template: 'gambar', data: { url: k.data.gambarUrl || k.data.url || '', pertanyaan: k.data.pertanyaan || [] } }
  return { ...base, template: 'pilihMakanan', data: { makanan: k.data.makanan || [], pertanyaan: k.data.pertanyaan || [] } }
}

function misiKeTemplate(tipe: string): string {
  const peta: Record<string, string> = {
    'benar-salah': 'benarSalah',
    pilah: 'pilah',
    'pilih-tindakan': 'kuis',
    kuis: 'kuis',
    'susun-larik': 'susun',
    'pasang-rima': 'pasangRima',
    'pasang-rima-kelompok': 'pasangKelompok',
    'hitung-suku-kata': 'hitungSuku',
    'kelompok-suku-kata': 'kelompokSuku',
    'isi-rumpang': 'isiRumpang',
    'perbaiki-suku-kata': 'perbaikiSuku',
  }
  return peta[tipe] || tipe
}

function misiKeData(m: any): Record<string, any> {
  if (m.tipe === 'pilih-tindakan') {
    return { soal: (m.data.situasi || []).map((s: any) => ({ teks: s.teks, pilihan: s.pilihan, kunci: s.kunci, pembahasan: s.penjelasan || '' })) }
  }
  if (m.tipe === 'benar-salah') {
    // Revisi memakai {pernyataan, penjelasan}; model guru memakai {item, pembahasan}.
    return { item: (m.data.pernyataan || []).map((s: any) => ({ teks: s.teks, benar: s.benar, pembahasan: s.penjelasan || '' })) }
  }
  return JSON.parse(JSON.stringify(m.data || {}))
}

function asahKeMode(tipe: string, data: any): string {
  if (tipe === 'tulis-pertanyaan') return 'pertanyaan'
  if (tipe === 'tulis-ajakan') return 'ajakan'
  if (tipe === 'tulis-tantangan') return 'tantangan'
  if (Array.isArray(data.sampiran) && data.sampiran.length) return 'sampiran'
  if (Array.isArray(data.isi) && data.isi.length) return 'isi'
  if (Array.isArray(data.kataKunci) && data.kataKunci.length) return 'kataKunci'
  return 'bebas'
}

export function paketBawaan(): JudulGuru {
  const fenomena: FenomenaGuru[] = FENOMENA.map((f) => {
    const r: any = REVISI.find(x => x.id === f.id)
    const l = LENCANA.find(x => x.fenomenaId === f.id)
    const kenali = kenaliKeTahap(f)
    const eksplorasi: TahapGuru = {
      id: `bawaan-${f.id}-e`, nama: 'Eksplorasi Fenomena', template: 'eksplorasi4', label5E: 'Eksplorasi (Explore)',
      syarat: 'semua', umpan: 'langsung', bolehUlang: true,
      data: {
        misi: (r?.misi || []).map((m: any) => ({
          nama: m.judul, template: misiKeTemplate(m.tipe), instruksi: m.instruksi || '', data: misiKeData(m),
        })),
      },
    }
    const ekspresikan: TahapGuru = {
      id: `bawaan-${f.id}-x`, nama: 'Ekspresikan Pengetahuan', template: 'refleksiApresiasi', label5E: 'Ekspresikan (Explain)',
      syarat: 'semua', umpan: 'langsung', bolehUlang: true,
      data: { pantun: r?.refleksi?.pantun || [], kunci: r?.refleksi?.kunci || {} },
    }
    const tugas1 = r?.asah || { tipe: 'bebas', instruksi: '', data: {} }
    const asah: TahapGuru = {
      id: `bawaan-${f.id}-a`, nama: 'Asah Kemampuan', template: 'tulis2', label5E: 'Asah (Elaborate)',
      syarat: 'semua', umpan: 'langsung', bolehUlang: true,
      data: {
        tips: TIPS_ASAH.isi,
        tugas: [
          { mode: asahKeMode(tugas1.tipe, tugas1.data), instruksi: tugas1.instruksi || '', ...(JSON.parse(JSON.stringify(tugas1.data || {}))) },
          { mode: 'bebas', instruksi: 'Tuliskan sebuah pantun tentang fenomena ini berdasarkan apa yang kamu pelajari di tahap Kenali.' },
        ],
      },
    }
    const evaluasi: TahapGuru = {
      id: `bawaan-${f.id}-v`, nama: 'Evaluasi & Refleksi Diri', template: 'evaluasi', label5E: 'Evaluasi (Evaluate)',
      syarat: 'semua', umpan: 'langsung', bolehUlang: true,
      data: { struktur: [...REFLEKSI_DIRI.struktur], kreativitas: [...REFLEKSI_DIRI.kreativitas] },
    }
    return {
      id: f.id,
      nama: f.nama,
      deskripsi: f.tagline || '',
      ilustrasi: f.ilustrasi || '',
      warna: f.warna || 'sky',
      ikon: f.icon || '🌿',
      lencana: { nama: l?.nama || 'Lencana', pesan: l?.pesan || '' },
      tahap: [kenali, eksplorasi, ekspresikan, asah, evaluasi],
    }
  })
  return {
    id: ID_PAKET_BAWAAN,
    pemilik: 'sistem',
    bawaan: true,
    nama: 'Kreasi Pantun — Paket Bawaan (v2 + Revisi)',
    deskripsi: 'Judul bawaan yang meniru sistem v2 yang sudah ada, sudah disesuaikan dengan dokumen revisi: 8 fenomena, tiap fenomena 5 tahap (Kenali, Eksplorasi 4 misi, Ekspresikan cabang, Asah 2 tugas, Evaluasi 10 + Rapor), Galeri Karya, dan suplemen lengkap.',
    cover: '📚',
    mode: 'wajib',
    status: 'terbit',
    kelas: [],
    fenomena,
    dibuat: 0,
    diubah: 0,
  }
}

/** Teks suplemen gabungan (8 bagian) untuk cabang Ekspresikan + Galeri. */
export function teksSuplemen(): string {
  return SUPLEMEN.map(s => `${s.nomor}. ${s.judul}: ${s.isi}`).join('\n\n')
}
