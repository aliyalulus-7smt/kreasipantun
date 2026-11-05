/**
 * EditorKonten — formulir isi satu tahap menurut template-nya.
 * Dipakai editor tahap (pages/susun-judul/[id].vue) dan, secara rekursif,
 * untuk misi di dalam eksplorasi4 / tugas di dalam tulis2.
 * Tahap baru selalu mulai dari def() KOSONG (aturan prototipe).
 */
<template>
  <div class="space-y-3">
    <!-- Kenali -->
    <template v-if="template === 'artikel' || template === 'bebas'">
      <label class="block text-sm font-bold">Teks
        <textarea v-model="d.teks" rows="6" class="input mt-1" placeholder="Tulis teks materi di sini..." />
      </label>
    </template>
    <template v-if="template === 'video' || template === 'gambar'">
      <label class="block text-sm font-bold">{{ template === 'video' ? 'Tautan video (YouTube)' : 'Tautan gambar' }}
        <input v-model="d.url" class="input mt-1" placeholder="https://..." />
      </label>
    </template>
    <template v-if="['artikel', 'video', 'gambar'].includes(template)">
      <div>
        <p class="text-sm font-bold mb-1">Pertanyaan pemantik</p>
        <div v-for="(p, i) in d.pertanyaan" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.pertanyaan[i]" class="input" placeholder="Pertanyaan..." />
          <button class="btn-secondary !px-3" @click="hapus(d.pertanyaan, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.pertanyaan.push('')">+ Pertanyaan</button>
      </div>
    </template>

    <!-- Pilah -->
    <template v-if="template === 'pilah'">
      <div class="grid grid-cols-2 gap-2">
        <label class="block text-sm font-bold">Kelompok 1 <input v-model="d.kelompok[0]" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kelompok 2 <input v-model="d.kelompok[1]" class="input mt-1" /></label>
      </div>
      <div>
        <p class="text-sm font-bold mb-1">Item (teks + kelompok benarnya)</p>
        <div v-for="(it, i) in d.item" :key="i" class="flex gap-2 mb-2">
          <input v-model="it.teks" class="input flex-1" placeholder="Item..." />
          <select v-model="it.kelompok" class="input !w-auto">
            <option v-for="k in d.kelompok" :key="k" :value="k">{{ k }}</option>
          </select>
          <button class="btn-secondary !px-3" @click="hapus(d.item, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.item.push({ teks: '', kelompok: d.kelompok[0] })">+ Item</button>
      </div>
    </template>

    <!-- Benar–Salah -->
    <template v-if="template === 'benarSalah'">
      <p class="text-sm font-bold mb-1">Pernyataan (centang bila BENAR)</p>
      <div v-for="(it, i) in d.item" :key="i" class="card !rounded-2xl p-3 mb-2 space-y-2">
        <div class="flex gap-2">
          <input v-model="it.teks" class="input flex-1" placeholder="Pernyataan..." />
          <label class="flex items-center gap-1 text-sm font-bold"><input type="checkbox" v-model="it.benar" /> Benar</label>
          <button class="btn-secondary !px-3" @click="hapus(d.item, i)">✕</button>
        </div>
        <input v-model="it.pembahasan" class="input" placeholder="Pembahasan (opsional, tampil setelah terbukti benar)" />
      </div>
      <button class="btn-secondary !px-3" @click="d.item.push({ teks: '', benar: true, pembahasan: '' })">+ Pernyataan</button>
    </template>

    <!-- Kuis -->
    <template v-if="template === 'kuis'">
      <p class="text-sm font-bold mb-1">Soal pilihan ganda (pilih kunci yang benar)</p>
      <div v-for="(so, i) in d.soal" :key="i" class="card !rounded-2xl p-3 mb-2 space-y-2">
        <div class="flex gap-2">
          <input v-model="so.teks" class="input flex-1" placeholder="Soal..." />
          <button class="btn-secondary !px-3" @click="hapus(d.soal, i)">✕</button>
        </div>
        <div v-for="(p, j) in so.pilihan" :key="j" class="flex gap-2">
          <label class="flex items-center gap-1 text-sm"><input type="radio" :name="'kunci-' + i" :checked="so.kunci === j" @change="so.kunci = j" /> Kunci</label>
          <input v-model="so.pilihan[j]" class="input flex-1" :placeholder="'Pilihan ' + String.fromCharCode(65 + j)" />
          <button class="btn-secondary !px-2" @click="so.pilihan.splice(j, 1)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="so.pilihan.push('')">+ Pilihan</button>
        <input v-model="so.pembahasan" class="input" placeholder="Pembahasan (opsional)" />
      </div>
      <button class="btn-secondary !px-3" @click="d.soal.push({ teks: '', pilihan: ['', '', ''], kunci: 0, pembahasan: '' })">+ Soal</button>
    </template>

    <!-- Susun -->
    <template v-if="template === 'susun'">
      <p class="text-sm text-slate-600">Isi 4 baris acak dan 4 baris urutan benar — keduanya harus berisi baris yang sama. Urutan benar juga dicek sebagai pantun (4 baris, 8–12 suku kata, a-b-a-b) saat pra-terbit.</p>
      <div class="grid md:grid-cols-2 gap-3">
        <div>
          <p class="text-sm font-bold mb-1">Baris acak</p>
          <input v-for="(_, i) in 4" :key="'a' + i" v-model="d.acak[i]" class="input mb-2" :placeholder="'Acak ' + (i + 1)" />
        </div>
        <div>
          <p class="text-sm font-bold mb-1">Urutan benar</p>
          <input v-for="(_, i) in 4" :key="'b' + i" v-model="d.benar[i]" class="input mb-2" :placeholder="'Benar ' + (i + 1)" />
        </div>
      </div>
    </template>

    <!-- Pasang rima -->
    <template v-if="template === 'pasangRima'">
      <p class="text-sm font-bold mb-1">Pasangan kata berima (kiri ↔ kanan; satu kata hanya boleh dipakai sekali)</p>
      <div v-for="(p, i) in d.pasangan" :key="i" class="flex gap-2 mb-2">
        <input v-model="p[0]" class="input" placeholder="Kata kiri" />
        <span class="self-center">↔</span>
        <input v-model="p[1]" class="input" placeholder="Kata kanan" />
        <button class="btn-secondary !px-3" @click="hapus(d.pasangan, i)">✕</button>
      </div>
      <button class="btn-secondary !px-3" @click="d.pasangan.push(['', ''])">+ Pasangan</button>
    </template>

    <!-- Pasang kelompok -->
    <template v-if="template === 'pasangKelompok'">
      <label class="block text-sm font-bold">Kata utama <input v-model="d.utama" class="input mt-1" placeholder="cth: Jahat" /></label>
      <div>
        <p class="text-sm font-bold mb-1">Kelompok rima (kata yang berima dengan kata utama)</p>
        <div v-for="(_, i) in d.kelompok" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.kelompok[i]" class="input" placeholder="Kata berima..." />
          <button class="btn-secondary !px-3" @click="hapus(d.kelompok, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.kelompok.push('')">+ Kata berima</button>
      </div>
      <div>
        <p class="text-sm font-bold mb-1">Pengecoh (kata yang tidak berima)</p>
        <div v-for="(_, i) in d.pengecoh" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.pengecoh[i]" class="input" placeholder="Pengecoh..." />
          <button class="btn-secondary !px-3" @click="hapus(d.pengecoh, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.pengecoh.push('')">+ Pengecoh</button>
      </div>
    </template>

    <!-- Hitung suku kata -->
    <template v-if="template === 'hitungSuku'">
      <p class="text-sm font-bold mb-1">Baris + kunci jumlah suku kata</p>
      <div v-for="(l, i) in d.larik" :key="i" class="flex gap-2 mb-2">
        <input v-model="l.teks" class="input flex-1" placeholder="Baris..." />
        <input v-model.number="l.kunci" type="number" min="0" class="input !w-24" placeholder="Suku" />
        <button class="btn-secondary !px-3" @click="hapus(d.larik, i)">✕</button>
      </div>
      <button class="btn-secondary !px-3" @click="d.larik.push({ teks: '', kunci: 10 })">+ Baris</button>
    </template>

    <!-- Kelompok suku kata -->
    <template v-if="template === 'kelompokSuku'">
      <div>
        <p class="text-sm font-bold mb-1">Keranjang (nama jumlah suku kata)</p>
        <div v-for="(_, i) in d.keranjang" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.keranjang[i]" class="input" placeholder="cth: 9 suku kata" />
          <button class="btn-secondary !px-3" @click="hapus(d.keranjang, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.keranjang.push('')">+ Keranjang</button>
      </div>
      <div>
        <p class="text-sm font-bold mb-1">Baris + keranjang benarnya</p>
        <div v-for="(b, i) in d.baris" :key="i" class="flex gap-2 mb-2">
          <input v-model="b.teks" class="input flex-1" placeholder="Baris..." />
          <select v-model="b.kelompok" class="input !w-auto">
            <option v-for="k in d.keranjang" :key="k" :value="k">{{ k }}</option>
          </select>
          <button class="btn-secondary !px-3" @click="hapus(d.baris, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.baris.push({ teks: '', kelompok: d.keranjang[0] || '' })">+ Baris</button>
      </div>
    </template>

    <!-- Perbaiki suku kata -->
    <template v-if="template === 'perbaikiSuku'">
      <label class="block text-sm font-bold">Baris bermasalah <input v-model="d.baris" class="input mt-1" /></label>
      <label class="block text-sm font-bold">Kata target (harus ada di dalam baris) <input v-model="d.kataTarget" class="input mt-1" /></label>
      <div>
        <p class="text-sm font-bold mb-1">Pilihan kata pengganti (pilih kunci)</p>
        <div v-for="(p, i) in d.pilihan" :key="i" class="flex gap-2 mb-2">
          <label class="flex items-center gap-1 text-sm"><input type="radio" name="perbaiki-kunci" :checked="d.kunci === p" @change="d.kunci = p" /> Kunci</label>
          <input v-model="d.pilihan[i]" class="input flex-1" placeholder="Kata pengganti..." />
          <button class="btn-secondary !px-3" @click="hapus(d.pilihan, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.pilihan.push('')">+ Pilihan</button>
      </div>
      <label class="block text-sm font-bold">Penjelasan (opsional) <input v-model="d.penjelasan" class="input mt-1" /></label>
    </template>

    <!-- Isi rumpang -->
    <template v-if="template === 'isiRumpang'">
      <p class="text-sm text-slate-600">Tulis pantun 4 baris dengan penanda <b>(1) ________</b> dan <b>(2) ________</b> pada baris yang dirumpangkan. Pantun yang sudah terisi kunci ikut dicek sebagai pantun benar saat pra-terbit.</p>
      <input v-for="(_, i) in 4" :key="i" v-model="d.pantun[i]" class="input mb-2" :placeholder="'Baris ' + (i + 1)" />
      <div>
        <p class="text-sm font-bold mb-1">Pilihan kata</p>
        <div v-for="(_, i) in d.pilihan" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.pilihan[i]" class="input" placeholder="Kata..." />
          <button class="btn-secondary !px-3" @click="hapus(d.pilihan, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.pilihan.push('')">+ Pilihan</button>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block text-sm font-bold">Kunci (1)
          <select v-model="d.kunci[1]" class="input mt-1"><option v-for="p in d.pilihan" :key="p" :value="p">{{ p }}</option></select>
        </label>
        <label class="block text-sm font-bold">Kunci (2)
          <select v-model="d.kunci[2]" class="input mt-1"><option v-for="p in d.pilihan" :key="p" :value="p">{{ p }}</option></select>
        </label>
      </div>
      <div>
        <p class="text-sm font-bold mb-1">Alasan rima (opsional)</p>
        <div v-for="(_, i) in d.alasan" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.alasan[i]" class="input" placeholder="Alasan..." />
          <button class="btn-secondary !px-3" @click="hapus(d.alasan, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.alasan.push('')">+ Alasan</button>
      </div>
    </template>

    <!-- Tulis -->
    <template v-if="template === 'tulis'">
      <label class="block text-sm font-bold">Mode tugas
        <select v-model="d.mode" class="input mt-1">
          <option value="kataKunci">Kata kunci — siswa tulis pantun dari kata kunci</option>
          <option value="sampiran">Sampiran disediakan — siswa tulis isi</option>
          <option value="isi">Isi disediakan — siswa tulis sampiran</option>
          <option value="tantangan">Tantangan — siswa putar roda lalu tulis pantun</option>
          <option value="pertanyaan">Pertanyaan — baris akhir harus berupa pertanyaan (?)</option>
          <option value="ajakan">Ajakan — baris akhir harus berupa ajakan</option>
          <option value="bebas">Bebas — siswa tulis pantun bebas</option>
        </select>
      </label>
      <label class="block text-sm font-bold">Instruksi <input v-model="d.instruksi" class="input mt-1" /></label>
      <div v-if="d.mode === 'kataKunci'">
        <p class="text-sm font-bold mb-1">Kata kunci</p>
        <div v-for="(_, i) in d.kataKunci" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.kataKunci[i]" class="input" placeholder="Kata kunci..." />
          <button class="btn-secondary !px-3" @click="hapus(d.kataKunci, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.kataKunci.push('')">+ Kata kunci</button>
      </div>
      <div v-if="d.mode === 'sampiran'">
        <p class="text-sm font-bold mb-1">Sampiran yang disediakan (2 baris)</p>
        <input v-model="d.sampiran[0]" class="input mb-2" placeholder="Sampiran baris 1" />
        <input v-model="d.sampiran[1]" class="input mb-2" placeholder="Sampiran baris 2" />
      </div>
      <div v-if="d.mode === 'isi'">
        <p class="text-sm font-bold mb-1">Isi yang disediakan (2 baris)</p>
        <input v-model="d.isi[0]" class="input mb-2" placeholder="Isi baris 3" />
        <input v-model="d.isi[1]" class="input mb-2" placeholder="Isi baris 4" />
      </div>
      <div v-if="d.mode === 'tantangan'">
        <p class="text-sm font-bold mb-1">Daftar tantangan (diputar lewat roda)</p>
        <div v-for="(_, i) in d.tantangan" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.tantangan[i]" class="input" placeholder="Tantangan..." />
          <button class="btn-secondary !px-3" @click="hapus(d.tantangan, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.tantangan.push('')">+ Tantangan</button>
      </div>
    </template>

    <!-- Refleksi / Apresiasi -->
    <template v-if="template === 'refleksiApresiasi'">
      <p class="text-sm text-slate-600">Pantun refleksi ini ikut dicek sebagai pantun benar saat pra-terbit (4 baris, 8–12 suku kata, a-b-a-b). Kunci isian dipakai di Ruang Refleksi.</p>
      <input v-for="(_, i) in 4" :key="i" v-model="d.pantun[i]" class="input mb-2" :placeholder="'Baris ' + (i + 1)" />
      <div class="grid md:grid-cols-2 gap-2">
        <label class="block text-sm font-bold">Kunci: jumlah baris <input v-model="d.kunci.jumlahBaris" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kunci: baris sampiran <input v-model="d.kunci.sampiran" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kunci: baris isi <input v-model="d.kunci.isi" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kunci: pola sajak <input v-model="d.kunci.sajak" class="input mt-1" placeholder="abab" /></label>
        <label class="block text-sm font-bold">Kunci: bunyi akhir baris 1 & 3 <input v-model="d.kunci.rimaBaris1" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kunci: bunyi akhir baris 2 & 4 <input v-model="d.kunci.rimaBaris2" class="input mt-1" /></label>
        <label class="block text-sm font-bold">Kunci: suku kata baris 3 <input v-model="d.kunci.sukuBaris3" class="input mt-1" /></label>
      </div>
    </template>

    <!-- Evaluasi -->
    <template v-if="template === 'evaluasi'">
      <div>
        <p class="text-sm font-bold mb-1">Pernyataan struktur/kaidah</p>
        <div v-for="(_, i) in d.struktur" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.struktur[i]" class="input" placeholder="Pernyataan..." />
          <button class="btn-secondary !px-3" @click="hapus(d.struktur, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.struktur.push('')">+ Pernyataan</button>
      </div>
      <div>
        <p class="text-sm font-bold mb-1">Pernyataan kreativitas</p>
        <div v-for="(_, i) in d.kreativitas" :key="i" class="flex gap-2 mb-2">
          <input v-model="d.kreativitas[i]" class="input" placeholder="Pernyataan..." />
          <button class="btn-secondary !px-3" @click="hapus(d.kreativitas, i)">✕</button>
        </div>
        <button class="btn-secondary !px-3" @click="d.kreativitas.push('')">+ Pernyataan</button>
      </div>
    </template>

    <!-- Pilih makanan (hanya Paket Bawaan) -->
    <template v-if="template === 'pilihMakanan'">
      <p class="text-sm font-bold mb-1">Makanan (centang bila sehat)</p>
      <div v-for="(m, i) in d.makanan" :key="i" class="flex gap-2 mb-2">
        <input v-model="m.nama" class="input flex-1" placeholder="Nama makanan..." />
        <label class="flex items-center gap-1 text-sm font-bold"><input type="checkbox" v-model="m.sehat" /> Sehat</label>
        <button class="btn-secondary !px-3" @click="hapus(d.makanan, i)">✕</button>
      </div>
      <button class="btn-secondary !px-3" @click="d.makanan.push({ nama: '', sehat: true })">+ Makanan</button>
    </template>

    <p v-if="['eksplorasi4', 'tulis2'].includes(template)" class="text-sm text-slate-500">Isi kontainer ini dikelola lewat daftar misi/tugas di bawah.</p>
  </div>
</template>

<script setup lang="ts">
/**
 * `target` adalah objek tahap/misi/tugas milik judul yang sedang diedit
 * (reaktif di halaman editor). Editor mengubah `target.data` in-place;
 * halaman editor menyimpan seluruh judul lewat tombol Simpan — tidak ada
 * emit bolak-balik, jadi tidak ada loop sinkronisasi.
 */
const props = defineProps<{ template: string; target: { data: Record<string, any> } }>()

const d = computed(() => props.target.data)

function hapus(list: any[], i: number) { list.splice(i, 1) }
</script>
