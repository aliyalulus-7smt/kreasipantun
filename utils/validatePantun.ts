// utils/validatePantun.ts
// Port TypeScript dari content/kotak/validate-pantun.js (repo damikn/Kotak-Kreasi).
// Mesin validasi pantun siswa — logika TIDAK diubah dari aslinya.
//
// Returns { score, checks } dengan checks berisi satu entri per rubrik:
//   { key, label, passed, detail }

export interface RimaChoice {
  suffix: string
  words: string[]
}

export interface KotakRimaInput {
  rimaA?: RimaChoice | null
  rimaB?: RimaChoice | null
}

export interface PolaInput {
  nama?: string
  ruleType?: string
}

export interface ValidateInput {
  lines: (string | null | undefined)[]
  rima?: KotakRimaInput | null
  pola?: PolaInput | null
}

export interface PolaRuleResult {
  rule: string
  title: string
  message: string
  action: string
}

export interface CheckItem {
  key: string
  label: string
  passed: boolean
  detail: string
}

export interface ValidateResult {
  score: number
  checks: CheckItem[]
  syllables: number[]
  allFilled: boolean
  polaRule: PolaRuleResult | null
}

// ── Syllable counting (Indonesian) ─────────────────────────
// Diftong ai/au/oi hanya dihitung satu suku kata bila di AKHIR kata
// (mis. pan-tai, pu-lau, ga-wai). Di tengah kata, "naik" = na-ik (2),
// "baik" = ba-ik (2), "daun" = da-un (2) — vokal dihitung terpisah.
export function countSyllablesInWord(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  const matches = w.match(/[aiueo]/g)
  if (!matches) return 1
  let count = matches.length
  if (/(ai|au|oi)$/.test(w)) count -= 1
  return Math.max(1, count)
}

export function countLineSyllables(line: string): number {
  if (!line || !line.trim()) return 0
  return line.trim().split(/\s+/).reduce((sum, word) => sum + countSyllablesInWord(word), 0)
}

// ── Rima matching ──────────────────────────────────────────
export function lineMatchesSuffix(lineText: string, suffix: string): boolean {
  if (!lineText || !lineText.trim() || !suffix) return false
  const words = lineText.trim().toLowerCase().split(/\s+/)
  const lastWord = words[words.length - 1].replace(/[^a-z]/g, '')
  const s = suffix.replace('-', '').toLowerCase()
  if (s === 'a') return lastWord.endsWith('a')
  if (s === 'i') return lastWord.endsWith('i')
  if (s === 'an') return lastWord.endsWith('an')
  if (s === 'ar') return lastWord.endsWith('ar')
  if (s === 'ang') return lastWord.endsWith('ang')
  if (s === 'ai') return lastWord.endsWith('ai')
  if (s === 'at') return lastWord.endsWith('at')
  if (s === 'en') return lastWord.endsWith('en')
  if (s === 'in') return lastWord.endsWith('in')
  if (s === 'it') return lastWord.endsWith('it')
  return lastWord.endsWith(s)
}

// ── Word helpers ───────────────────────────────────────────
export function lineWords(line: string | null | undefined): string[] {
  return (line || '').toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean)
}

export function lineHasAny(line: string | null | undefined, words: string[]): boolean {
  const clean = (line || '').toLowerCase()
  return words.some(w => clean.includes(w))
}

export function hasRepeatedWord(line: string | null | undefined): boolean {
  const words = lineWords(line)
  return words.length > 1 && new Set(words).size < words.length
}

export function containsNumber(line: string | null | undefined): boolean {
  if (/\d/.test(line || '')) return true
  return lineHasAny(line, ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'belas', 'puluh', 'ratus', 'ribu', 'juta', 'beberapa', 'semua', 'setengah', 'seperempat'])
}

// Kamus kata untuk validasi tema pola (kosa kata anak SD)
export const kosaKata: Record<string, string[]> = {
  kota: ['jakarta', 'bandung', 'surabaya', 'medan', 'semarang', 'makassar', 'palembang', 'depok', 'bekasi', 'tangerang', 'bogor', 'malang', 'padang', 'yogyakarta', 'denpasar', 'solo', 'surakarta', 'samarinda', 'banjarmasin', 'pontianak', 'manado', 'ambon', 'jayapura', 'pekanbaru', 'aceh', 'lampung', 'mataram', 'kupang', 'batam', 'cirebon', 'tasikmalaya', 'garut', 'kediri', 'jember', 'banyuwangi', 'sidoarjo', 'gresik', 'bali', 'papua', 'kalimantan', 'sumatera', 'sulawesi', 'betawi', 'sunda', 'jawa'],
  hewan: ['kucing', 'anjing', 'burung', 'ayam', 'bebek', 'ikan', 'kambing', 'sapi', 'kerbau', 'kuda', 'kelinci', 'tikus', 'gajah', 'harimau', 'singa', 'monyet', 'kupu', 'semut', 'lebah', 'nyamuk', 'lalat', 'ular', 'buaya', 'elang', 'merpati', 'jalak', 'kenari', 'penyu', 'paus', 'lumba', 'hiu', 'lele', 'nila', 'gurame', 'udang', 'kepiting', 'capung', 'belalang', 'laba', 'jangkrik', 'cacing', 'tupai', 'kadal', 'bunglon', 'katak', 'kodok', 'siput', 'rusa', 'jerapah', 'zebra', 'badak', 'kanguru', 'beruang', 'serigala', 'musang', 'landak', 'kelelawar', 'biawak', 'komodo', 'unggas', 'hewan'],
  tumbuhan: ['bunga', 'melati', 'mawar', 'anggrek', 'tulip', 'kenanga', 'kamboja', 'cempaka', 'teratai', 'sepatu', 'buah', 'mangga', 'pisang', 'apel', 'jeruk', 'rambutan', 'duku', 'durian', 'anggur', 'semangka', 'melon', 'pepaya', 'nanas', 'salak', 'jambu', 'belimbing', 'nangka', 'sawo', 'kelapa', 'kopi', 'teh', 'padi', 'jagung', 'gandum', 'sawit', 'karet', 'cengkeh', 'lada', 'jahe', 'kunyit', 'lengkuas', 'sereh', 'cabai', 'tomat', 'bayam', 'kangkung', 'sawi', 'wortel', 'kentang', 'bawang', 'pohon', 'daun', 'rumput', 'bambu', 'kayu', 'akar', 'biji', 'flamboyan', 'sakura', 'tumbuhan', 'tanaman'],
  benda: ['pensil', 'buku', 'tas', 'sepatu', 'meja', 'kursi', 'bangku', 'papan', 'kapur', 'penghapus', 'penggaris', 'rautan', 'pulpen', 'tinta', 'kertas', 'koran', 'majalah', 'piring', 'gelas', 'sendok', 'garpu', 'teko', 'panci', 'wajan', 'ember', 'gayung', 'sapu', 'pel', 'sikat', 'cermin', 'sisir', 'sabun', 'handuk', 'baju', 'celana', 'topi', 'payung', 'jam', 'lampu', 'kipas', 'lemari', 'kasur', 'bantal', 'selimut', 'botol', 'dompet', 'kunci', 'telepon', 'gawai', 'komputer', 'laptop', 'tv', 'radio', 'sepeda', 'motor', 'mobil', 'becak', 'gerobak', 'barang', 'benda'],
  ajakan: ['mari', 'ayo', 'marilah', 'yuk', 'mari kita', 'himbau', 'ajak', 'mengajak'],
  nasihat: ['jangan', 'sebaiknya', 'seharusnya', 'hendaknya', 'rajin', 'tekun', 'giat', 'hormat', 'patuh', 'sabar', 'jujur', 'disiplin', 'menabung', 'belajar', 'menjaga', 'hindari', 'peduli', 'berbagi', 'tolong', 'bantu', 'sopan', 'santun', 'bertanggung', 'hati-hati', 'sayangi', 'cintai', 'berbuat', 'berbakti'],
}

// ── Pola rule evaluation ───────────────────────────────────
// Returns an object { rule, title, message, action } or null when satisfied.
export function evaluatePolaRule(ruleType: string, lines: string[]): PolaRuleResult | null {
  const p1Words = lineWords(lines[0])
  const p2Words = lineWords(lines[1])
  const p3Words = lineWords(lines[2])
  const p4Words = lineWords(lines[3])
  const p1First = p1Words[0]
  const p2First = p2Words[0]
  const p3First = p3Words[0]
  const p4First = p4Words[0]
  const p1Last = p1Words[p1Words.length - 1]
  const p2Last = p2Words[p2Words.length - 1]
  const sampiranText = `${lines[0]} ${lines[1]}`.toLowerCase()
  const isiText = `${lines[2]} ${lines[3]}`.toLowerCase()

  switch (ruleType) {
    case 'repetisi_awal_sampiran': // Pola 1
      if (p1First && p2First && p1First !== p2First) {
        return { rule: 'POLA_REPETISI_AWAL_SAMPIRAN', title: 'Pola 1', message: `Kata pertama Baris 1 ('${p1First}') harus sama dengan kata pertama Baris 2 ('${p2First}').`, action: `Ubah kata pertama Baris 2 menjadi '${p1First}'.` }
      }
      break
    case 'repetisi_awal_akhir_sampiran': // Pola 2
      if (p1First && p2Last && p1First !== p2Last) {
        return { rule: 'POLA_REPETISI_AWAL_AKHIR_SAMPIRAN', title: 'Pola 2', message: `Kata pertama Baris 1 ('${p1First}') harus sama dengan kata terakhir Baris 2 ('${p2Last}').`, action: `Ubah kata terakhir Baris 2 menjadi '${p1First}'.` }
      }
      break
    case 'sampiran_kota': // Pola 3
      if (!lineHasAny(sampiranText, kosaKata.kota)) {
        return { rule: 'POLA_SAMPIRAN_KOTA', title: 'Pola 3', message: 'Sampiran harus memuat nama kota Indonesia.', action: 'Tambahkan nama kota seperti Jakarta, Bandung, Surabaya, Padang, dll pada Baris 1 atau 2.' }
      }
      break
    case 'sampiran_hewan': // Pola 4
      if (!lineHasAny(sampiranText, kosaKata.hewan)) {
        return { rule: 'POLA_SAMPIRAN_HEWAN', title: 'Pola 4', message: 'Sampiran harus memuat nama hewan.', action: 'Tambahkan nama hewan seperti kucing, burung, kupu-kupu, dll pada Baris 1 atau 2.' }
      }
      break
    case 'sampiran_tumbuhan': // Pola 5
      if (!lineHasAny(sampiranText, kosaKata.tumbuhan)) {
        return { rule: 'POLA_SAMPIRAN_TUMBUHAN', title: 'Pola 5', message: 'Sampiran harus memuat nama bunga, buah, atau tumbuhan.', action: 'Tambahkan nama bunga, buah, atau tumbuhan seperti melati, mangga, bambu, dll pada Baris 1 atau 2.' }
      }
      break
    case 'sampiran_angka': // Pola 6
      if (!containsNumber(sampiranText)) {
        return { rule: 'POLA_SAMPIRAN_ANGKA', title: 'Pola 6', message: 'Sampiran harus memuat angka atau kata bilangan.', action: 'Tambahkan angka atau kata bilangan seperti tiga, lima, atau sepuluh pada Baris 1 atau 2.' }
      }
      break
    case 'repetisi_sampiran': // Pola 7
      if (!hasRepeatedWord(lines[0]) && !hasRepeatedWord(lines[1])) {
        return { rule: 'POLA_REPETISI_SAMPIRAN', title: 'Pola 7', message: 'Sampiran harus memuat kata yang diulang.', action: 'Ulangi salah satu kata di Baris 1 atau 2, contoh: "Ombak datang ombak pergi".' }
      }
      break
    case 'repetisi_isi': // Pola 8
      if (!hasRepeatedWord(lines[2]) && !hasRepeatedWord(lines[3])) {
        return { rule: 'POLA_REPETISI_ISI', title: 'Pola 8', message: 'Isi harus memuat kata yang diulang.', action: 'Ulangi salah satu kata di Baris 3 atau 4, contoh: "Belajar tekun belajar giat".' }
      }
      break
    case 'sampiran_benda_sehari': // Pola 9
      if (!lineHasAny(sampiranText, kosaKata.benda)) {
        return { rule: 'POLA_SAMPIRAN_BENDA', title: 'Pola 9', message: 'Sampiran harus memuat nama benda sehari-hari.', action: 'Tambahkan nama benda seperti pensil, buku, meja, atau tas pada Baris 1 atau 2.' }
      }
      break
    case 'isi_ajakan': // Pola 10
      if (!lineHasAny(isiText, kosaKata.ajakan)) {
        return { rule: 'POLA_ISI_AJAKAN', title: 'Pola 10', message: 'Isi harus memuat kata ajakan.', action: "Gunakan kata ajakan seperti 'mari', 'ayo', atau 'marilah' pada Baris 3 atau 4." }
      }
      break
    case 'isi_nasihat': // Pola 11
      if (!lineHasAny(isiText, kosaKata.nasihat)) {
        return { rule: 'POLA_ISI_NASIHAAT', title: 'Pola 11', message: 'Isi harus memuat pesan nasihat.', action: 'Tambahkan kata nasihat seperti jangan, sebaiknya, rajin, atau tekun pada Baris 3 atau 4.' }
      }
      break
    case 'pertanyaan_retoris': // Pola 12
      if (!lines[3].trim().endsWith('?') && !lineHasAny(lines[3], ['siapa', 'mengapa', 'apakah', 'kenapa', 'bagaimana', 'kapan', 'di mana'])) {
        return { rule: 'POLA_PERTANYAAN_RETORIS', title: 'Pola 12', message: 'Baris 4 harus berupa pertanyaan retoris.', action: "Akhiri Baris 4 dengan tanda tanya '?' atau gunakan kata tanya." }
      }
      break
    default:
      break
  }
  return null
}

// ── Main validation ────────────────────────────────────────
// Rubric items (5 auto checks) + pola rule check folded in:
//  1. 4 baris lengkap (auto)
//  2. Suku kata 8–12 tiap baris (auto)
//  3. Rima A (b1&3) & B (b2&4) sesuai (auto)
//  4. Kata rima dari pohon dipakai (auto)
//  5. Pola sesuai ruleType (auto)
//  6. (manual oleh guru: kesesuaian fenomena & bahasa)
export function validatePantun({ lines, rima, pola }: ValidateInput): ValidateResult {
  const arr = [...(lines || [])].map(l => (l || '').trim())
  const rimaA = rima?.rimaA
  const rimaB = rima?.rimaB

  const filled = arr.filter(l => l.length > 0)
  const allFilled = filled.length === 4

  // Per-line syllable counts
  const syllables = arr.map(countLineSyllables)
  const syllablesOk = allFilled && syllables.every(s => s >= 8 && s <= 12)

  // Rima match
  const sufA = rimaA?.suffix
  const sufB = rimaB?.suffix
  const rimaOK = allFilled
    && !!sufA && !!sufB
    && sufA !== sufB
    && lineMatchesSuffix(arr[0], sufA!)
    && lineMatchesSuffix(arr[2], sufA!)
    && lineMatchesSuffix(arr[1], sufB!)
    && lineMatchesSuffix(arr[3], sufB!)

  // Kata rima pilihan dipakai
  const wordsA = (rimaA?.words || []).map(w => w.toLowerCase())
  const wordsB = (rimaB?.words || []).map(w => w.toLowerCase())
  const kataRimaOK = allFilled
    && wordsA.length >= 2
    && wordsB.length >= 2
    && wordsA.some(w => arr[0].toLowerCase().includes(w) || arr[2].toLowerCase().includes(w))
    && wordsB.some(w => arr[1].toLowerCase().includes(w) || arr[3].toLowerCase().includes(w))

  // Pola rule
  const polaRule = evaluatePolaRule(pola?.ruleType || '', arr)

  const checks: CheckItem[] = [
    { key: 'baris_lengkap', label: 'Terdiri dari 4 baris lengkap', passed: allFilled, detail: `${filled.length}/4 baris terisi` },
    { key: 'suku_kata', label: 'Tiap baris 8–12 suku kata', passed: !!(allFilled && syllablesOk), detail: allFilled ? syllables.map((s, i) => `B${i + 1}:${s}`).join(' ') : 'belum terisi' },
    { key: 'rima_ab', label: 'Rima A (b1&3) & Rima B (b2&4) sesuai', passed: !!rimaOK, detail: sufA && sufB ? `A:${sufA} B:${sufB}` : 'rima belum lengkap' },
    { key: 'kata_rima', label: 'Menggunakan kata rima dari pohon', passed: !!kataRimaOK, detail: `A:${wordsA.join(',')} B:${wordsB.join(',')}` },
    { key: 'pola', label: `Pola sesuai aturan (${pola?.nama || ''})`, passed: !!(allFilled && !polaRule), detail: polaRule ? polaRule.message : 'sesuai' },
  ]

  const score = Math.round((checks.filter(c => c.passed).length / checks.length) * 100)

  return {
    score,
    checks,
    syllables,
    allFilled,
    polaRule,
  }
}

// ── Cek "pantun benar" (dipakai Asah + API works) ───────────────
// Aturan ini SAMA dengan penilaian otomatis tahap Evaluasi: 4 baris
// terisi, tiap baris 8–12 suku kata, dan sajak a-b-a-b (bunyi akhir
// baris 1 = 3 dan 2 = 4, DENGAN bunyi A ≠ bunyi B — pantun yang
// keempat barisnya berakhir sama (aaaa, mis. "coba" × 4) TIDAK lolos,
// karena bukan a-b-a-b). Satu-satunya sumber aturan — jangan duplikasi.
// Bunyi akhir = vokal TERAKHIR + konsonan ikutannya (satu vokal saja).
// "kecanduan" dan "kauutangan" sama-sama berakhir -an; "becak" dan
// "bijak" sama-sama -ak. Versi lama memakai gugus vokal ([aiueo]+)
// sehingga "kecanduan" jadi "uan" dan gagal bersajak dengan "-an".
export function bunyiAkhir(line: string): string {
  const kata = (line || '').trim().split(/\s+/).pop()?.toLowerCase().replace(/[^a-z]/g, '') || ''
  const m = kata.match(/[aiueo][^aiueo]*$/)
  return m ? m[0] : kata.slice(-2)
}

export interface CekPantunBenar {
  valid: boolean
  semuaTerisi: boolean
  suku: number[]
  akhir: string[]
  sukuOk: boolean
  sajakOk: boolean
}

export function cekPantunBenar(lines: (string | null | undefined)[]): CekPantunBenar {
  const arr = [...(lines || [])].map(l => (l || '').trim()).slice(0, 4)
  const semuaTerisi = arr.length === 4 && arr.every(l => l.length > 0)
  const suku = arr.map(countLineSyllables)
  const akhir = arr.map(bunyiAkhir)
  const sukuOk = semuaTerisi && suku.every(n => n >= 8 && n <= 12)
  const sajakOk = semuaTerisi && akhir[0] === akhir[2] && akhir[1] === akhir[3] && akhir[0] !== akhir[1]
  return { valid: !!(semuaTerisi && sukuOk && sajakOk), semuaTerisi, suku, akhir, sukuOk, sajakOk }
}
