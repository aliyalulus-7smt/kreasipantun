/**
 * PemainTahap — pratinjau "Coba sebagai Siswa" untuk judul buatan guru.
 * Menampilkan PERSIS tampilan siswa: kunci terkunci berurutan (ditangani
 * halaman pratinjau), kunci jawaban tersembunyi sampai siswa menekan
 * Periksa, gerbang pantun (cekPantunBenar) di tugas tulis, dan cabang
 * Ekspresikan dari penanda "pernah salah" pratinjau.
 * Progres pratinjau disimpan per judul+fenomena+tahap (useJudulGuru),
 * terpisah dari progres lama fenomena:tahap.
 */
<template>
  <div>
    <div v-if="aktivitas" class="card !rounded-3xl p-5">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs font-bold uppercase tracking-wide text-rose-500">{{ tahap.label5E || aktivitas.nama }}</p>
          <h3 class="text-lg font-extrabold">{{ aktivitas.nama }}</h3>
          <p v-if="aktivitas.instruksi" class="text-sm text-slate-600">{{ aktivitas.instruksi }}</p>
          <p v-if="tahap.template === 'eksplorasi4'" class="text-xs font-bold text-sky-600">Misi {{ misiIdx + 1 }} dari {{ misiList.length }}</p>
        </div>
        <span v-if="sudahSelesai" class="badge bg-emerald-100 text-emerald-700">✓ Selesai</span>
      </div>

      <!-- ============ Kenali: artikel / bebas ============ -->
      <div v-if="['artikel', 'bebas'].includes(aktivitas.template)">
        <p class="whitespace-pre-line text-sm leading-relaxed mt-3">{{ aktivitas.data.teks }}</p>
        <div v-for="(p, i) in (aktivitas.data.pertanyaan || [])" :key="i" class="mt-3">
          <p class="text-sm font-bold">💬 {{ p }}</p>
          <textarea v-model="s.kenaliJawaban" rows="2" class="input mt-1" placeholder="Tulis jawabanmu..." />
        </div>
        <button class="btn-primary mt-4" :disabled="sudahSelesai" @click="selesaiAktivitas">Selesai Membaca ✓</button>
      </div>

      <!-- ============ Kenali: video ============ -->
      <div v-else-if="aktivitas.template === 'video'">
        <div v-if="embedUrl" class="aspect-video mt-3 overflow-hidden rounded-2xl bg-slate-900">
          <iframe :src="embedUrl" class="w-full h-full" frameborder="0" allowfullscreen />
        </div>
        <a v-else :href="aktivitas.data.url" target="_blank" class="btn-secondary mt-3">▶️ Buka Video</a>
        <div v-for="(p, i) in (aktivitas.data.pertanyaan || [])" :key="i" class="mt-3">
          <p class="text-sm font-bold">💬 {{ p }}</p>
          <textarea v-model="s.kenaliJawaban" rows="2" class="input mt-1" placeholder="Tulis jawabanmu..." />
        </div>
        <button class="btn-primary mt-4" :disabled="sudahSelesai" @click="selesaiAktivitas">Selesai Menonton ✓</button>
      </div>

      <!-- ============ Kenali: gambar ============ -->
      <div v-else-if="aktivitas.template === 'gambar'">
        <img v-if="aktivitas.data.url" :src="aktivitas.data.url" alt="Gambar fenomena" class="w-full rounded-2xl mt-3 object-cover" />
        <div v-for="(p, i) in (aktivitas.data.pertanyaan || [])" :key="i" class="mt-3">
          <p class="text-sm font-bold">💬 {{ p }}</p>
          <textarea v-model="s.kenaliJawaban" rows="2" class="input mt-1" placeholder="Tulis jawabanmu..." />
        </div>
        <button class="btn-primary mt-4" :disabled="sudahSelesai" @click="selesaiAktivitas">Selesai Mengamati ✓</button>
      </div>

      <!-- ============ Pilah ============ -->
      <div v-else-if="aktivitas.template === 'pilah'">
        <p class="text-sm text-slate-600 mt-2">Ketuk item untuk memindahkan: belum → {{ kelompokA }} → {{ kelompokB }} → belum.</p>
        <div class="grid grid-cols-2 gap-3 mt-3">
          <div v-for="k in [kelompokA, kelompokB]" :key="k" class="rounded-2xl border-2 border-dashed p-3 min-h-[120px]">
            <p class="font-bold text-sm mb-2">{{ k }}</p>
            <button v-for="(it, i) in itemPilah" v-show="s.pilahPenempatan[i] === k" :key="i" class="chip m-1" :class="s.pilahTerbukti.includes(i) ? '!bg-emerald-100 !text-emerald-700' : ''" @click="pindahPilah(i)">{{ it.teks }}</button>
          </div>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button v-for="(it, i) in itemPilah" v-show="!s.pilahPenempatan[i]" :key="'u' + i" class="chip" @click="pindahPilah(i)">{{ it.teks }}</button>
        </div>
        <p v-if="s.pilahPesan" class="mt-3 text-sm font-bold" :class="s.pilahPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.pilahPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.pilahTerbukti.length === itemPilah.length" @click="periksaPilah">Periksa</button>
      </div>

      <!-- ============ Benar–Salah ============ -->
      <div v-else-if="aktivitas.template === 'benarSalah'">
        <div v-for="(it, i) in aktivitas.data.item" :key="i" class="card !rounded-2xl p-4 mt-3">
          <p class="text-sm font-bold">{{ i + 1 }}. {{ it.teks }}</p>
          <div class="flex gap-2 mt-2">
            <button class="btn-secondary !px-4" :disabled="s.bsTerbukti[i]" :class="s.bsJawaban[i] === true ? '!bg-emerald-500 !text-white' : ''" @click="s.bsJawaban[i] = true">✅ Benar</button>
            <button class="btn-secondary !px-4" :disabled="s.bsTerbukti[i]" :class="s.bsJawaban[i] === false ? '!bg-rose-500 !text-white' : ''" @click="s.bsJawaban[i] = false">❌ Salah</button>
            <span v-if="s.bsTerbukti[i]" class="text-emerald-600 font-bold text-sm self-center">✓ Terbukti benar</span>
          </div>
          <p v-if="s.bsTerbukti[i] && it.pembahasan" class="text-xs text-slate-500 mt-2">💡 {{ it.pembahasan }}</p>
        </div>
        <p v-if="s.bsPesan" class="mt-3 text-sm font-bold text-amber-600">{{ s.bsPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.bsTerbukti.every(Boolean)" @click="periksaBenarSalah">Periksa</button>
      </div>

      <!-- ============ Kuis ============ -->
      <div v-else-if="aktivitas.template === 'kuis'">
        <div v-for="(so, i) in aktivitas.data.soal" :key="i" class="card !rounded-2xl p-4 mt-3">
          <p class="text-sm font-bold">{{ i + 1 }}. {{ so.teks }}</p>
          <div class="flex flex-col gap-2 mt-2">
            <button v-for="(p, j) in so.pilihan" :key="j" class="btn-secondary text-left" :disabled="s.kuisTerbukti[i]" :class="s.kuisJawaban[i] === j ? '!bg-sky-500 !text-white' : ''" @click="s.kuisJawaban[i] = j">{{ String.fromCharCode(65 + j) }}. {{ p }}</button>
          </div>
          <p v-if="s.kuisTerbukti[i]" class="text-sm font-bold text-emerald-600 mt-2">✓ Terbukti benar</p>
          <p v-if="s.kuisTerbukti[i] && (so.pembahasan || so.penjelasan)" class="text-xs text-slate-500 mt-1">💡 {{ so.pembahasan || so.penjelasan }}</p>
        </div>
        <p v-if="s.kuisPesan" class="mt-3 text-sm font-bold text-amber-600">{{ s.kuisPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.kuisTerbukti.every(Boolean)" @click="periksaKuis">Periksa</button>
      </div>

      <!-- ============ Susun larik ============ -->
      <div v-else-if="aktivitas.template === 'susun'">
        <p class="text-sm text-slate-600 mt-2">Ketuk baris sesuai urutan yang benar.</p>
        <div class="flex flex-col gap-2 mt-3">
          <button v-for="(b, i) in s.susunUrutan" :key="'u' + i" class="btn-secondary text-left" @click="s.susunUrutan.splice(i, 1)">{{ s.susunUrutan.indexOf(b) + 1 }}. {{ b }} ✕</button>
        </div>
        <div class="flex flex-wrap gap-2 mt-3">
          <button v-for="(b, i) in aktivitas.data.acak" :key="'a' + i" v-show="!s.susunUrutan.includes(b)" class="chip" @click="s.susunUrutan.push(b)">{{ b }}</button>
        </div>
        <p v-if="s.susunPesan" class="mt-3 text-sm font-bold" :class="s.susunPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.susunPesan }}</p>
      </div>

      <!-- ============ Pasang rima ============ -->
      <div v-else-if="aktivitas.template === 'pasangRima'">
        <div class="grid grid-cols-2 gap-3 mt-3">
          <div class="flex flex-col gap-2">
            <button v-for="(k, i) in kiriPool" :key="'k' + i" class="btn-secondary" :class="s.pasangKiri === k ? '!bg-sky-500 !text-white' : ''" @click="s.pasangKiri = s.pasangKiri === k ? '' : k">{{ k }}</button>
          </div>
          <div class="flex flex-col gap-2">
            <button v-for="(k, i) in kananPool" :key="'n' + i" class="btn-secondary" :class="s.pasangKanan === k ? '!bg-sky-500 !text-white' : ''" @click="pasangKanan(k)">{{ k }}</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 mt-3">
          <span v-for="(p, i) in s.pasangPasangan" :key="i" class="chip !bg-violet-100 !text-violet-700">{{ p[0] }} ↔ {{ p[1] }} <button @click="s.pasangPasangan.splice(i, 1)">✕</button></span>
        </div>
        <p v-if="s.pasangPesan" class="mt-3 text-sm font-bold" :class="s.pasangPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.pasangPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.pasangTerbukti.length === aktivitas.data.pasangan.length" @click="periksaPasang">Periksa</button>
      </div>

      <!-- ============ Pasang rima berkelompok ============ -->
      <div v-else-if="aktivitas.template === 'pasangKelompok'">
        <p class="text-sm mt-2">Kata utama: <b class="text-lg">{{ aktivitas.data.utama }}</b> — ketuk semua kata yang berima dengannya.</p>
        <div class="flex flex-wrap gap-2 mt-3">
          <button v-for="k in kataKelompokAcak" :key="k" class="chip" :class="s.kelDipilih.includes(k) ? '!bg-violet-500 !text-white' : ''" @click="toggleKel(k)">{{ k }}</button>
        </div>
        <p v-if="s.kelPesan" class="mt-3 text-sm font-bold" :class="s.kelPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.kelPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai" @click="periksaKelompok">Periksa</button>
      </div>

      <!-- ============ Hitung suku kata ============ -->
      <div v-else-if="aktivitas.template === 'hitungSuku'">
        <div v-for="(l, i) in aktivitas.data.larik" :key="i" class="card !rounded-2xl p-4 mt-3">
          <p class="text-sm font-bold">{{ l.teks }}</p>
          <div class="flex items-center gap-2 mt-2">
            <button class="btn-secondary !px-3" :disabled="s.hitungTerbukti[i]" @click="s.hitungJawaban[i] = Math.max(0, (s.hitungJawaban[i] || 0) - 1)">−</button>
            <span class="text-xl font-extrabold w-10 text-center">👏 {{ s.hitungJawaban[i] || 0 }}</span>
            <button class="btn-secondary !px-3" :disabled="s.hitungTerbukti[i]" @click="s.hitungJawaban[i] = (s.hitungJawaban[i] || 0) + 1">+</button>
            <span v-if="s.hitungTerbukti[i]" class="text-emerald-600 font-bold text-sm">✓ Benar{{ l.pecah ? ' — ' + l.pecah : '' }}</span>
          </div>
        </div>
        <p v-if="s.hitungPesan" class="mt-3 text-sm font-bold text-amber-600">{{ s.hitungPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.hitungTerbukti.every(Boolean)" @click="periksaHitung">Periksa</button>
      </div>

      <!-- ============ Kelompokkan suku kata ============ -->
      <div v-else-if="aktivitas.template === 'kelompokSuku'">
        <div v-for="(b, i) in aktivitas.data.baris" :key="i" class="card !rounded-2xl p-4 mt-3 flex flex-wrap items-center gap-3">
          <p class="text-sm font-bold flex-1">{{ b.teks }}</p>
          <select v-model="s.kelompokPenempatan[i]" :disabled="s.kelompokTerbukti[i]" class="input !w-auto">
            <option value="">— pilih keranjang —</option>
            <option v-for="k in aktivitas.data.keranjang" :key="k" :value="k">{{ k }}</option>
          </select>
          <span v-if="s.kelompokTerbukti[i]" class="text-emerald-600 font-bold text-sm">✓</span>
        </div>
        <p v-if="s.kelompokPesan" class="mt-3 text-sm font-bold text-amber-600">{{ s.kelompokPesan }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.kelompokTerbukti.every(Boolean)" @click="periksaKelompokSuku">Periksa</button>
      </div>

      <!-- ============ Perbaiki suku kata ============ -->
      <div v-else-if="aktivitas.template === 'perbaikiSuku'">
        <p class="text-sm mt-2">Baris bermasalah: <b>{{ aktivitas.data.baris }}</b> (kata yang diganti: <b>{{ aktivitas.data.kataTarget }}</b>)</p>
        <div class="flex flex-wrap gap-2 mt-3">
          <button v-for="p in aktivitas.data.pilihan" :key="p" class="chip" :class="s.perbaikiDipilih === p ? '!bg-sky-500 !text-white' : ''" @click="s.perbaikiDipilih = p">{{ p }}</button>
        </div>
        <p v-if="s.perbaikiHasil" class="mt-3 text-sm font-bold" :class="s.perbaikiHasilOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.perbaikiHasil }}</p>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || !!s.perbaikiTerbukti" @click="periksaPerbaiki">Periksa</button>
      </div>

      <!-- ============ Isi rumpang ============ -->
      <div v-else-if="aktivitas.template === 'isiRumpang'">
        <div class="mt-3 space-y-2">
          <p v-for="(b, i) in aktivitas.data.pantun" :key="i" class="text-sm">
            {{ i + 1 }}. <span v-if="b.includes('(1)')">{{ b.split('(1)')[0] }}<select v-model="s.rumpang1" class="input !inline-block !w-auto !py-1"><option value="">…</option><option v-for="p in aktivitas.data.pilihan" :key="p" :value="p">{{ p }}</option></select>{{ b.split('(1)')[1]?.replace(/^\s*_+/, '') }}</span>
            <span v-else-if="b.includes('(2)')">{{ b.split('(2)')[0] }}<select v-model="s.rumpang2" class="input !inline-block !w-auto !py-1"><option value="">…</option><option v-for="p in aktivitas.data.pilihan" :key="p" :value="p">{{ p }}</option></select>{{ b.split('(2)')[1]?.replace(/^\s*_+/, '') }}</span>
            <span v-else>{{ b }}</span>
          </p>
        </div>
        <p v-if="s.rumpangPesan" class="mt-3 text-sm font-bold" :class="s.rumpangPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.rumpangPesan }}</p>
        <div v-if="s.rumpangTerbukti && aktivitas.data.alasan?.length" class="mt-3 text-xs text-slate-500">
          <p v-for="(a, i) in aktivitas.data.alasan" :key="i">💡 {{ a }}</p>
        </div>
        <button class="btn-primary mt-3" :disabled="sudahSelesai || s.rumpangTerbukti" @click="periksaRumpang">Periksa</button>
      </div>

      <!-- ============ Tulis (tunggal) ============ -->
      <div v-else-if="aktivitas.template === 'tulis'">
        <div v-if="aktivitas.data.kataKunci?.length" class="flex flex-wrap gap-2 mt-3">
          <span class="text-sm font-bold">Kata kunci:</span>
          <span v-for="k in aktivitas.data.kataKunci" :key="k" class="chip !bg-amber-100 !text-amber-700">{{ k }}</span>
        </div>
        <p v-if="aktivitas.data.mode === 'tantangan' && s.tulisTantanganDipilih" class="mt-3 text-sm font-bold text-violet-700">🎯 Tantanganmu: {{ aktivitas.data.tantangan[s.tulisTantanganKe] }}</p>
        <TulisForm :instruksi="aktivitas.instruksi || aktivitas.data.instruksi || 'Tuliskan sebuah pantun.'" :data="aktivitas.data" v-model="s.tulisBaris" :tantangan-ke="s.tulisTantanganKe" :tantangan-dipilih="s.tulisTantanganDipilih" :mode-akhir="modeAkhirTulis" @tantangan="s.tulisTantanganKe = $event; s.tulisTantanganDipilih = true" />
        <button class="btn-primary mt-4" :disabled="sudahSelesai || !tulisValid" @click="simpanTulis">Simpan Karya ✓</button>
      </div>

      <!-- ============ Tulis 2 tugas (Asah) ============ -->
      <div v-else-if="aktivitas.template === 'tulis2'">
        <div class="card !rounded-2xl bg-amber-50 p-4 mt-3">
          <p class="font-bold text-sm">💡 {{ aktivitas.data.tips || 'Tulis isi dulu, baru sampiran' }}</p>
        </div>
        <div v-for="(tg, ti) in aktivitas.data.tugas" :key="ti" class="mt-4">
          <h4 class="font-bold">Tugas {{ ti + 1 }}</h4>
          <div v-if="tg.kataKunci?.length" class="flex flex-wrap gap-2 mt-2">
            <span class="text-sm font-bold">Kata kunci:</span>
            <span v-for="k in tg.kataKunci" :key="k" class="chip !bg-amber-100 !text-amber-700">{{ k }}</span>
          </div>
          <p v-if="tg.mode === 'tantangan' && s.tulis2TantanganDipilih[ti]" class="mt-2 text-sm font-bold text-violet-700">🎯 Tantanganmu: {{ tg.tantangan[s.tulis2TantanganKe[ti]] }}</p>
          <TulisForm :instruksi="tg.instruksi || 'Tuliskan sebuah pantun.'" :data="tg" v-model="s.tulis2Baris[ti]" :tantangan-ke="s.tulis2TantanganKe[ti]" :tantangan-dipilih="s.tulis2TantanganDipilih[ti]" :mode-akhir="modeAkhirTugas(tg)" @tantangan="s.tulis2TantanganKe[ti] = $event; s.tulis2TantanganDipilih[ti] = true" />
        </div>
        <div class="card !rounded-2xl p-4 mt-4">
          <p class="font-bold text-sm mb-2">☑️ Checklist karyaku (centang bila sudah):</p>
          <label v-for="(c, i) in checklist" :key="i" class="flex items-start gap-2 text-sm py-1">
            <input type="checkbox" v-model="s.tulis2Checklist[i]" class="mt-1" /> <span>{{ c }}</span>
          </label>
        </div>
        <button class="btn-primary mt-4" :disabled="sudahSelesai || !tulis2Valid" @click="simpanTulis2">Simpan 2 Karya ✓</button>
      </div>

      <!-- ============ Refleksi / Apresiasi ============ -->
      <div v-else-if="aktivitas.template === 'refleksiApresiasi'">
        <div v-if="pernahSalahFenomena">
          <p class="text-sm mt-2">Kamu pernah salah di Eksplorasi — mari perbaiki lewat <b>Ruang Refleksi</b>.</p>
          <div class="card !rounded-2xl bg-rose-50 p-4 mt-3">
            <p v-for="(b, i) in aktivitas.data.pantun" :key="i" class="italic text-sm">{{ b }}</p>
          </div>
          <div class="grid gap-3 mt-3">
            <label class="text-sm font-bold">Jumlah baris pantun di atas? <input v-model="s.refJumlahBaris" class="input mt-1" /></label>
            <label class="text-sm font-bold">Baris sampiran? <input v-model="s.refSampiran" class="input mt-1" /></label>
            <label class="text-sm font-bold">Baris isi? <input v-model="s.refIsi" class="input mt-1" /></label>
            <label class="text-sm font-bold">Pola sajaknya? <input v-model="s.refSajak" class="input mt-1" /></label>
            <label class="text-sm font-bold">Bunyi akhir baris 1 & 3? <input v-model="s.refRima1" class="input mt-1" /></label>
            <label class="text-sm font-bold">Bunyi akhir baris 2 & 4? <input v-model="s.refRima2" class="input mt-1" /></label>
            <label class="text-sm font-bold">Jumlah suku kata baris 3? <input v-model="s.refSuku3" class="input mt-1" /></label>
          </div>
          <p v-if="s.refPesan" class="mt-3 text-sm font-bold" :class="s.refPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.refPesan }}</p>
          <button class="btn-primary mt-3" :disabled="sudahSelesai" @click="periksaRefleksi">Periksa Refleksi</button>
        </div>
        <div v-else>
          <p class="text-sm mt-2">Kamu menyelesaikan Eksplorasi tanpa pernah salah — selamat datang di <b>Ruang Apresiasi</b>!</p>
          <div class="card !rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 mt-3 text-center">
            <p class="text-4xl">🏅</p>
            <p class="font-extrabold text-lg">{{ fenomena.lencana.nama }}</p>
            <p class="text-sm text-slate-600">{{ fenomena.lencana.pesan }}</p>
            <p class="text-amber-500 tracking-widest mt-1">★★★★★</p>
          </div>
          <button class="btn-primary mt-4" :disabled="sudahSelesai" @click="terimaLencana">Terima Lencana & Lanjut ✓</button>
        </div>
        <SuplemenCard class="mt-4" />
      </div>

      <!-- ============ Evaluasi ============ -->
      <div v-else-if="aktivitas.template === 'evaluasi'">
        <div v-if="!s.evaluasiRapor">
          <p class="font-bold text-sm mt-3">Lembar Refleksi Diri — pilih Ya / Belum untuk tiap pernyataan.</p>
          <div v-for="(st, i) in evaluasiItem" :key="i" class="card !rounded-2xl p-4 mt-2 flex flex-wrap items-center gap-2">
            <p class="text-sm flex-1">{{ st }}</p>
            <button class="btn-secondary !px-3" :class="s.evaluasiJawaban[i] === true ? '!bg-emerald-500 !text-white' : ''" @click="s.evaluasiJawaban[i] = true">Ya</button>
            <button class="btn-secondary !px-3" :class="s.evaluasiJawaban[i] === false ? '!bg-amber-500 !text-white' : ''" @click="s.evaluasiJawaban[i] = false">Belum</button>
          </div>
          <label class="block mt-3 text-sm font-bold">Refleksi bebas (wajib):
            <textarea v-model="s.evaluasiRefleksi" rows="3" class="input mt-1" placeholder="Apa yang kamu pelajari? Apa yang masih sulit?" />
          </label>
          <button class="btn-primary mt-3" :disabled="sudahSelesai || !evaluasiLengkap" @click="s.evaluasiRapor = true">Simpan Evaluasi & Lihat Rapor</button>
        </div>
        <div v-else class="card !rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-5 mt-3 text-center">
          <p class="text-4xl">{{ raporLencana ? '🏅' : '💪' }}</p>
          <p class="font-extrabold text-lg">{{ raporLencana ? fenomena.lencana.nama : raporMotivasi.judul }}</p>
          <p class="text-sm text-slate-600">{{ raporLencana ? fenomena.lencana.pesan : raporMotivasi.isi }}</p>
          <button class="btn-primary mt-4" :disabled="sudahSelesai" @click="selesaiAktivitas">Lanjut ✓</button>
        </div>
      </div>

      <!-- ============ Pilih makanan ============ -->
      <div v-else-if="aktivitas.template === 'pilihMakanan'">
        <p class="text-sm mt-2">{{ aktivitas.data.instruksi || 'Pilih makanan yang sehat dan bergizi, lalu letakkan dalam piringmu!' }}</p>
        <div class="flex flex-wrap gap-2 mt-3">
          <button v-for="m in aktivitas.data.makanan" :key="m.nama" class="chip" :class="s.makananDipilih.includes(m.nama) ? '!bg-emerald-500 !text-white' : ''" @click="toggleMakanan(m.nama)">{{ m.nama }}</button>
        </div>
        <div class="card !rounded-2xl p-4 mt-3">
          <p class="font-bold text-sm">🍽️ Piringmu: {{ s.makananDipilih.join(', ') || '—' }}</p>
        </div>
        <div v-if="s.makananPeriksa">
          <div v-for="(p, i) in (aktivitas.data.pertanyaan || [])" :key="i" class="mt-3">
            <p class="text-sm font-bold">💬 {{ p }}</p>
            <textarea v-model="s.kenaliJawaban" rows="2" class="input mt-1" placeholder="Tulis jawabanmu..." />
          </div>
          <button class="btn-primary mt-3" :disabled="sudahSelesai" @click="selesaiAktivitas">Selesai ✓</button>
        </div>
        <p v-if="s.makananPesan" class="mt-3 text-sm font-bold" :class="s.makananPesanOk ? 'text-emerald-600' : 'text-amber-600'">{{ s.makananPesan }}</p>
        <button v-if="!s.makananPeriksa" class="btn-primary mt-3" :disabled="sudahSelesai" @click="periksaMakanan">Periksa Piringku</button>
      </div>

      <div v-else class="mt-3 text-sm text-slate-500">Template "{{ aktivitas.template }}" belum didukung pratinjau.</div>

      <!-- Ulangi (bila bolehUlang & sudah selesai) -->
      <div v-if="sudahSelesai && tahap.bolehUlang" class="mt-4 border-t pt-3">
        <button class="btn-secondary" @click="ulangiTahap">↻ Kerjakan lagi tahap ini</button>
      </div>
      <p v-else-if="sudahSelesai && !tahap.bolehUlang" class="mt-4 text-xs text-slate-500">Tahap ini tidak bisa diulang (setting guru: bolehUlang mati).</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { cekPantunBenar, bunyiAkhir } from '~/utils/validatePantun'
import { barisAwal, cekAkhir } from '~/utils/tugasTulis'
import { checklistAsah, MOTIVASI_STANDAR, MOTIVASI_TERAKHIR } from '~/data/revisi'
import type { JudulGuru, FenomenaGuru, TahapGuru } from '~/data/judulGuru'
import { progresJudul, tandaiSelesaiJudul, tandaiPernahSalahJudul, beriLencanaJudul, tambahKaryaJudul, simpanProgres } from '~/composables/useJudulGuru'

const props = defineProps<{ judul: JudulGuru; fenomena: FenomenaGuru; tahap: TahapGuru; fenomenaTerakhir?: boolean }>()
const emit = defineEmits<{ (e: 'selesai'): void; (e: 'perubahan'): void }>()

const misiIdx = ref(0)
const misiList = computed(() => props.tahap.template === 'eksplorasi4' ? (props.tahap.data.misi || []) : [])
const aktivitas = computed(() => {
  if (props.tahap.template === 'eksplorasi4') {
    const m = misiList.value[misiIdx.value]
    return m ? { nama: m.nama, template: m.template, data: m.data, instruksi: m.instruksi || '' } : null
  }
  return { nama: props.tahap.nama, template: props.tahap.template, data: props.tahap.data || {}, instruksi: '' }
})

const kunciProgres = computed(() => `${props.fenomena.id}:${props.tahap.id}`)
const sudahSelesai = computed(() => !!progresJudul(props.judul.id).selesai[kunciProgres.value])
const pernahSalahFenomena = computed(() => !!progresJudul(props.judul.id).pernahSalah[props.fenomena.id])
const raporLencana = computed(() => progresJudul(props.judul.id).lencana.includes(props.fenomena.id))
const raporMotivasi = computed(() => props.fenomenaTerakhir ? MOTIVASI_TERAKHIR : MOTIVASI_STANDAR)

const s = reactive({
  kenaliJawaban: '', pilahPenempatan: [] as string[], pilahTerbukti: [] as number[], pilahPesan: '', pilahPesanOk: false,
  bsJawaban: [] as (boolean | null)[], bsTerbukti: [] as boolean[], bsPesan: '',
  kuisJawaban: [] as (number | null)[], kuisTerbukti: [] as boolean[], kuisPesan: '',
  susunUrutan: [] as string[], susunPesan: '', susunPesanOk: false,
  pasangKiri: '', pasangKanan: '', pasangPasangan: [] as [string, string][], pasangTerbukti: [] as number[], pasangPesan: '', pasangPesanOk: false,
  kelDipilih: [] as string[], kelPesan: '', kelPesanOk: false,
  hitungJawaban: [] as (number | null)[], hitungTerbukti: [] as boolean[], hitungPesan: '',
  kelompokPenempatan: [] as string[], kelompokTerbukti: [] as boolean[], kelompokPesan: '',
  perbaikiDipilih: '', perbaikiTerbukti: false, perbaikiHasil: '', perbaikiHasilOk: false,
  rumpang1: '', rumpang2: '', rumpangTerbukti: false, rumpangPesan: '', rumpangPesanOk: false,
  tulisBaris: ['', '', '', ''] as string[], tulisTantanganKe: 0, tulisTantanganDipilih: false,
  tulis2Baris: [['', '', '', ''], ['', '', '', '']] as string[][], tulis2TantanganKe: [0, 0], tulis2TantanganDipilih: [false, false], tulis2Checklist: [false, false, false, false],
  refJumlahBaris: '', refSampiran: '', refIsi: '', refSajak: '', refRima1: '', refRima2: '', refSuku3: '', refPesan: '', refPesanOk: false,
  evaluasiJawaban: [] as (boolean | null)[], evaluasiRefleksi: '', evaluasiRapor: false,
  makananDipilih: [] as string[], makananPeriksa: false, makananPesan: '', makananPesanOk: false,
})

function resetAktivitas() {
  const a = aktivitas.value
  if (!a) return
  const d = a.data || {}
  s.kenaliJawaban = ''
  s.pilahPenempatan = (d.item || []).map(() => '')
  s.pilahTerbukti = []; s.pilahPesan = ''
  s.bsJawaban = (d.item || []).map(() => null); s.bsTerbukti = (d.item || []).map(() => false); s.bsPesan = ''
  s.kuisJawaban = (d.soal || []).map(() => null); s.kuisTerbukti = (d.soal || []).map(() => false); s.kuisPesan = ''
  s.susunUrutan = []; s.susunPesan = ''
  s.pasangKiri = ''; s.pasangKanan = ''; s.pasangPasangan = []; s.pasangTerbukti = []; s.pasangPesan = ''
  s.kelDipilih = []; s.kelPesan = ''
  s.hitungJawaban = (d.larik || []).map(() => null); s.hitungTerbukti = (d.larik || []).map(() => false); s.hitungPesan = ''
  s.kelompokPenempatan = (d.baris || []).map(() => ''); s.kelompokTerbukti = (d.baris || []).map(() => false); s.kelompokPesan = ''
  s.perbaikiDipilih = ''; s.perbaikiTerbukti = false; s.perbaikiHasil = ''
  s.rumpang1 = ''; s.rumpang2 = ''; s.rumpangTerbukti = false; s.rumpangPesan = ''
  s.tulisBaris = barisAwal(d); s.tulisTantanganKe = 0; s.tulisTantanganDipilih = false
  s.tulis2Baris = (d.tugas || []).map((tg: any) => barisAwal(tg))
  while (s.tulis2Baris.length < 2) s.tulis2Baris.push(['', '', '', ''])
  s.tulis2TantanganKe = [0, 0]; s.tulis2TantanganDipilih = [false, false]; s.tulis2Checklist = [false, false, false, false]
  s.refJumlahBaris = ''; s.refSampiran = ''; s.refIsi = ''; s.refSajak = ''; s.refRima1 = ''; s.refRima2 = ''; s.refSuku3 = ''; s.refPesan = ''
  s.evaluasiJawaban = evaluasiItem.value.map(() => null); s.evaluasiRefleksi = ''; s.evaluasiRapor = false
  s.makananDipilih = []; s.makananPeriksa = false; s.makananPesan = ''
}
watch(aktivitas, resetAktivitas, { immediate: true })

const embedUrl = computed(() => {
  const url = aktivitas.value?.data?.url || ''
  if (!url) return ''
  return url.replace('youtu.be/', 'www.youtube.com/embed/').replace('watch?v=', 'embed/').split('?')[0]
})
const kelompokA = computed(() => aktivitas.value?.data?.kelompok?.[0] || 'Kelompok A')
const kelompokB = computed(() => aktivitas.value?.data?.kelompok?.[1] || 'Kelompok B')
const itemPilah = computed(() => aktivitas.value?.data?.item || [])
const kiriPool = computed(() => {
  const pas = aktivitas.value?.data?.pasangan || []
  const terbukti = new Set(s.pasangTerbukti)
  const dipakai = new Set(s.pasangPasangan.map(p => p[0]))
  return pas.map((p: any) => p[0]).filter((k: string, i: number) => !terbukti.has(i) && !dipakai.has(k))
})
const kananPool = computed(() => {
  const pas = aktivitas.value?.data?.pasangan || []
  const terbukti = new Set(s.pasangTerbukti)
  const dipakai = new Set(s.pasangPasangan.map(p => p[1]))
  return pas.map((p: any) => p[1]).filter((k: string, i: number) => !terbukti.has(i) && !dipakai.has(k))
})
const kataKelompokAcak = computed(() => {
  const d = aktivitas.value?.data || {}
  return [...(d.kelompok || []), ...(d.pengecoh || [])]
})
const evaluasiItem = computed(() => {
  const d = aktivitas.value?.data || {}
  if (Array.isArray(d.struktur) || Array.isArray(d.kreativitas)) return [...(d.struktur || []), ...(d.kreativitas || [])]
  return d.item || []
})
const checklist = computed(() => checklistAsah(props.fenomena.nama))
const modeAkhirTulis = computed(() => {
  const m = aktivitas.value?.data?.mode
  if (m === 'pertanyaan') return 'tanya' as const
  if (m === 'ajakan') return 'ajakan' as const
  return null
})
function modeAkhirTugas(tg: any) {
  if (tg.mode === 'pertanyaan') return 'tanya' as const
  if (tg.mode === 'ajakan') return 'ajakan' as const
  return null
}
const tulisValid = computed(() => {
  const c = cekPantunBenar(s.tulisBaris)
  const akhir = cekAkhir(s.tulisBaris, modeAkhirTulis.value)
  const tantanganOk = aktivitas.value?.data?.mode !== 'tantangan' || s.tulisTantanganDipilih
  return c.valid && akhir.ok && tantanganOk
})
const tulis2Valid = computed(() => {
  const tugas = aktivitas.value?.data?.tugas || []
  if (tugas.length !== 2) return false
  const ok = tugas.every((tg: any, i: number) => cekPantunBenar(s.tulis2Baris[i]).valid && cekAkhir(s.tulis2Baris[i], modeAkhirTugas(tg)).ok && (tg.mode !== 'tantangan' || s.tulis2TantanganDipilih[i]))
  return ok && s.tulis2Checklist.every(Boolean)
})
const evaluasiLengkap = computed(() => s.evaluasiJawaban.length > 0 && s.evaluasiJawaban.every(v => v !== null) && s.evaluasiRefleksi.trim().length > 0)

function tandaiSalah() { tandaiPernahSalahJudul(props.judul.id, props.fenomena.id); emit('perubahan') }
function selesaiAktivitas() {
  if (props.tahap.template === 'eksplorasi4' && misiIdx.value < misiList.value.length - 1) {
    misiIdx.value++
    return
  }
  tandaiSelesaiJudul(props.judul.id, props.fenomena.id, props.tahap.id)
  emit('perubahan')
  emit('selesai')
}
function ulangiTahap() {
  const p = progresJudul(props.judul.id)
  delete p.selesai[kunciProgres.value]
  simpanProgres(props.judul.id, p)
  resetAktivitas()
  emit('perubahan')
}

function pindahPilah(i: number) {
  if (s.pilahTerbukti.includes(i)) return
  const cur = s.pilahPenempatan[i]
  s.pilahPenempatan[i] = cur === '' ? kelompokA.value : cur === kelompokA.value ? kelompokB.value : ''
}
function periksaPilah() {
  const item = itemPilah.value
  let salah = false
  item.forEach((it: any, i: number) => {
    if (s.pilahTerbukti.includes(i)) return
    if (s.pilahPenempatan[i] === it.kelompok) s.pilahTerbukti.push(i)
    else { salah = true; s.pilahPenempatan[i] = '' }
  })
  if (salah) { tandaiSalah(); s.pilahPesan = 'Ada yang belum tepat — yang salah dikembalikan, yang benar terkunci. Coba lagi!'; s.pilahPesanOk = false }
  else { s.pilahPesan = 'Semua tepat! ✓'; s.pilahPesanOk = true }
  if (s.pilahTerbukti.length === item.length) selesaiAktivitas()
}
function periksaBenarSalah() {
  const item = aktivitas.value?.data?.item || []
  let salah = false
  item.forEach((it: any, i: number) => {
    if (s.bsTerbukti[i]) return
    if (s.bsJawaban[i] === it.benar) s.bsTerbukti[i] = true
    else { salah = true; s.bsJawaban[i] = null }
  })
  if (salah) { tandaiSalah(); s.bsPesan = 'Ada jawaban yang belum tepat — yang salah dihapus, yang benar terkunci.' }
  else s.bsPesan = ''
  if (s.bsTerbukti.every(Boolean)) selesaiAktivitas()
}
function periksaKuis() {
  const soal = aktivitas.value?.data?.soal || []
  let salah = false
  soal.forEach((so: any, i: number) => {
    if (s.kuisTerbukti[i]) return
    if (s.kuisJawaban[i] === so.kunci) s.kuisTerbukti[i] = true
    else { salah = true; s.kuisJawaban[i] = null }
  })
  if (salah) { tandaiSalah(); s.kuisPesan = 'Ada jawaban yang belum tepat — yang salah dihapus, yang benar terkunci.' }
  else s.kuisPesan = ''
  if (s.kuisTerbukti.every(Boolean)) selesaiAktivitas()
}
watch(() => [...s.susunUrutan], (u) => {
  if (u.length !== 4) return
  const benar = aktivitas.value?.data?.benar || []
  if (u.join('|') === benar.join('|')) { s.susunPesan = 'Urutan benar! ✓'; s.susunPesanOk = true; selesaiAktivitas() }
  else { tandaiSalah(); s.susunPesan = 'Urutan belum tepat — coba lagi!'; s.susunPesanOk = false; s.susunUrutan = [] }
})
function pasangKanan(k: string) {
  if (!s.pasangKiri) { s.pasangKanan = k; return }
  if (s.pasangKiri === k) return
  s.pasangPasangan.push([s.pasangKiri, k])
  s.pasangKiri = ''; s.pasangKanan = ''
}
function periksaPasang() {
  const pas = aktivitas.value?.data?.pasangan || []
  let salah = false
  const benarBaru: number[] = []
  s.pasangPasangan.forEach(([l, r]) => {
    const idx = pas.findIndex((p: any) => p[0] === l && p[1] === r)
    if (idx >= 0 && !s.pasangTerbukti.includes(idx)) benarBaru.push(idx)
    else if (idx < 0) salah = true
  })
  s.pasangTerbukti.push(...benarBaru)
  s.pasangPasangan = s.pasangPasangan.filter(([l, r]) => pas.findIndex((p: any) => p[0] === l && p[1] === r) >= 0 && !s.pasangTerbukti.includes(pas.findIndex((p: any) => p[0] === l && p[1] === r)))
  if (salah) { tandaiSalah(); s.pasangPesan = 'Ada pasangan yang belum tepat — pasangan salah dilepas, yang benar terkunci.'; s.pasangPesanOk = false }
  else { s.pasangPesan = 'Semua pasangan tepat! ✓'; s.pasangPesanOk = true }
  if (s.pasangTerbukti.length === pas.length) selesaiAktivitas()
}
function toggleKel(k: string) {
  const i = s.kelDipilih.indexOf(k)
  if (i >= 0) s.kelDipilih.splice(i, 1)
  else s.kelDipilih.push(k)
}
function periksaKelompok() {
  const kel = new Set(aktivitas.value?.data?.kelompok || [])
  const pil = new Set(s.kelDipilih)
  const ok = kel.size === pil.size && [...kel].every(k => pil.has(k))
  if (ok) { s.kelPesan = 'Semua kata berima terpilih! ✓'; s.kelPesanOk = true; selesaiAktivitas() }
  else { tandaiSalah(); s.kelPesan = 'Belum tepat — periksa lagi kata yang berima dengan kata utama.'; s.kelPesanOk = false }
}
function periksaHitung() {
  const larik = aktivitas.value?.data?.larik || []
  let salah = false
  larik.forEach((l: any, i: number) => {
    if (s.hitungTerbukti[i]) return
    if (s.hitungJawaban[i] === l.kunci) s.hitungTerbukti[i] = true
    else { salah = true; s.hitungJawaban[i] = null }
  })
  if (salah) { tandaiSalah(); s.hitungPesan = 'Ada hitungan yang belum tepat — yang salah dihapus, yang benar terkunci.' }
  else s.hitungPesan = ''
  if (s.hitungTerbukti.every(Boolean)) selesaiAktivitas()
}
function periksaKelompokSuku() {
  const baris = aktivitas.value?.data?.baris || []
  let salah = false
  baris.forEach((b: any, i: number) => {
    if (s.kelompokTerbukti[i]) return
    if (s.kelompokPenempatan[i] === b.kelompok) s.kelompokTerbukti[i] = true
    else { salah = true; s.kelompokPenempatan[i] = '' }
  })
  if (salah) { tandaiSalah(); s.kelompokPesan = 'Ada baris yang keranjangnya belum tepat — yang salah dikembalikan.' }
  else s.kelompokPesan = ''
  if (s.kelompokTerbukti.every(Boolean)) selesaiAktivitas()
}
function periksaPerbaiki() {
  const d = aktivitas.value?.data || {}
  if (s.perbaikiDipilih === d.kunci) {
    const baru = d.baris.replace(d.kataTarget, d.kunci)
    const c = cekPantunBenar([baru, '', '', ''])
    s.perbaikiTerbukti = true
    s.perbaikiHasil = `Benar! Baris baru: "${baru}" (${c.suku[0]} suku kata).`
    s.perbaikiHasilOk = true
    selesaiAktivitas()
  } else {
    tandaiSalah()
    s.perbaikiHasil = 'Belum tepat — coba kata pengganti lain.'
    s.perbaikiHasilOk = false
  }
}
function periksaRumpang() {
  const d = aktivitas.value?.data || {}
  const k1 = d.kunci?.[1] ?? d.kunci?.['1']
  const k2 = d.kunci?.[2] ?? d.kunci?.['2']
  if (s.rumpang1 === k1 && s.rumpang2 === k2) {
    s.rumpangTerbukti = true
    s.rumpangPesan = 'Lengkap dan berima! ✓'
    s.rumpangPesanOk = true
    selesaiAktivitas()
  } else {
    tandaiSalah()
    s.rumpangPesan = 'Belum tepat — periksa lagi rima barisnya.'
    s.rumpangPesanOk = false
  }
}
function simpanTulis() {
  tambahKaryaJudul(props.judul.id, props.fenomena.id, [...s.tulisBaris])
  emit('perubahan')
  selesaiAktivitas()
}
function simpanTulis2() {
  s.tulis2Baris.forEach(b => tambahKaryaJudul(props.judul.id, props.fenomena.id, [...b]))
  emit('perubahan')
  selesaiAktivitas()
}
const norm = (v: string) => (v || '').toLowerCase().replace(/[^a-z0-9]/g, '')
function periksaRefleksi() {
  const k = aktivitas.value?.data?.kunci || {}
  const cekRima = (input: string, kunci: string) => norm(input) === norm(kunci) || (!!input && bunyiAkhir(input) === bunyiAkhir(kunci))
  const hasil = [
    norm(s.refJumlahBaris) === norm(String(k.jumlahBaris || '4')),
    norm(s.refSampiran) === norm(k.sampiran || ''),
    norm(s.refIsi) === norm(k.isi || ''),
    norm(s.refSajak) === 'abab',
    cekRima(s.refRima1, k.rimaBaris1 || ''),
    cekRima(s.refRima2, k.rimaBaris2 || ''),
    norm(s.refSuku3) === norm(String(k.sukuBaris3 || '')),
  ]
  if (hasil.every(Boolean)) { s.refPesan = 'Semua isian benar! Refleksimu selesai. ✓'; s.refPesanOk = true; selesaiAktivitas() }
  else { s.refPesan = `Belum semua benar (${hasil.filter(Boolean).length}/7) — periksa lagi isianmu.`; s.refPesanOk = false }
}
function terimaLencana() {
  beriLencanaJudul(props.judul.id, props.fenomena.id)
  emit('perubahan')
  selesaiAktivitas()
}
function toggleMakanan(nama: string) {
  const i = s.makananDipilih.indexOf(nama)
  if (i >= 0) s.makananDipilih.splice(i, 1)
  else s.makananDipilih.push(nama)
}
function periksaMakanan() {
  const m = aktivitas.value?.data?.makanan || []
  const sehat = new Set(m.filter((x: any) => x.sehat).map((x: any) => x.nama))
  const pil = new Set(s.makananDipilih)
  const ok = sehat.size === pil.size && [...sehat].every(n => pil.has(n))
  if (ok) { s.makananPeriksa = true; s.makananPesan = 'Piringmu sehat semua! ✓'; s.makananPesanOk = true }
  else { tandaiSalah(); s.makananPesan = 'Belum tepat — piring sehat hanya berisi makanan sehat.'; s.makananPesanOk = false; s.makananDipilih = [] }
}
</script>
