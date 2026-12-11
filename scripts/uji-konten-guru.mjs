// Uji konten per guru (override) — server/utils/konten-guru.ts.
// Jalankan: npm run uji-konten-guru   (atau: node --test scripts/uji-konten-guru.mjs)
// Node 24 membaca .ts langsung (type-stripping).
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { validasiKonten, gabungKonten, isYoutubeUrl } from '../server/utils/konten-guru.ts'
import { FENOMENA } from '../data/fenomena.ts'
import { REVISI } from '../data/revisi.ts'

const KENALI_ARTIKEL = {
  judul: 'Kenali Fenomena',
  tipe: 'artikel',
  data: {
    artikel: 'Internet membantu belajar.\n\nGunakan dengan bijak.',
    pertanyaan: ['Apa manfaat internet?', 'Nasihat apa untuk temanmu?'],
  },
}
const KENALI_VIDEO = {
  judul: 'Kenali Fenomena',
  tipe: 'video',
  data: {
    videoUrl: 'https://youtu.be/BDy2ChJusqU?si=abc',
    judulVideo: 'Fakta Menarik Budaya Indonesia',
    pertanyaan: ['Budaya apa yang kamu ketahui?'],
  },
}
const MISI_KUIS = {
  judul: 'Misi 1 — Kuis',
  tipe: 'kuis',
  instruksi: 'Pilih jawaban benar.',
  data: {
    soal: [
      { teks: 'Tari Saman berasal dari?', pilihan: ['Aceh', 'Bali', 'Jawa Barat'], kunci: 0, penjelasan: 'Tari Saman dari Aceh.' },
      { teks: 'Angklung berbunyi saat?', pilihan: ['Dipetik', 'Digoyangkan', 'Ditiup'], kunci: 1 },
    ],
  },
}
const EKSPLORASI_VALID = {
  misi: [
    MISI_KUIS,
    { judul: 'Misi 2 — Benar/Salah', tipe: 'benar-salah', instruksi: 'Nilai pernyataan.', data: { pernyataan: [{ teks: 'Internet berguna.', benar: true, penjelasan: 'Ya.' }] } },
    { judul: 'Misi 3 — Pilah', tipe: 'pilah', instruksi: 'Kelompokkan.', data: { kelompok: ['Organik', 'Anorganik'], item: [{ teks: 'Kulit pisang', kelompok: 'Organik' }] } },
    { judul: 'Misi 4 — Susun Larik', tipe: 'susun-larik', instruksi: 'Susun.', data: { acak: ['B', 'A'], benar: ['A', 'B'] } },
  ],
}
const ASAH_VALID = {
  tipe: 'tulis-kata-kunci',
  instruksi: 'Tulis pantun dari kata kunci berikut.',
  data: { kataKunci: ['Becak', 'Bijak'] },
}

describe('isYoutubeUrl', () => {
  it('menerima youtu.be dan youtube.com/watch, menolak lainnya', () => {
    assert.equal(isYoutubeUrl('https://youtu.be/BDy2ChJusqU'), true)
    assert.equal(isYoutubeUrl('https://www.youtube.com/watch?v=Q0Ej9W5s_RQ'), true)
    assert.equal(isYoutubeUrl('https://vimeo.com/123456'), false)
    assert.equal(isYoutubeUrl('bukan-link'), false)
    assert.equal(isYoutubeUrl(''), false)
  })
})

describe('validasiKonten — kenali', () => {
  it('menerima artikel + video yang benar', () => {
    assert.deepEqual(validasiKonten('kenali', KENALI_ARTIKEL), { ok: true, errors: [] })
    assert.deepEqual(validasiKonten('kenali', KENALI_VIDEO), { ok: true, errors: [] })
  })
  it('menolak video bukan YouTube dan gambar bukan http(s)', () => {
    const v = validasiKonten('kenali', { ...KENALI_VIDEO, data: { ...KENALI_VIDEO.data, videoUrl: 'https://vimeo.com/1' } })
    assert.equal(v.ok, false)
    assert.match(v.errors.join(' '), /YouTube/)
    const g = validasiKonten('kenali', { judul: 'K', tipe: 'gambar', data: { gambarUrl: 'gambar.jpg', pertanyaan: ['Tanya?'] } })
    assert.equal(g.ok, false)
    assert.match(g.errors.join(' '), /http/)
  })
  it('menolak pertanyaan kosong / lebih dari 10', () => {
    assert.equal(validasiKonten('kenali', { ...KENALI_ARTIKEL, data: { ...KENALI_ARTIKEL.data, pertanyaan: [] } }).ok, false)
    const banyak = validasiKonten('kenali', { ...KENALI_ARTIKEL, data: { ...KENALI_ARTIKEL.data, pertanyaan: Array.from({ length: 11 }, (_, i) => `P${i}`) } })
    assert.equal(banyak.ok, false)
  })
  it('menolak tahap tak dikenal dan konten bukan objek', () => {
    assert.equal(validasiKonten('evaluasi', {}).ok, false)
    assert.equal(validasiKonten('kenali', null).ok, false)
    assert.equal(validasiKonten('kenali', 'teks').ok, false)
  })
})

describe('validasiKonten — eksplorasi', () => {
  it('menerima 4 misi yang benar', () => {
    assert.deepEqual(validasiKonten('eksplorasi', EKSPLORASI_VALID), { ok: true, errors: [] })
  })
  it('menolak jumlah misi bukan 4', () => {
    assert.equal(validasiKonten('eksplorasi', { misi: EKSPLORASI_VALID.misi.slice(0, 3) }).ok, false)
  })
  it('menolak kunci kuis di luar pilihan', () => {
    const buruk = structuredClone(EKSPLORASI_VALID)
    buruk.misi[0].data.soal[0].kunci = 5
    const r = validasiKonten('eksplorasi', buruk)
    assert.equal(r.ok, false)
    assert.match(r.errors.join(' '), /kunci/)
  })
  it('menolak benar-salah yang benar-nya bukan boolean', () => {
    const buruk = structuredClone(EKSPLORASI_VALID)
    buruk.misi[1].data.pernyataan[0].benar = 'ya'
    assert.equal(validasiKonten('eksplorasi', buruk).ok, false)
  })
  it('menolak pilah dengan item di luar kelompok', () => {
    const buruk = structuredClone(EKSPLORASI_VALID)
    buruk.misi[2].data.item[0].kelompok = 'Tidak ada'
    assert.equal(validasiKonten('eksplorasi', buruk).ok, false)
  })
  it('menolak susun-larik yang acak dan benar-nya beda isi', () => {
    const buruk = structuredClone(EKSPLORASI_VALID)
    buruk.misi[3].data.benar = ['A', 'C']
    assert.equal(validasiKonten('eksplorasi', buruk).ok, false)
  })
})

describe('validasiKonten — asah', () => {
  it('menerima tulis-kata-kunci yang benar', () => {
    assert.deepEqual(validasiKonten('asah', ASAH_VALID), { ok: true, errors: [] })
  })
  it('menolak kata kunci kosong dan tipe tak dikenal', () => {
    assert.equal(validasiKonten('asah', { ...ASAH_VALID, data: { kataKunci: [] } }).ok, false)
    assert.equal(validasiKonten('asah', { ...ASAH_VALID, tipe: 'tulis-puisi' }).ok, false)
    assert.equal(validasiKonten('asah', { ...ASAH_VALID, instruksi: '  ' }).ok, false)
  })
})

describe('validasiKonten — data bawaan harus lolos', () => {
  it('semua kenali/eksplorasi/asah bawaan 8 fenomena valid', () => {
    for (const f of FENOMENA) {
      const k = validasiKonten('kenali', f.tahap.kenali)
      assert.equal(k.ok, true, `kenali ${f.id}: ${k.errors.join('; ')}`)
    }
    for (const r of REVISI) {
      const e = validasiKonten('eksplorasi', { misi: r.misi })
      assert.equal(e.ok, true, `eksplorasi ${r.id}: ${e.errors.join('; ')}`)
      const a = validasiKonten('asah', r.asah)
      assert.equal(a.ok, true, `asah ${r.id}: ${a.errors.join('; ')}`)
    }
  })
})

describe('gabungKonten', () => {
  const kenaliBaru = {
    judul: 'Kenali Fenomena',
    tipe: 'video',
    data: {
      videoUrl: 'https://youtu.be/xxxxxx',
      judulVideo: 'Video guru',
      pertanyaan: ['Pertanyaan guru?'],
    },
  }
  it('override kenali hanya mengganti kenali fenomena itu', () => {
    const { fenomena, revisi } = gabungKonten(FENOMENA, REVISI, [
      { fenomena_id: 'bijak-berteknologi', tahap: 'kenali', konten: kenaliBaru },
    ])
    const f1 = fenomena.find(f => f.id === 'bijak-berteknologi')
    assert.equal(f1.tahap.kenali.tipe, 'video')
    assert.equal(f1.tahap.kenali.data.judulVideo, 'Video guru')
    assert.equal(f1.tahap.eksplorasi.tipe, FENOMENA[0].tahap.eksplorasi.tipe)
    const f2 = fenomena.find(f => f.id === 'cinta-lingkungan')
    assert.equal(f2.tahap.kenali.tipe, FENOMENA[1].tahap.kenali.tipe)
    assert.deepEqual(revisi, REVISI)
  })
  it('override eksplorasi hanya mengganti misi fenomena itu', () => {
    const misiBaru = structuredClone(EKSPLORASI_VALID)
    const { revisi, fenomena } = gabungKonten(FENOMENA, REVISI, [
      { fenomena_id: 'cinta-lingkungan', tahap: 'eksplorasi', konten: misiBaru },
    ])
    const r2 = revisi.find(r => r.id === 'cinta-lingkungan')
    assert.equal(r2.misi[0].judul, 'Misi 1 — Kuis')
    assert.equal(r2.asah.tipe, REVISI[1].asah.tipe)
    assert.deepEqual(fenomena, FENOMENA)
  })
  it('override asah hanya mengganti asah fenomena itu', () => {
    const { revisi } = gabungKonten(FENOMENA, REVISI, [
      { fenomena_id: 'hidup-sehat', tahap: 'asah', konten: ASAH_VALID },
    ])
    const r8 = revisi.find(r => r.id === 'hidup-sehat')
    assert.equal(r8.asah.tipe, 'tulis-kata-kunci')
    assert.equal(r8.misi[0].judul, REVISI[7].misi[0].judul)
  })
  it('tidak memutasi input dan mengabaikan fenomena tak dikenal', () => {
    const sebelumF = JSON.stringify(FENOMENA)
    const sebelumR = JSON.stringify(REVISI)
    const { fenomena } = gabungKonten(FENOMENA, REVISI, [
      { fenomena_id: 'tidak-ada', tahap: 'kenali', konten: kenaliBaru },
      { fenomena_id: 'bijak-berteknologi', tahap: 'kenali', konten: kenaliBaru },
    ])
    assert.equal(JSON.stringify(FENOMENA), sebelumF)
    assert.equal(JSON.stringify(REVISI), sebelumR)
    assert.notEqual(fenomena, FENOMENA)
    assert.equal(fenomena.find(f => f.id === 'bijak-berteknologi').tahap.kenali.tipe, 'video')
  })
  it('tanpa override mengembalikan salinan yang sama isinya', () => {
    const { fenomena, revisi } = gabungKonten(FENOMENA, REVISI, [])
    assert.deepEqual(fenomena, FENOMENA)
    assert.deepEqual(revisi, REVISI)
    assert.notEqual(fenomena, FENOMENA)
  })
})
