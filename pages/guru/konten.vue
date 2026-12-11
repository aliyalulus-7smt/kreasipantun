<!--
  Editor Konten Guru (override per guru — opsi A).
  Guru mengubah salinan konten bawaan per fenomena/tahap; yang tidak
  diubah tetap memakai bawaan. Disimpan lewat POST /api/v1/guru/konten
  (divalidasi server); hapus override = kembali ke bawaan.
-->
<template>
  <div class="max-w-5xl mx-auto px-4 py-6 md:py-8">
    <NuxtLink to="/guru" class="inline-flex items-center gap-1 font-display font-bold text-sm text-primary mb-4">
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">keyboard_backspace</span> Dashboard Guru
    </NuxtLink>
    <h1 class="font-display text-2xl font-extrabold text-ink">Konten Saya</h1>
    <p class="text-sm font-semibold text-slate-500 mt-1 leading-relaxed">
      Ubah soal, artikel, gambar, dan video untuk kelasmu sendiri. Peserta Didik di kelas
      guru lain tetap melihat konten bawaan. Tahap yang belum diubah memakai
      konten bawaan aplikasi.
    </p>

    <p v-if="memuat" class="text-center font-bold text-slate-400 py-10">Memuat…</p>
    <p v-if="galat" class="kp-card p-4 mt-4 border-2 !border-rose-300 bg-rose-50 text-sm font-bold text-rose-700">{{ galat }}</p>
    <p v-if="pesan" class="kp-card p-4 mt-4 border-2 !border-emerald-300 bg-emerald-50 text-sm font-bold text-emerald-700">{{ pesan }}</p>

    <!-- Pilih fenomena -->
    <div class="flex flex-wrap gap-2 mt-5">
      <button v-for="(f, i) in FENOMENA" :key="f.id" type="button" @click="fid = f.id"
        :class="['rounded-full px-3.5 py-2 text-xs font-extrabold transition active:scale-95 flex items-center gap-1.5',
          fid === f.id ? 'bg-primary text-white shadow' : 'bg-white text-slate-600 border border-slate-200']">
        {{ f.icon }} F{{ i + 1 }} · {{ f.nama }}
      </button>
    </div>

    <template v-if="!memuat && fenomenaAktif">
      <p class="font-display font-bold text-lg text-ink mt-6 mb-3">
        {{ fenomenaAktif.icon }} {{ fenomenaAktif.nama }}
        <span class="text-sm font-semibold text-slate-400">— {{ fenomenaAktif.tagline }}</span>
      </p>

      <!-- ============ KENALI ============ -->
      <section class="kp-card p-5 mb-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="font-display font-bold text-lg text-slate-700">Kenali Fenomena</h2>
            <p class="text-xs font-semibold text-slate-400 mt-0.5">Stimulus (artikel / video / gambar) + pertanyaan pemantik.</p>
          </div>
          <span :class="['pill shrink-0', statusTahap('kenali') === 'Diubah' ? 'bg-amber-100 text-amber-800' : 'bg-con text-slate-500']">
            {{ statusTahap('kenali') }}
          </span>
        </div>

        <div v-if="editTahap !== 'kenali'" class="mt-4">
          <p class="text-sm font-semibold text-slate-600 leading-relaxed">{{ ringkasanKenali }}</p>
          <div class="flex gap-2 mt-3">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" @click="mulaiUbah('kenali')">✏️ Ubah Kenali</button>
            <button v-if="statusTahap('kenali') === 'Diubah'" type="button" class="btn-soft !px-4 !py-2 text-sm" @click="revert('kenali')">↩️ Kembali ke bawaan</button>
          </div>
        </div>

        <div v-else class="mt-4 space-y-4">
          <label class="block">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Jenis stimulus</span>
            <select v-model="draf.tipe" @change="gantiTipeKenali(draf.tipe)" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none">
              <option value="artikel">Artikel</option>
              <option value="video">Video YouTube</option>
              <option value="gambar">Gambar</option>
              <option value="pilih-makanan">Pilih makanan (Hidup Sehat)</option>
            </select>
          </label>

          <label v-if="draf.tipe === 'artikel'" class="block">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Artikel (paragraf pertama jadi judul)</span>
            <textarea v-model="draf.data.artikel" rows="6" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" placeholder="Tulis artikel…" />
          </label>

          <template v-if="draf.tipe === 'video'">
            <label class="block">
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Link video YouTube</span>
              <input v-model="draf.data.videoUrl" type="url" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" placeholder="https://youtu.be/…" />
            </label>
            <label class="block">
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Judul video</span>
              <input v-model="draf.data.judulVideo" type="text" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" placeholder="Judul video" />
            </label>
          </template>

          <template v-if="draf.tipe === 'gambar'">
            <div>
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Gambar</span>
              <img v-if="draf.data.gambarUrl" :src="draf.data.gambarUrl" alt="Pratinjau gambar" class="w-full max-h-64 object-contain rounded-2xl bg-slate-100 mb-2" />
              <div class="flex gap-2">
                <label class="btn-soft !px-4 !py-2 text-sm cursor-pointer">
                  🖼️ {{ mengunggah ? 'Mengunggah…' : 'Upload gambar' }}
                  <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" :disabled="mengunggah" @change="unggahGambar" />
                </label>
                <input v-model="draf.data.gambarUrl" type="url" class="flex-1 min-w-0 bg-conlow rounded-xl px-4 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="atau tempel link gambar https://…" />
              </div>
              <p class="text-xs font-semibold text-slate-400 mt-1.5">Maks 2 MB, jpg/png/webp. Video tidak di-upload — pakai link YouTube.</p>
            </div>
            <label class="block">
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Catatan foto (opsional)</span>
              <input v-model="draf.data.catatan" type="text" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" placeholder="Keterangan foto" />
            </label>
          </template>

          <template v-if="draf.tipe === 'pilih-makanan'">
            <label class="block">
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Instruksi</span>
              <input v-model="draf.data.instruksi" type="text" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" placeholder="Instruksi memilih makanan" />
            </label>
            <div>
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Daftar makanan (centang yang sehat)</span>
              <div v-for="(m, i) in draf.data.makanan" :key="i" class="flex items-center gap-2 mb-2">
                <input v-model="m.nama" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Nama makanan" />
                <label class="flex items-center gap-1 text-xs font-bold text-slate-600 shrink-0">
                  <input v-model="m.sehat" type="checkbox" class="w-4 h-4" /> Sehat
                </label>
                <button type="button" class="text-rose-500 font-bold px-2 shrink-0" @click="hapusKe(draf.data.makanan, i)">✕</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" @click="draf.data.makanan.push({ nama: '', sehat: false })">+ Tambah makanan</button>
            </div>
          </template>

          <div>
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Pertanyaan pemantik (1–10)</span>
            <div v-for="(p, i) in draf.data.pertanyaan" :key="i" class="flex items-center gap-2 mb-2">
              <span class="text-xs font-bold text-slate-400 shrink-0">{{ i + 1 }}.</span>
              <input v-model="draf.data.pertanyaan[i]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Pertanyaan" />
              <button type="button" class="text-rose-500 font-bold px-2 shrink-0" @click="hapusKe(draf.data.pertanyaan, i)">✕</button>
            </div>
            <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" :disabled="draf.data.pertanyaan.length >= 10" @click="draf.data.pertanyaan.push('')">+ Tambah pertanyaan</button>
          </div>

          <p v-if="galatSimpan" class="text-sm font-bold text-rose-600">{{ galatSimpan }}</p>
          <div class="flex gap-2">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" :disabled="menyimpan" @click="simpan('kenali')">{{ menyimpan ? 'Menyimpan…' : '💾 Simpan Kenali' }}</button>
            <button type="button" class="btn-soft !px-4 !py-2 text-sm" @click="batalUbah()">Batal</button>
          </div>
        </div>
      </section>

      <!-- ============ EKSPLORASI ============ -->
      <section class="kp-card p-5 mb-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="font-display font-bold text-lg text-slate-700">Eksplorasi Fenomena</h2>
            <p class="text-xs font-semibold text-slate-400 mt-0.5">4 misi. Jenis misi tidak bisa diubah; isi misi tertentu bisa diedit.</p>
          </div>
          <span :class="['pill shrink-0', statusTahap('eksplorasi') === 'Diubah' ? 'bg-amber-100 text-amber-800' : 'bg-con text-slate-500']">
            {{ statusTahap('eksplorasi') }}
          </span>
        </div>

        <div v-if="editTahap !== 'eksplorasi'" class="mt-4">
          <ol class="list-decimal list-inside space-y-1 text-sm font-semibold text-slate-600">
            <li v-for="m in ringkasanMisi" :key="m">{{ m }}</li>
          </ol>
          <div class="flex gap-2 mt-3">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" @click="mulaiUbah('eksplorasi')">✏️ Ubah Eksplorasi</button>
            <button v-if="statusTahap('eksplorasi') === 'Diubah'" type="button" class="btn-soft !px-4 !py-2 text-sm" @click="revert('eksplorasi')">↩️ Kembali ke bawaan</button>
          </div>
        </div>

        <div v-else class="mt-4 space-y-5">
          <div v-for="(m, mi) in draf.misi" :key="mi" class="rounded-2xl border border-slate-200 p-4">
            <p class="font-display font-bold text-slate-700">Misi {{ mi + 1 }} · {{ labelTipeMisi(m.tipe) }}</p>
            <label class="block mt-2">
              <span class="block font-bold text-slate-700 mb-1 text-xs">Judul misi</span>
              <input v-model="m.judul" type="text" class="w-full bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" />
            </label>
            <label class="block mt-2">
              <span class="block font-bold text-slate-700 mb-1 text-xs">Instruksi</span>
              <input v-model="m.instruksi" type="text" class="w-full bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" />
            </label>

            <!-- Kuis / pilih tindakan -->
            <template v-if="m.tipe === 'kuis' || m.tipe === 'pilih-tindakan'">
              <div v-for="(s, si) in daftarSoal(m)" :key="si" class="mt-3 rounded-xl bg-conlow p-3">
                <label class="block">
                  <span class="block font-bold text-slate-700 mb-1 text-xs">Soal {{ si + 1 }}</span>
                  <input v-model="s.teks" type="text" class="w-full bg-white rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:outline-none" />
                </label>
                <p class="font-bold text-slate-700 mt-2 mb-1 text-xs">Pilihan (klik lingkaran untuk kunci jawaban)</p>
                <div v-for="(p, pi) in s.pilihan" :key="pi" class="flex items-center gap-2 mb-1.5">
                  <input type="radio" :name="`kunci-${mi}-${si}`" :checked="s.kunci === pi" @change="s.kunci = pi" class="w-4 h-4 shrink-0" />
                  <input v-model="s.pilihan[pi]" type="text" class="flex-1 min-w-0 bg-white rounded-xl px-3 py-1.5 font-semibold text-ink text-sm focus:outline-none" placeholder="Pilihan" />
                  <button type="button" class="text-rose-500 font-bold px-1 shrink-0" :disabled="s.pilihan.length <= 2" @click="s.pilihan.splice(pi, 1); if (s.kunci >= s.pilihan.length) s.kunci = 0">✕</button>
                </div>
                <button type="button" class="btn-soft !px-2.5 !py-1 text-xs" :disabled="s.pilihan.length >= 6" @click="s.pilihan.push('')">+ Pilihan</button>
                <label class="block mt-2">
                  <span class="block font-bold text-slate-700 mb-1 text-xs">Penjelasan (opsional)</span>
                  <input v-model="s.penjelasan" type="text" class="w-full bg-white rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:outline-none" />
                </label>
                <button type="button" class="text-rose-500 text-xs font-bold mt-2" :disabled="daftarSoal(m).length <= 1" @click="hapusKe(daftarSoal(m), si)">Hapus soal ini</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" :disabled="daftarSoal(m).length >= 10" @click="tambahSoal(m)">+ Tambah soal</button>
            </template>

            <!-- Benar-salah -->
            <template v-else-if="m.tipe === 'benar-salah'">
              <div v-for="(s, si) in m.data.pernyataan" :key="si" class="mt-3 rounded-xl bg-conlow p-3">
                <label class="block">
                  <span class="block font-bold text-slate-700 mb-1 text-xs">Pernyataan {{ si + 1 }}</span>
                  <input v-model="s.teks" type="text" class="w-full bg-white rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:outline-none" />
                </label>
                <div class="flex gap-2 mt-2">
                  <button type="button" :class="['px-3 py-1.5 rounded-full text-xs font-bold', s.benar === true ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200']" @click="s.benar = true">✓ Benar</button>
                  <button type="button" :class="['px-3 py-1.5 rounded-full text-xs font-bold', s.benar === false ? 'bg-rose-500 text-white' : 'bg-white text-slate-500 border border-slate-200']" @click="s.benar = false">✕ Salah</button>
                </div>
                <label class="block mt-2">
                  <span class="block font-bold text-slate-700 mb-1 text-xs">Penjelasan (opsional)</span>
                  <input v-model="s.penjelasan" type="text" class="w-full bg-white rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:outline-none" />
                </label>
                <button type="button" class="text-rose-500 text-xs font-bold mt-2" :disabled="m.data.pernyataan.length <= 1" @click="hapusKe(m.data.pernyataan, si)">Hapus pernyataan ini</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" :disabled="m.data.pernyataan.length >= 10" @click="m.data.pernyataan.push({ teks: '', benar: true, penjelasan: '' })">+ Tambah pernyataan</button>
            </template>

            <!-- Pilah -->
            <template v-else-if="m.tipe === 'pilah'">
              <label class="block mt-2">
                <span class="block font-bold text-slate-700 mb-1 text-xs">Kelompok (pisahkan dengan koma)</span>
                <input :value="m.data.kelompok.join(', ')" type="text" class="w-full bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" @input="m.data.kelompok = ($event.target as HTMLInputElement).value.split(',').map((x: string) => x.trim()).filter(Boolean)" />
              </label>
              <div v-for="(it, ii) in m.data.item" :key="ii" class="flex items-center gap-2 mt-2">
                <input v-model="it.teks" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Nama item" />
                <select v-model="it.kelompok" class="bg-conlow rounded-xl px-2 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none shrink-0">
                  <option v-for="k in m.data.kelompok" :key="k" :value="k">{{ k }}</option>
                </select>
                <button type="button" class="text-rose-500 font-bold px-1 shrink-0" :disabled="m.data.item.length <= 1" @click="hapusKe(m.data.item, ii)">✕</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" @click="m.data.item.push({ teks: '', kelompok: m.data.kelompok[0] || '' })">+ Tambah item</button>
            </template>

            <!-- Susun larik -->
            <template v-else-if="m.tipe === 'susun-larik'">
              <p class="text-xs font-semibold text-slate-400 mt-2">Urutkan larik dengan benar (urutan acak dibuat otomatis saat disimpan).</p>
              <div v-for="(b, bi) in m.data.benar" :key="bi" class="flex items-center gap-2 mt-2">
                <span class="text-xs font-bold text-slate-400 shrink-0">{{ bi + 1 }}.</span>
                <input v-model="m.data.benar[bi]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Larik" />
                <button type="button" class="text-rose-500 font-bold px-1 shrink-0" :disabled="m.data.benar.length <= 2" @click="hapusKe(m.data.benar, bi)">✕</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" :disabled="m.data.benar.length >= 8" @click="m.data.benar.push('')">+ Tambah larik</button>
            </template>

            <!-- Hitung suku kata -->
            <template v-else-if="m.tipe === 'hitung-suku-kata'">
              <div v-for="(l, li) in m.data.larik" :key="li" class="flex items-center gap-2 mt-2">
                <input v-model="l.teks" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Larik" />
                <label class="flex items-center gap-1 text-xs font-bold text-slate-600 shrink-0">
                  Suku kata
                  <input v-model.number="l.kunci" type="number" min="1" max="30" class="w-16 bg-conlow rounded-xl px-2 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" />
                </label>
                <button type="button" class="text-rose-500 font-bold px-1 shrink-0" :disabled="m.data.larik.length <= 1" @click="hapusKe(m.data.larik, li)">✕</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" :disabled="m.data.larik.length >= 10" @click="m.data.larik.push({ teks: '', kunci: 8 })">+ Tambah larik</button>
            </template>

            <!-- Pasang rima -->
            <template v-else-if="m.tipe === 'pasang-rima'">
              <label class="block mt-2">
                <span class="block font-bold text-slate-700 mb-1 text-xs">Daftar kata (pisahkan dengan koma)</span>
                <input :value="m.data.kata.join(', ')" type="text" class="w-full bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" @input="m.data.kata = ($event.target as HTMLInputElement).value.split(',').map((x: string) => x.trim()).filter(Boolean)" />
              </label>
              <div v-for="(p, pi) in m.data.pasangan" :key="pi" class="flex items-center gap-2 mt-2">
                <select v-model="p[0]" class="flex-1 min-w-0 bg-conlow rounded-xl px-2 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none">
                  <option v-for="k in m.data.kata" :key="k" :value="k">{{ k }}</option>
                </select>
                <span class="font-bold text-slate-400">↔</span>
                <select v-model="p[1]" class="flex-1 min-w-0 bg-conlow rounded-xl px-2 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none">
                  <option v-for="k in m.data.kata" :key="k" :value="k">{{ k }}</option>
                </select>
                <button type="button" class="text-rose-500 font-bold px-1 shrink-0" :disabled="m.data.pasangan.length <= 1" @click="hapusKe(m.data.pasangan, pi)">✕</button>
              </div>
              <button type="button" class="btn-soft !px-3 !py-1.5 text-xs mt-2" @click="m.data.pasangan.push([m.data.kata[0] || '', m.data.kata[1] || ''])">+ Tambah pasangan</button>
            </template>

            <!-- Tipe lain: hanya judul + instruksi -->
            <template v-else>
              <p class="text-xs font-semibold text-slate-400 mt-2 rounded-xl bg-conlow p-3">
                Isi misi tipe {{ labelTipeMisi(m.tipe) }} belum bisa diubah lewat editor — data bawaan dipertahankan. Judul dan instruksi di atas tetap bisa diubah.
              </p>
            </template>
          </div>

          <p v-if="galatSimpan" class="text-sm font-bold text-rose-600">{{ galatSimpan }}</p>
          <div class="flex gap-2">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" :disabled="menyimpan" @click="simpan('eksplorasi')">{{ menyimpan ? 'Menyimpan…' : '💾 Simpan Eksplorasi' }}</button>
            <button type="button" class="btn-soft !px-4 !py-2 text-sm" @click="batalUbah()">Batal</button>
          </div>
        </div>
      </section>

      <!-- ============ ASAH ============ -->
      <section class="kp-card p-5 mb-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="font-display font-bold text-lg text-slate-700">Asah Kreativitas</h2>
            <p class="text-xs font-semibold text-slate-400 mt-0.5">Tugas tulis pantun. Jenis tugas tidak bisa diubah.</p>
          </div>
          <span :class="['pill shrink-0', statusTahap('asah') === 'Diubah' ? 'bg-amber-100 text-amber-800' : 'bg-con text-slate-500']">
            {{ statusTahap('asah') }}
          </span>
        </div>

        <div v-if="editTahap !== 'asah'" class="mt-4">
          <p class="text-sm font-semibold text-slate-600 leading-relaxed">{{ ringkasanAsah }}</p>
          <div class="flex gap-2 mt-3">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" @click="mulaiUbah('asah')">✏️ Ubah Asah</button>
            <button v-if="statusTahap('asah') === 'Diubah'" type="button" class="btn-soft !px-4 !py-2 text-sm" @click="revert('asah')">↩️ Kembali ke bawaan</button>
          </div>
        </div>

        <div v-else class="mt-4 space-y-4">
          <p class="text-sm font-bold text-slate-700">Jenis tugas: {{ labelTipeAsah(draf.tipe) }}</p>
          <label class="block">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Instruksi</span>
            <textarea v-model="draf.instruksi" rows="2" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" />
          </label>

          <div v-if="draf.tipe === 'tulis-kata-kunci'">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Kata kunci (1–8)</span>
            <div v-for="(k, i) in draf.data.kataKunci" :key="i" class="flex items-center gap-2 mb-2">
              <input v-model="draf.data.kataKunci[i]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Kata kunci" />
              <button type="button" class="text-rose-500 font-bold px-2 shrink-0" :disabled="draf.data.kataKunci.length <= 1" @click="hapusKe(draf.data.kataKunci, i)">✕</button>
            </div>
            <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" :disabled="draf.data.kataKunci.length >= 8" @click="draf.data.kataKunci.push('')">+ Tambah kata kunci</button>
          </div>

          <div v-if="draf.tipe === 'lengkapi-isi'">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Sampiran (1–4 larik)</span>
            <div v-for="(s, i) in draf.data.sampiran" :key="i" class="flex items-center gap-2 mb-2">
              <input v-model="draf.data.sampiran[i]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Larik sampiran" />
              <button type="button" class="text-rose-500 font-bold px-2 shrink-0" :disabled="draf.data.sampiran.length <= 1" @click="hapusKe(draf.data.sampiran, i)">✕</button>
            </div>
            <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" :disabled="draf.data.sampiran.length >= 4" @click="draf.data.sampiran.push('')">+ Tambah sampiran</button>
            <p class="text-xs font-semibold text-slate-400 mt-2">Tambahan rima dipertahankan dari bawaan.</p>
          </div>

          <div v-if="draf.tipe === 'tulis-sampiran'">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Isi pantun (1–4 larik)</span>
            <div v-for="(s, i) in draf.data.isi" :key="i" class="flex items-center gap-2 mb-2">
              <input v-model="draf.data.isi[i]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Larik isi" />
              <button type="button" class="text-rose-500 font-bold px-2 shrink-0" :disabled="draf.data.isi.length <= 1" @click="hapusKe(draf.data.isi, i)">✕</button>
            </div>
            <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" :disabled="draf.data.isi.length >= 4" @click="draf.data.isi.push('')">+ Tambah isi</button>
            <p class="text-xs font-semibold text-slate-400 mt-2">Tambahan rima dipertahankan dari bawaan.</p>
          </div>

          <div v-if="draf.tipe === 'tulis-tantangan'">
            <span class="block font-bold text-slate-700 mb-1.5 text-sm">Tantangan (1–8)</span>
            <div v-for="(t, i) in draf.data.tantangan" :key="i" class="flex items-center gap-2 mb-2">
              <input v-model="draf.data.tantangan[i]" type="text" class="flex-1 min-w-0 bg-conlow rounded-xl px-3 py-2 font-semibold text-ink text-sm focus:bg-white focus:outline-none" placeholder="Tantangan" />
              <button type="button" class="text-rose-500 font-bold px-2 shrink-0" :disabled="draf.data.tantangan.length <= 1" @click="hapusKe(draf.data.tantangan, i)">✕</button>
            </div>
            <button type="button" class="btn-soft !px-3 !py-1.5 text-xs" :disabled="draf.data.tantangan.length >= 8" @click="draf.data.tantangan.push('')">+ Tambah tantangan</button>
          </div>

          <div v-if="draf.tipe === 'tulis-pertanyaan' || draf.tipe === 'tulis-ajakan'">
            <label class="block">
              <span class="block font-bold text-slate-700 mb-1.5 text-sm">Perintah</span>
              <input v-model="draf.data.perintah" type="text" class="w-full bg-conlow rounded-xl px-4 py-3 font-semibold text-ink focus:bg-white focus:outline-none" />
            </label>
          </div>

          <p v-if="galatSimpan" class="text-sm font-bold text-rose-600">{{ galatSimpan }}</p>
          <div class="flex gap-2">
            <button type="button" class="kp-btn-primary !px-4 !py-2 text-sm" :disabled="menyimpan" @click="simpan('asah')">{{ menyimpan ? 'Menyimpan…' : '💾 Simpan Asah' }}</button>
            <button type="button" class="btn-soft !px-4 !py-2 text-sm" @click="batalUbah()">Batal</button>
          </div>
        </div>
      </section>
    </template>

    <!-- Modal konfirmasi kembali ke bawaan -->
    <div v-if="konfirmasiRevert" class="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" @click.self="konfirmasiRevert = ''">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
        <p class="font-extrabold text-slate-900 mb-1">Kembali ke bawaan?</p>
        <p class="text-sm font-semibold text-slate-500 leading-relaxed mb-4">Tahap ini di fenomena {{ fenomenaAktif.nama }} akan kembali memakai konten bawaan aplikasi. Perubahanmu untuk tahap ini akan hilang.</p>
        <div class="flex gap-2">
          <button type="button" @click="konfirmasiRevert = ''" class="flex-1 border border-slate-200 rounded-lg py-2.5 text-sm font-bold text-slate-600">Batal</button>
          <button type="button" @click="jalankanRevert()" :disabled="menyimpan" class="flex-1 bg-rose-500 text-white rounded-full py-2.5 text-sm font-display font-bold hover:brightness-105 disabled:opacity-60">Ya, kembalikan</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { FENOMENA, type IdFenomena } from '~/data/fenomena'
import { REVISI } from '~/data/revisi'

definePageMeta({ layout: 'app', middleware: 'auth-bff' })

type TahapEdit = 'kenali' | 'eksplorasi' | 'asah'

const fid = ref<IdFenomena>('bijak-berteknologi')
const fenomenaAktif = computed(() => FENOMENA.find(f => f.id === fid.value)!)
const revisiAktif = computed(() => REVISI.find(r => r.id === fid.value)!)

const memuat = ref(true)
const galat = ref('')
const pesan = ref('')
// Override milik guru: key `${fenomena_id}:${tahap}` -> { id, konten }
const overrides = ref<Record<string, { id: string; konten: any }>>({})
const editTahap = ref<'' | TahapEdit>('')
const draf = ref<any>(null)
const menyimpan = ref(false)
const galatSimpan = ref('')
const mengunggah = ref(false)
const konfirmasiRevert = ref<'' | TahapEdit>('')

const kunci = (tahap: string) => `${fid.value}:${tahap}`
const statusTahap = (tahap: string) => (overrides.value[kunci(tahap)] ? 'Diubah' : 'Bawaan')

const LABEL_MISI: Record<string, string> = {
  'benar-salah': 'Benar/Salah', pilah: 'Pilah', 'pilih-tindakan': 'Pilih Tindakan',
  kuis: 'Kuis', 'susun-larik': 'Susun Larik', 'pasang-rima': 'Pasang Rima',
  'pasang-rima-kelompok': 'Pasang Rima Berkelompok', 'hitung-suku-kata': 'Hitung Suku Kata',
  'kelompok-suku-kata': 'Kelompok Suku Kata', 'isi-rumpang': 'Isi Rumpang',
  'perbaiki-suku-kata': 'Perbaiki Suku Kata',
}
const labelTipeMisi = (t: string) => LABEL_MISI[t] || t
const LABEL_ASAH: Record<string, string> = {
  'tulis-kata-kunci': 'Tulis dari kata kunci', 'lengkapi-isi': 'Lengkapi isi pantun',
  'tulis-sampiran': 'Tulis sampiran', 'tulis-tantangan': 'Tulis dari tantangan',
  'tulis-pertanyaan': 'Tulis pantun berpertanyaan', 'tulis-ajakan': 'Tulis pantun berajakan',
}
const labelTipeAsah = (t: string) => LABEL_ASAH[t] || t

function salin<T>(v: T): T { return JSON.parse(JSON.stringify(v)) }

function kontenBawaan(tahap: TahapEdit): any {
  if (tahap === 'kenali') return salin(fenomenaAktif.value.tahap.kenali)
  if (tahap === 'eksplorasi') return { misi: salin(revisiAktif.value.misi) }
  return salin(revisiAktif.value.asah)
}

function kontenEfektif(tahap: TahapEdit): any {
  const o = overrides.value[kunci(tahap)]
  return o ? salin(o.konten) : kontenBawaan(tahap)
}

const ringkasanKenali = computed(() => {
  const k = kontenEfektif('kenali')
  const tipe = k.tipe === 'video' ? 'Video' : k.tipe === 'gambar' ? 'Gambar' : k.tipe === 'pilih-makanan' ? 'Pilih makanan' : 'Artikel'
  const tanya = Array.isArray(k.data?.pertanyaan) ? k.data.pertanyaan.length : 0
  return `${tipe} · ${tanya} pertanyaan pemantik.`
})
const ringkasanMisi = computed(() => {
  const m = kontenEfektif('eksplorasi').misi || []
  return m.map((x: any) => `${x.judul || '(tanpa judul)'} (${labelTipeMisi(x.tipe)})`)
})
const ringkasanAsah = computed(() => {
  const a = kontenEfektif('asah')
  return `${labelTipeAsah(a.tipe)} — ${a.instruksi || ''}`
})

function mulaiUbah(tahap: TahapEdit) {
  draf.value = kontenEfektif(tahap)
  editTahap.value = tahap
  galatSimpan.value = ''
}
function batalUbah() {
  editTahap.value = ''
  draf.value = null
  galatSimpan.value = ''
}

/** Daftar soal misi kuis / pilih-tindakan (soal atau situasi). */
function daftarSoal(m: any): any[] {
  if (m.tipe === 'kuis') return m.data.soal || (m.data.soal = [])
  return m.data.situasi || (m.data.situasi = [])
}
function tambahSoal(m: any) {
  daftarSoal(m).push({ teks: '', pilihan: ['', ''], kunci: 0, penjelasan: '' })
}

function acakArr<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function hapusKe(list: any[], i: number) {
  if (Array.isArray(list)) list.splice(i, 1)
}

/** Ganti jenis stimulus Kenali: reset data ke bentuk baru (pertanyaan dipertahankan). */
function gantiTipeKenali(tipe: string) {
  const tanya = Array.isArray(draf.value.data?.pertanyaan) ? draf.value.data.pertanyaan : ['', '']
  const dasar: any = { pertanyaan: tanya }
  if (tipe === 'artikel') dasar.artikel = ''
  if (tipe === 'video') { dasar.videoUrl = ''; dasar.judulVideo = '' }
  if (tipe === 'gambar') { dasar.gambarUrl = ''; dasar.catatan = '' }
  if (tipe === 'pilih-makanan') { dasar.instruksi = ''; dasar.makanan = [] }
  draf.value.tipe = tipe
  draf.value.data = dasar
}

async function simpan(tahap: TahapEdit) {
  menyimpan.value = true
  galatSimpan.value = ''
  try {
    // Susun-larik: urutan acak diturunkan dari urutan benar (diacak ulang).
    if (tahap === 'eksplorasi') {
      for (const m of draf.value.misi || []) {
        if (m.tipe === 'susun-larik' && Array.isArray(m.data?.benar)) {
          m.data.acak = acakArr(m.data.benar)
        }
      }
    }
    const r = await $fetch<{ data: { konten: any } }>('/api/v1/guru/konten', {
      method: 'POST',
      body: { fenomena_id: fid.value, tahap, konten: draf.value },
    })
    overrides.value[kunci(tahap)] = { id: r.data.konten.id, konten: salin(draf.value) }
    editTahap.value = ''
    draf.value = null
    pesan.value = 'Konten tersimpan. Peserta Didik di kelasmu akan melihat versi ini.'
    setTimeout(() => { pesan.value = '' }, 5000)
  } catch (e: any) {
    galatSimpan.value = e?.data?.message || e?.message || 'Gagal menyimpan.'
  } finally {
    menyimpan.value = false
  }
}

/** Buka dialog konfirmasi kembali ke bawaan (dialog dalam aplikasi, bukan confirm() native — supaya bisa diklik di HP dan bisa dites otomatis). */
function revert(tahap: TahapEdit) {
  if (!overrides.value[kunci(tahap)]) return
  konfirmasiRevert.value = tahap
}

async function jalankanRevert() {
  const tahap = konfirmasiRevert.value
  if (!tahap) return
  const o = overrides.value[kunci(tahap)]
  if (!o) { konfirmasiRevert.value = ''; return }
  konfirmasiRevert.value = ''
  menyimpan.value = true
  galatSimpan.value = ''
  try {
    await $fetch(`/api/v1/guru/konten/${o.id}`, { method: 'DELETE' })
    delete overrides.value[kunci(tahap)]
    if (editTahap.value === tahap) batalUbah()
    pesan.value = 'Tahap dikembalikan ke konten bawaan.'
    setTimeout(() => { pesan.value = '' }, 5000)
  } catch {
    galatSimpan.value = 'Gagal mengembalikan ke bawaan.'
  } finally {
    menyimpan.value = false
  }
}

async function unggahGambar(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  mengunggah.value = true
  galatSimpan.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const r = await $fetch<{ data: { url: string } }>('/api/v1/guru/konten/upload', { method: 'POST', body: fd })
    draf.value.data.gambarUrl = r.data.url
  } catch (err: any) {
    galatSimpan.value = err?.data?.message || err?.message || 'Gagal mengunggah gambar.'
  } finally {
    mengunggah.value = false
    input.value = ''
  }
}

watch(fid, () => { editTahap.value = ''; draf.value = null; galatSimpan.value = '' })

onMounted(async () => {
  try {
    const r = await $fetch<{ data: { konten: any[] } }>('/api/v1/guru/konten')
    for (const k of r.data.konten || []) {
      overrides.value[`${k.fenomena_id}:${k.tahap}`] = { id: k.id, konten: k.konten }
    }
  } catch {
    galat.value = 'Gagal memuat daftar konten.'
  } finally {
    memuat.value = false
  }
})
</script>
