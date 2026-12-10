// Uji util anotasi guru per kata (utils/anotasi.ts).
// Jalankan: npm run uji-anotasi   (atau: node --test scripts/uji-anotasi.mjs)
// Node 24 membaca .ts langsung (type-stripping) — util ini hanya memakai
// sintaks TS yang bisa dihapus (interface + anotasi tipe).
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { pecahKata, normalisasiAnotasi, segmenLarik, komentarPerBaris, buatAnotasiDariPilihan, MAKS_KOMENTAR_ANOTASI } from '../utils/anotasi.ts'

const LARIK = [
  'Pergi ke pasar membeli mangga,',
  'Mangga manis dibawa pulang;',
  'Belajar itu sangat penting sekali,',
  'Agar cita-cita mudah gemilang.',
]

describe('pecahKata', () => {
  it('kata + offset benar (tanda baca menempel pada kata)', () => {
    assert.deepEqual(pecahKata('Belajar itu sangat penting sekali,'), [
      { kata: 'Belajar', awal: 0, akhir: 7 },
      { kata: 'itu', awal: 8, akhir: 11 },
      { kata: 'sangat', awal: 12, akhir: 18 },
      { kata: 'penting', awal: 19, akhir: 26 },
      { kata: 'sekali,', awal: 27, akhir: 34 },
    ])
  })
  it('spasi ganda dan larik kosong', () => {
    assert.deepEqual(pecahKata('a  b'), [
      { kata: 'a', awal: 0, akhir: 1 },
      { kata: 'b', awal: 3, akhir: 4 },
    ])
    assert.deepEqual(pecahKata(''), [])
    assert.deepEqual(pecahKata('   '), [])
  })
})

describe('normalisasiAnotasi', () => {
  it('null/undefined -> daftar kosong', () => {
    assert.deepEqual(normalisasiAnotasi(null, LARIK), [])
    assert.deepEqual(normalisasiAnotasi(undefined, LARIK), [])
    assert.deepEqual(normalisasiAnotasi([], LARIK), [])
  })
  it('anotasi sah: komentar di-trim, hasil terurut per baris+awal', () => {
    const out = normalisasiAnotasi([
      { baris: 4, kata: 'gemilang.', awal: 21, akhir: 30, jenis: 'sorot', komentar: '' },
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: '  kepanjangan  ' },
    ], LARIK)
    assert.deepEqual(out, [
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'kepanjangan' },
      { baris: 4, kata: 'gemilang.', awal: 21, akhir: 30, jenis: 'sorot', komentar: '' },
    ])
  })
  it('duplikat persis dibuang (komentar pertama dipertahankan)', () => {
    const out = normalisasiAnotasi([
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'a' },
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'b' },
    ], LARIK)
    assert.equal(out.length, 1)
    assert.equal(out[0].komentar, 'a')
  })
  it('menolak baris di luar 1-4', () => {
    const a = { baris: 0, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: '' }
    assert.throws(() => normalisasiAnotasi([a], LARIK), /1 sampai 4/)
    assert.throws(() => normalisasiAnotasi([{ ...a, baris: 5 }], LARIK), /1 sampai 4/)
  })
  it('menolak offset di luar larik', () => {
    const dasar = { baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: '' }
    assert.throws(() => normalisasiAnotasi([{ ...dasar, awal: -1 }], LARIK), /tidak sah/)
    assert.throws(() => normalisasiAnotasi([{ ...dasar, akhir: 6 }], LARIK), /tidak cocok/)
    assert.throws(() => normalisasiAnotasi([{ ...dasar, awal: 5, akhir: 5 }], LARIK), /tidak sah/)
    assert.throws(() => normalisasiAnotasi([{ ...dasar, akhir: 99 }], LARIK), /tidak sah/)
  })
  it('menolak kata yang tidak cocok dengan substring', () => {
    const a = { baris: 1, kata: 'pulang', awal: 0, akhir: 5, jenis: 'coret', komentar: '' }
    assert.throws(() => normalisasiAnotasi([a], LARIK), /tidak cocok/)
  })
  it('menolak jenis selain coret/sorot', () => {
    const a = { baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'garis', komentar: '' }
    assert.throws(() => normalisasiAnotasi([a], LARIK), /Coret atau Sorot/)
  })
  it('menolak komentar lebih dari 140 karakter, menerima tepat 140', () => {
    const a = { baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: 'x'.repeat(141) }
    assert.throws(() => normalisasiAnotasi([a], LARIK), /140/)
    const ok = normalisasiAnotasi([{ ...a, komentar: 'x'.repeat(140) }], LARIK)
    assert.equal(ok[0].komentar.length, 140)
  })
  it('menolak tumpang tindih dalam satu baris, menerima beda baris', () => {
    const tumpang = [
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: '' },
      { baris: 3, kata: 'sangat penting', awal: 12, akhir: 26, jenis: 'sorot', komentar: '' },
    ]
    assert.throws(() => normalisasiAnotasi(tumpang, LARIK), /tumpang tindih/)
    const bedaBaris = [
      { baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: '' },
      { baris: 2, kata: 'Mangga', awal: 0, akhir: 6, jenis: 'sorot', komentar: '' },
    ]
    assert.equal(normalisasiAnotasi(bedaBaris, LARIK).length, 2)
  })
  it('menolak bukan daftar dan lebih dari 20 koreksi', () => {
    assert.throws(() => normalisasiAnotasi('bukan-daftar', LARIK), /daftar/)
    const banyak = Array.from({ length: 21 }, (_, i) => ({
      baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: String(i),
    }))
    assert.throws(() => normalisasiAnotasi(banyak, LARIK), /Maksimal 20/)
  })
})

describe('komentarPerBaris', () => {
  it('tanpa anotasi -> empat string kosong', () => {
    assert.deepEqual(komentarPerBaris([]), ['', '', '', ''])
  })
  it('komentar anotasi pertama per baris', () => {
    const out = komentarPerBaris([
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'kepanjangan' },
      { baris: 4, kata: 'gemilang.', awal: 21, akhir: 30, jenis: 'sorot', komentar: 'bagus' },
    ])
    assert.deepEqual(out, ['', '', 'kepanjangan', 'bagus'])
  })
  it('beberapa anotasi satu baris -> komentar anotasi pertama (terurut awal)', () => {
    const out = komentarPerBaris([
      { baris: 3, kata: 'sekali,', awal: 27, akhir: 34, jenis: 'sorot', komentar: 'kedua' },
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'pertama' },
    ])
    assert.equal(out[2], 'pertama')
    assert.deepEqual([out[0], out[1], out[3]], ['', '', ''])
  })
  it('baris tanpa anotasi tetap kosong', () => {
    const out = komentarPerBaris([
      { baris: 1, kata: 'Pergi', awal: 0, akhir: 5, jenis: 'coret', komentar: 'x' },
    ])
    assert.deepEqual(out, ['x', '', '', ''])
  })
})

describe('buatAnotasiDariPilihan', () => {
  it('komentar diambil dari baris kata itu (boleh lintas baris)', () => {
    const out = buatAnotasiDariPilihan([
      { baris: 3, awal: 12, akhir: 18, kata: 'sangat' },
      { baris: 4, awal: 21, akhir: 30, kata: 'gemilang.' },
    ], 'coret', ['', '', 'kepanjangan', ''])
    assert.deepEqual(out, [
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'kepanjangan' },
      { baris: 4, kata: 'gemilang.', awal: 21, akhir: 30, jenis: 'coret', komentar: '' },
    ])
  })
  it('komentar di-trim; baris tanpa komentar -> tanpa komentar', () => {
    const out = buatAnotasiDariPilihan(
      [{ baris: 1, awal: 0, akhir: 5, kata: 'Pergi' }],
      'sorot',
      ['  bagus  ', '', '', ''],
    )
    assert.equal(out[0].komentar, 'bagus')
    const kosong = buatAnotasiDariPilihan(
      [{ baris: 2, awal: 0, akhir: 6, kata: 'Mangga' }],
      'coret',
      ['', '', '', ''],
    )
    assert.equal(kosong[0].komentar, '')
  })
  it('hasilnya lolos normalisasi terhadap larik asli', () => {
    const out = buatAnotasiDariPilihan([
      { baris: 3, awal: 12, akhir: 18, kata: 'sangat' },
      { baris: 3, awal: 27, akhir: 34, kata: 'sekali,' },
    ], 'coret', ['', '', 'terlalu panjang', ''])
    assert.equal(normalisasiAnotasi(out, LARIK).length, 2)
    assert.equal(normalisasiAnotasi(out, LARIK)[0].komentar, 'terlalu panjang')
  })
})

describe('segmenLarik', () => {
  it('tanpa anotasi -> satu segmen biasa', () => {
    assert.deepEqual(segmenLarik(LARIK[0], [], 1), [{ teks: LARIK[0], jenis: null }])
  })
  it('campuran biasa + coret + sorot berurutan', () => {
    const anotasi = [
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: 'kepanjangan' },
      { baris: 3, kata: 'sekali,', awal: 27, akhir: 34, jenis: 'sorot', komentar: '' },
    ]
    const seg = segmenLarik(LARIK[2], anotasi, 3)
    assert.deepEqual(seg.map(s => [s.teks, s.jenis]), [
      ['Belajar itu ', null],
      ['sangat', 'coret'],
      [' penting ', null],
      ['sekali,', 'sorot'],
    ])
    assert.equal(seg[1].anotasi?.komentar, 'kepanjangan')
  })
  it('anotasi baris lain dan yang tidak sah dilewati, teks utuh', () => {
    const anotasi = [
      { baris: 4, kata: 'gemilang.', awal: 21, akhir: 30, jenis: 'sorot', komentar: '' },
      { baris: 3, kata: 'sangat', awal: 12, akhir: 99, jenis: 'coret', komentar: '' },
    ]
    const seg = segmenLarik(LARIK[2], anotasi, 3)
    assert.deepEqual(seg, [{ teks: LARIK[2], jenis: null }])
  })
  it('teks asli tidak pernah diubah (gabungan segmen = larik)', () => {
    const anotasi = [
      { baris: 3, kata: 'sangat', awal: 12, akhir: 18, jenis: 'coret', komentar: '' },
      { baris: 3, kata: 'penting', awal: 19, akhir: 26, jenis: 'sorot', komentar: '' },
    ]
    const seg = segmenLarik(LARIK[2], anotasi, 3)
    assert.equal(seg.map(s => s.teks).join(''), LARIK[2])
  })
})
