<template>
  <div class="min-h-screen flex">
    <!-- Sidebar -->
    <aside class="w-64 bg-white text-slate-800 border-r border-slate-200/80 flex-col hidden md:flex shrink-0 min-h-screen sticky top-0 h-screen">
      <div class="p-6 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm shrink-0">
          <span class="material-symbols-outlined text-2xl" aria-hidden="true">auto_stories</span>
        </div>
        <div>
          <p class="font-display text-lg font-extrabold tracking-tight text-primary leading-tight">Kreasi Pantun</p>
          <p class="text-xs text-slate-400">Panel Guru</p>
        </div>
      </div>
      <nav class="flex-1 px-3 space-y-1">
        <template v-for="m in menu" :key="m.id">
          <button @click="tab = m.id"
            :class="['w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center gap-3',
              tab === m.id ? 'bg-pfixed text-primary' : 'text-slate-500 hover:bg-panel']">
            <span class="material-symbols-outlined text-[20px] w-5 text-center" aria-hidden="true">{{ m.icon }}</span>{{ m.label }}
          </button>
        </template>
      </nav>
      <div class="p-4 border-t border-slate-100">
        <p class="text-sm font-bold truncate">{{ user?.nama_lengkap }}</p>
        <p class="text-xs text-slate-400">@{{ user?.username }}</p>
        <button @click="keluar" class="mt-3 w-full text-left px-4 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:bg-panel transition flex items-center gap-2">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span> Keluar
        </button>
      </div>
    </aside>

    <!-- Mobile top bar -->
    <div class="md:hidden fixed top-0 inset-x-0 z-40 bg-white/95 backdrop-blur text-ink px-4 py-3 shadow-[0_1px_8px_rgba(31,42,55,0.06)]">
      <div class="flex items-center justify-between mb-2.5">
        <p class="font-extrabold">Kreasi Pantun <span class="text-slate-400 font-bold text-xs">· Panel Guru</span></p>
        <button @click="keluar" class="px-3 py-1.5 rounded-full text-xs font-bold bg-panel text-primary active:scale-95 transition inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">logout</span> Keluar</button>
      </div>
      <div class="flex gap-1">
        <template v-for="m in menu" :key="m.id">
          <button @click="tab = m.id"
            :class="['flex-1 px-3 py-1.5 rounded-lg text-xs font-bold', tab === m.id ? 'bg-psky text-white' : 'text-slate-500 bg-panel']">{{ m.label }}</button>
        </template>
      </div>
    </div>

    <!-- Main -->
    <main class="flex-1 min-w-0 p-4 md:p-8 pt-32 md:pt-8 max-w-6xl mx-auto w-full">
      <!-- ===== OVERVIEW ===== -->
      <div v-if="tab === 'dash'">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="font-display text-2xl font-extrabold text-ink">Dashboard</h1>
            <p class="text-sm text-slate-500">{{ tanggalHariIni }}</p>
          </div>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div v-for="(s, i) in stats" :key="s.label" class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)]">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wide">{{ s.label }}</p>
                <p class="text-3xl font-extrabold text-slate-900 mt-1">{{ s.nilai }}</p>
                <p class="text-xs text-slate-400 mt-1">{{ s.sub }}</p>
              </div>
              <span class="w-10 h-10 rounded-xl bg-con flex items-center justify-center text-primary shrink-0">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ ikonStat[i] }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- Konten Saya (override per guru): ubah soal, artikel, gambar, video -->
        <NuxtLink to="/guru/konten"
          class="block bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)] mb-6 transition active:scale-[0.99] hover:shadow-md">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0">
              <span class="w-10 h-10 rounded-xl bg-con flex items-center justify-center text-primary shrink-0">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">edit_note</span>
              </span>
              <div class="min-w-0">
                <p class="font-bold text-slate-800">Konten Saya</p>
                <p class="text-xs font-semibold text-slate-400 mt-0.5 leading-relaxed">Ubah soal, artikel, gambar, dan video untuk kelasmu sendiri — peserta didik guru lain tetap melihat konten bawaan.</p>
              </div>
            </div>
            <span class="text-primary font-extrabold text-sm shrink-0">Buka →</span>
          </div>
        </NuxtLink>

        <div class="grid lg:grid-cols-2 gap-4 mb-6">
          <!-- Progres per fenomena -->
          <div class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)]">
            <p class="font-bold text-slate-800 mb-1">Progres per Fenomena</p>
            <p class="text-xs text-slate-400 mb-4">Rata-rata tahap selesai per peserta didik (%)</p>
            <div class="space-y-3">
              <div v-for="f in progresFenomena" :key="f.id">
                <div class="flex justify-between text-xs font-semibold mb-1">
                  <span class="text-slate-600">{{ f.nama }}</span>
                  <span class="text-slate-400">{{ f.persen }}%</span>
                </div>
                <div class="h-2 rounded-full bg-convariant overflow-hidden">
                  <div class="h-full rounded-full transition-all" :style="{ width: f.persen + '%', backgroundColor: f.hex }" />
                </div>
              </div>
            </div>
          </div>
          <!-- Distribusi rekomendasi -->
          <div class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)]">
            <p class="font-bold text-slate-800 mb-1">Kategori Peserta Didik</p>
            <p class="text-xs text-slate-400 mb-4">Berdasarkan progres pengerjaan</p>
            <div class="space-y-3">
              <div v-for="k in distribusi" :key="k.label" class="flex items-center gap-3">
                <span :class="['w-3 h-3 rounded-full', k.warna]"></span>
                <span class="text-sm font-semibold text-slate-600 flex-1">{{ k.label }}</span>
                <span class="text-sm font-extrabold text-slate-900">{{ k.jumlah }}</span>
              </div>
            </div>
            <div class="mt-4 pt-4 border-t border-slate-100">
              <p class="text-xs text-slate-400 leading-relaxed">Kategori dihitung otomatis dari jumlah tahap yang dikerjakan. Bukan penilaian akademik final.</p>
            </div>
          </div>
        </div>

        <!-- Kelas ringkas -->
        <div class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)]">
          <div class="flex items-center justify-between mb-4">
            <p class="font-bold text-slate-800">Kelas Saya</p>
            <button @click="tab = 'kelas'" class="text-sm font-bold text-primary hover:underline">Kelola →</button>
          </div>
          <div v-if="!daftarKelas.length" class="text-sm text-slate-400">Belum ada kelas.</div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div v-for="k in daftarKelas" :key="k.kelas.id" class="border border-convariant/60 bg-conlow rounded-[20px] p-4">
              <p class="font-bold text-slate-800">{{ k.kelas.nama }}</p>
              <p class="text-xs text-slate-400 mt-0.5">{{ k.siswa.length }} peserta didik · {{ rataKelas(k) }}% rata-rata</p>
              <p class="font-mono text-lg font-bold text-primary tracking-widest mt-2">{{ k.kelas.kode }}</p>
            </div>
          </div>
        </div>

        <!-- ===== PANTAU KARYA (pindahan dari /guru/dashboard, 3 Des 2026) ===== -->
        <div class="mt-8">
          <div class="mb-6">
            <span class="pill bg-violet-100 text-violet-700">👩‍🏫 DASHBOARD GURU</span>
            <h2 class="page-title mt-2">Pantau Karya Peserta Didik 📊</h2>
            <p class="page-sub">Lihat semua karya pantun, filter per kelas, dan pantau progres peserta didik.</p>
          </div>

          <!-- Kartu statistik karya -->
          <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
            <div class="card p-4 md:p-5 text-center">
              <div class="text-3xl mb-1">🧑‍🎓</div>
              <p class="font-display text-2xl md:text-3xl font-extrabold text-slate-800">{{ statsKarya.siswa }}</p>
              <p class="text-xs font-bold text-slate-400">PESERTA DIDIK</p>
            </div>
            <div class="card p-4 md:p-5 text-center">
              <div class="text-3xl mb-1">📜</div>
              <p class="font-display text-2xl md:text-3xl font-extrabold text-slate-800">{{ statsKarya.karya }}</p>
              <p class="text-xs font-bold text-slate-400">TOTAL KARYA</p>
            </div>
            <div class="card p-4 md:p-5 text-center">
              <div class="text-3xl mb-1">✅</div>
              <p class="font-display text-2xl md:text-3xl font-extrabold text-violet-600">{{ statsKarya.dinilai }}</p>
              <p class="text-xs font-bold text-slate-400">SUDAH DINILAI</p>
            </div>
            <div class="card p-4 md:p-5 text-center">
              <div class="text-3xl mb-1">⏳</div>
              <p class="font-display text-2xl md:text-3xl font-extrabold text-amber-600">{{ statsKarya.belumDinilai }}</p>
              <p class="text-xs font-bold text-slate-400">BELUM DINILAI</p>
            </div>
            <div class="card p-4 md:p-5 text-center col-span-2 lg:col-span-1">
              <div class="text-3xl mb-1">🪞</div>
              <p class="font-display text-2xl md:text-3xl font-extrabold text-violet-600">{{ statsKarya.refleksi }}</p>
              <p class="text-xs font-bold text-slate-400">REFLEKSI</p>
            </div>
          </div>

          <!-- Filter -->
          <div class="card p-4 md:p-5 mb-6">
            <div class="grid sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1.5">KELAS</label>
                <select v-model="filterKelasKarya" class="input-cute">
                  <option value="">Semua kelas</option>
                  <option v-for="k in namaKelasPantau" :key="k" :value="k">{{ k }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1.5">PENILAIAN</label>
                <select v-model="filterNilai" class="input-cute">
                  <option value="">Semua</option>
                  <option value="sudah">✅ Sudah dinilai</option>
                  <option value="belum">⏳ Belum dinilai</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-500 mb-1.5">CARI NAMA</label>
                <input v-model="cariNama" class="input-cute" placeholder="Ketik nama peserta didik..." autocomplete="off" />
              </div>
            </div>
            <div class="flex items-center justify-between mt-4">
              <p class="text-sm font-bold text-slate-500">Menampilkan {{ karyaTampil.length }} karya</p>
              <button class="btn-soft !px-4 !py-2 text-sm" @click="muat" :disabled="memuat">
                {{ memuat ? 'Memuat...' : '🔄 Muat Ulang' }}
              </button>
            </div>
          </div>

          <!-- Tabel karya -->
          <div class="card p-4 md:p-6 mb-6 overflow-hidden">
            <p class="font-display font-bold text-lg text-slate-700 mb-4">📜 Daftar Karya</p>
            <div v-if="memuat && !karyaTampil.length" class="space-y-3">
              <div v-for="i in 4" :key="i" class="flex items-center gap-4 py-2">
                <SkeletonBlock height="2.5rem" width="2.5rem" borderRadius="9999px" />
                <div class="flex-1 space-y-2">
                  <SkeletonBlock height="1rem" width="40%" />
                  <SkeletonBlock height="0.75rem" width="70%" />
                </div>
                <SkeletonBlock height="1.5rem" width="4rem" borderRadius="9999px" />
              </div>
            </div>
            <div v-else-if="!karyaTampil.length" class="text-center text-slate-400 font-bold py-8">
              {{ galatKarya || 'Belum ada karya yang cocok dengan filter.' }}
            </div>
            <div v-else>
              <!-- Desktop: tabel -->
              <div class="hidden md:block overflow-x-auto">
                <table class="w-full text-sm min-w-[640px]">
                <thead>
                  <tr class="text-left text-xs text-slate-400 border-b border-slate-100">
                    <th class="pb-2 pr-3 font-bold">PESERTA DIDIK</th>
                    <th class="pb-2 pr-3 font-bold">KELAS</th>
                    <th class="pb-2 pr-3 font-bold">FENOMENA</th>
                    <th class="pb-2 pr-3 font-bold">NILAI</th>
                    <th class="pb-2 pr-3 font-bold">TANGGAL</th>
                    <th class="pb-2 font-bold">AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="k in karyaTampil" :key="k.id" class="border-b border-slate-50 last:border-0">
                    <td class="py-2.5 pr-3 font-bold text-slate-700">{{ k.siswa?.nama_lengkap ?? '—' }}</td>
                    <td class="py-2.5 pr-3 font-semibold text-slate-500">{{ k.siswa?.kelas ?? '—' }}</td>
                    <td class="py-2.5 pr-3 font-semibold text-slate-500">{{ fenomenaMap[k.phenomenon_id] ?? '—' }}</td>
                    <td class="py-2.5 pr-3 font-extrabold" :class="k.nilai_guru !== null && k.nilai_guru !== undefined ? 'text-violet-600' : 'text-slate-400'">{{ k.nilai_guru ?? '—' }}</td>
                    <td class="py-2.5 pr-3 font-semibold text-slate-500 whitespace-nowrap">{{ formatTanggal(k.created_at) }}</td>
                    <td class="py-2.5">
                      <span class="inline-flex items-center gap-1.5">
                        <NuxtLink :to="`/guru/karya/${k.id}`" class="btn-soft !px-3 !py-1.5 text-xs whitespace-nowrap">👁️ Lihat</NuxtLink>
                        <span v-if="k.nilai_guru !== null && k.nilai_guru !== undefined" title="Sudah dinilai guru"
                          class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-xs font-extrabold">✓</span>
                      </span>
                    </td>
                  </tr>
                </tbody>
                </table>
              </div>
              <!-- Mobile: kartu karya -->
              <div class="md:hidden space-y-3">
                <NuxtLink v-for="k in karyaTampil" :key="'mk-' + k.id" :to="`/guru/karya/${k.id}`"
                  class="block rounded-2xl border border-slate-100 bg-panel p-4 active:scale-[0.99] transition">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <p class="font-extrabold text-slate-700 truncate">{{ k.siswa?.nama_lengkap ?? '—' }}</p>
                      <p class="text-xs font-bold text-slate-400 mt-0.5 truncate">{{ k.siswa?.kelas ?? '—' }} • {{ fenomenaMap[k.phenomenon_id] ?? '—' }}</p>
                    </div>
                    <span class="pill shrink-0 bg-emerald-100 text-emerald-700">🌟</span>
                  </div>
                  <div class="flex items-center justify-between mt-3">
                    <p class="text-xs font-bold text-slate-400">{{ formatTanggal(k.created_at) }}</p>
                    <p class="text-sm font-extrabold flex items-center gap-1.5">
                      <span v-if="k.nilai_guru !== null && k.nilai_guru !== undefined" class="text-violet-600">Nilai {{ k.nilai_guru }} ✓</span>
                      <span v-else class="text-slate-400">Belum dinilai</span>
                      <span>👁️</span>
                    </p>
                  </div>
                </NuxtLink>
              </div>
            </div>
          </div>

          <!-- Tabel siswa -->
          <div class="card p-4 md:p-6">
            <p class="font-display font-bold text-lg text-slate-700 mb-4">🧑‍🎓 Daftar Peserta Didik</p>
            <div v-if="memuat && !siswaPantau.length" class="space-y-3">
              <div v-for="i in 4" :key="i" class="flex items-center gap-4 py-2">
                <SkeletonBlock height="2.5rem" width="2.5rem" borderRadius="9999px" />
                <div class="flex-1 space-y-2">
                  <SkeletonBlock height="1rem" width="35%" />
                  <SkeletonBlock height="0.75rem" width="55%" />
                </div>
              </div>
            </div>
            <div v-else-if="!siswaPantau.length" class="text-center text-slate-400 font-bold py-8">
              Belum ada peserta didik terdaftar.
            </div>
            <div v-else>
              <!-- Desktop: tabel -->
              <div class="hidden md:block overflow-x-auto">
                <table class="w-full text-sm min-w-[720px]">
                <thead>
                  <tr class="text-left text-xs text-slate-400 border-b border-slate-100">
                    <th class="pb-2 pr-3 font-bold">NAMA</th>
                    <th class="pb-2 pr-3 font-bold">KELAS</th>
                    <th class="pb-2 pr-3 font-bold">JML KARYA</th>
                    <th class="pb-2 pr-3 font-bold">LENCANA</th>
                    <th class="pb-2 font-bold">TERAKHIR AKTIF</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in siswaPantau" :key="s.id" class="border-b border-slate-50 last:border-0">
                    <td class="py-2.5 pr-3 font-bold text-slate-700">{{ s.nama_lengkap }}</td>
                    <td class="py-2.5 pr-3 font-semibold text-slate-500">{{ s.kelas || '—' }}</td>
                    <td class="py-2.5 pr-3"><span class="pill bg-sky-100 text-sky-700">{{ s.jmlKarya }} karya</span></td>
                    <td class="py-2.5 pr-3">
                      <span v-if="(lencanaPerSiswa[s.id] || []).length" class="flex flex-wrap gap-1">
                        <span v-for="fid in lencanaPerSiswa[s.id]" :key="fid" class="pill bg-amber-100 text-amber-700" :title="fenomenaMap[fid] ?? fid">🏅 {{ namaLencana(fid) }}</span>
                      </span>
                      <span v-else class="font-semibold text-slate-400">—</span>
                    </td>
                    <td class="py-2.5 font-semibold text-slate-500 whitespace-nowrap">{{ s.terakhir ? formatTanggal(s.terakhir) : '—' }}</td>
                  </tr>
                </tbody>
                </table>
              </div>
              <!-- Mobile: kartu siswa -->
              <div class="md:hidden space-y-3">
                <div v-for="s in siswaPantau" :key="'ms-' + s.id" class="rounded-2xl border border-slate-100 bg-panel p-4">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <p class="font-extrabold text-slate-700 truncate">{{ s.nama_lengkap }}</p>
                      <p class="text-xs font-bold text-slate-400 mt-0.5">Kelas {{ s.kelas || '—' }}</p>
                    </div>
                    <span class="pill bg-sky-100 text-sky-700 shrink-0">{{ s.jmlKarya }} karya</span>
                  </div>
                  <p class="text-xs font-bold text-slate-400 mt-3">Terakhir aktif: {{ s.terakhir ? formatTanggal(s.terakhir) : '—' }}</p>
                  <p class="text-xs font-bold text-slate-400 mt-1.5">
                    Lencana:
                    <span v-if="(lencanaPerSiswa[s.id] || []).length" class="text-amber-700">{{ (lencanaPerSiswa[s.id] || []).map(namaLencana).join(', ') }}</span>
                    <span v-else>belum ada</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== KELAS ===== -->
      <div v-if="tab === 'kelas'">
        <div class="flex items-center justify-between mb-6">
          <h1 class="font-display text-2xl font-extrabold text-ink">Kelas</h1>
          <button @click="tampilBuat = !tampilBuat" class="bg-psky text-white px-4 py-2 rounded-full text-sm font-display font-bold hover:brightness-105 transition shadow-lg shadow-sky-200">+ Buat Kelas</button>
        </div>
        <div v-if="tampilBuat" class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)] mb-4 flex gap-2">
          <input v-model="namaKelas" class="flex-1 bg-conlow rounded-xl px-4 py-2.5 text-sm font-semibold placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition" placeholder="Nama kelas, contoh: VII-A" />
          <button @click="buatKelas" :disabled="!namaKelas.trim() || membuat" class="bg-psky text-white px-5 rounded-full text-sm font-display font-bold hover:brightness-105 disabled:opacity-40 shadow-lg shadow-sky-200">Buat</button>
        </div>
        <div class="bg-white rounded-[20px] shadow-[0_8px_24px_rgba(31,42,55,0.06)] overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-conlow text-slate-500 text-xs uppercase">
              <tr>
                <th class="text-left px-5 py-3 font-bold">Kelas</th>
                <th class="text-left px-5 py-3 font-bold">Kode</th>
                <th class="text-left px-5 py-3 font-bold">Peserta Didik</th>
                <th class="text-left px-5 py-3 font-bold">Rata-rata</th>
                <th class="text-right px-5 py-3 font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="k in daftarKelas" :key="k.kelas.id" class="hover:bg-conlow/60">
                <td class="px-5 py-3.5 font-bold text-slate-800">{{ k.kelas.nama }}</td>
                <td class="px-5 py-3.5"><span class="font-mono font-bold text-primary tracking-widest">{{ k.kelas.kode }}</span></td>
                <td class="px-5 py-3.5 text-slate-600">{{ k.siswa.length }}</td>
                <td class="px-5 py-3.5 text-slate-600">{{ rataKelas(k) }}%</td>
                <td class="px-5 py-3.5 text-right space-x-2">
                  <button @click="salinKode(k.kelas.kode)" class="text-xs font-bold text-slate-500 hover:text-primary">Salin</button>
                  <button @click="resetKode(k.kelas.id)" class="text-xs font-bold text-slate-500 hover:text-amber-600">Reset</button>
                </td>
              </tr>
              <tr v-if="!daftarKelas.length"><td colspan="5" class="px-5 py-8 text-center text-slate-400">Belum ada kelas.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ===== SISWA ===== -->
      <div v-if="tab === 'siswa'">
        <h1 class="font-display text-2xl font-extrabold text-ink mb-6">Peserta Didik</h1>
        <div class="bg-white rounded-[20px] p-4 shadow-[0_8px_24px_rgba(31,42,55,0.06)] mb-4 flex flex-wrap gap-3">
          <input v-model="cari" class="flex-1 min-w-[200px] bg-conlow rounded-xl px-4 py-2.5 text-sm font-semibold placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition" placeholder="Cari nama atau username..." />
          <select v-model="filterKelas" class="bg-conlow rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 focus:bg-white focus:outline-none focus:shadow-md transition">
            <option value="">Semua kelas</option>
            <option v-for="k in daftarKelas" :key="k.kelas.id" :value="k.kelas.id">{{ k.kelas.nama }}</option>
          </select>
        </div>
        <div class="bg-white rounded-[20px] shadow-[0_8px_24px_rgba(31,42,55,0.06)] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-sm min-w-[640px]">
              <thead class="bg-conlow text-slate-500 text-xs uppercase">
                <tr>
                  <th class="text-left px-5 py-3 font-bold">Peserta Didik</th>
                  <th class="text-left px-5 py-3 font-bold">Kelas</th>
                  <th class="text-left px-5 py-3 font-bold">Progres</th>
                  <th class="text-left px-5 py-3 font-bold">Kategori</th>
                  <th class="text-right px-5 py-3 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="s in siswaTampil" :key="s.id" class="hover:bg-conlow/60">
                  <td class="px-5 py-3.5">
                    <p class="font-bold text-slate-800">{{ s.nama_lengkap }}</p>
                    <p class="text-xs text-slate-400">@{{ s.username }}</p>
                  </td>
                  <td class="px-5 py-3.5 text-slate-600">{{ s.namaKelas }}</td>
                  <td class="px-5 py-3.5">
                    <div class="flex items-center gap-2">
                      <div class="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div class="h-full bg-psky rounded-full" :style="{ width: persen(s) + '%' }" />
                      </div>
                      <span class="text-xs font-bold text-slate-500">{{ totalTahap(s) }}/40</span>
                    </div>
                  </td>
                  <td class="px-5 py-3.5"><span :class="['text-xs font-bold px-2.5 py-1 rounded-full', warnaRekom(rekom(s).k)]">{{ rekom(s).label }}</span></td>
                  <td class="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button @click="lihatKarya(s)" class="text-xs font-bold text-slate-500 hover:text-primary">Karya</button>
                    <!-- Tombol Nilai disembunyikan (3 Des 2026): penilaian lewat detail karya saja. -->
                  </td>
                </tr>
                <tr v-if="!siswaTampil.length"><td colspan="5" class="px-5 py-8 text-center text-slate-400">Tidak ada peserta didik.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Karya tampil inline -->
        <div v-if="karyaAktif" class="bg-white rounded-[20px] p-5 shadow-[0_8px_24px_rgba(31,42,55,0.06)] mt-4">
          <div class="flex items-center justify-between mb-3">
            <p class="font-bold text-slate-800">Karya — {{ karyaAktif.nama }}</p>
            <button @click="karyaAktif = null" class="text-xs font-bold text-slate-400">Tutup ✕</button>
          </div>
          <div v-if="!karyaAktif.list.length" class="text-sm text-slate-400">Belum ada karya.</div>
          <div class="grid md:grid-cols-2 gap-3">
            <div v-for="w in karyaAktif.list" :key="w.id" class="border border-convariant/50 rounded-xl p-4 bg-conlow">
              <div class="flex items-start justify-between gap-2 mb-1">
                <div class="min-w-0">
                  <p class="text-xs font-bold text-primary truncate">{{ w.judul || namaFenomena(w.phenomenon_id) }}</p>
                  <p v-if="w.judul" class="text-[11px] font-bold text-slate-400">{{ namaFenomena(w.phenomenon_id) }}</p>
                </div>
                <span :class="['text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0', w.nilai_guru !== null && w.nilai_guru !== undefined ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500']">{{ w.nilai_guru !== null && w.nilai_guru !== undefined ? `✓ Dinilai: ${w.nilai_guru}` : 'Belum dinilai' }}</span>
              </div>
              <p v-for="i in 4" :key="i" class="font-display font-semibold text-sm" :class="i <= 2 ? 'italic text-slate-600' : 'font-bold text-primary'">{{ w['larik' + i] }}</p>
              <NuxtLink :to="`/guru/karya/${w.id}`" class="inline-block mt-3 text-xs font-bold text-primary hover:underline">👁️ Lihat &amp; Nilai →</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal penilaian -->
    <div v-if="siswaDinilai" class="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" @click.self="siswaDinilai = null">
      <div class="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
        <p class="font-extrabold text-slate-900 mb-1">Penilaian — {{ siswaDinilai.nama_lengkap }}</p>
        <p class="text-xs text-slate-400 mb-4">Tersimpan terpisah, tidak mengubah karya peserta didik.</p>
        <label class="block text-xs font-bold text-slate-500 mb-1">Fenomena</label>
        <select v-model="formFenomena" class="w-full bg-conlow rounded-xl px-3 py-2.5 text-sm font-semibold focus:bg-white focus:outline-none focus:shadow-md transition mb-3">
          <option v-for="f in FENOMENA" :key="f.id" :value="f.id">{{ f.nama }}</option>
        </select>
        <label class="block text-xs font-bold text-slate-500 mb-1">Nilai</label>
        <input v-model="formNilai" class="w-full bg-conlow rounded-xl px-3 py-2.5 text-sm font-semibold focus:bg-white focus:outline-none focus:shadow-md transition mb-3" placeholder="Contoh: 85 / Baik Sekali" />
        <label class="block text-xs font-bold text-slate-500 mb-1">Komentar</label>
        <textarea v-model="formKomentar" rows="3" class="w-full bg-conlow rounded-xl px-3 py-2.5 text-sm font-semibold placeholder:text-muted placeholder:font-medium focus:bg-white focus:outline-none focus:shadow-md transition mb-4" placeholder="Masukan untuk peserta didik..." />
        <p v-if="pesanNilaiError" class="text-xs font-bold text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{{ pesanNilaiError }}</p>
        <div class="flex gap-2">
          <button @click="siswaDinilai = null" class="flex-1 border border-slate-200 rounded-lg py-2.5 text-sm font-bold text-slate-600">Batal</button>
          <button @click="kirimNilai" :disabled="menyimpan" class="flex-1 bg-psky text-white rounded-full py-2.5 text-sm font-display font-bold hover:brightness-105">Simpan</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { FENOMENA } from '~/data/fenomena'
import { HEX_FENOMENA } from '~/utils/fenomena-ui'
import { cariLencana } from '~/data/lencana'

definePageMeta({ layout: 'app', middleware: 'auth-bff' })

const { user, logout } = useAuth()
const supabase = useSupabase()
const menu = [
  { id: 'dash', label: 'Dashboard', icon: 'dashboard' },
  { id: 'kelas', label: 'Kelas', icon: 'school' },
  { id: 'siswa', label: 'Peserta Didik', icon: 'group' },
]
const ikonStat = ['group', 'school', 'trending_up', 'stars']
// Tab awal dari query (?tab=kelas / ?tab=siswa) agar tautan sidebar
// halaman modul mendarat di tab yang dimaksud; default Dashboard.
const tabAwal = useRoute().query.tab
const tab = ref(['dash', 'kelas', 'siswa'].includes(tabAwal as string) ? (tabAwal as string) : 'dash')
const daftarKelas = ref<any[]>([])
const tampilBuat = ref(false)
const namaKelas = ref('')
const membuat = ref(false)
const cari = ref('')
const filterKelas = ref('')
const siswaDinilai = ref<any>(null)
const formFenomena = ref(FENOMENA[0].id)
const formNilai = ref('')
// Pesan error simpan penilaian (tampil di dalam modal; sebelumnya gagal = diam).
const pesanNilaiError = ref('')
const formKomentar = ref('')
const menyimpan = ref(false)
const karyaAktif = ref<any>(null)
// ── Pantau Karya (pindahan dari /guru/dashboard, 3 Des 2026) ──
const daftarKarya = ref<any[]>([])
const lencanaPerSiswa = ref<Record<string, string[]>>({})
const jmlRefleksi = ref(0)
const memuat = ref(false)
const galatKarya = ref('')
const filterKelasKarya = ref('')
const filterNilai = ref('')
const cariNama = ref('')
const fenomenaMap = ref<Record<string, string>>(
  Object.fromEntries(FENOMENA.map(f => [f.id, f.nama])),
)

const tanggalHariIni = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

onMounted(muat)

async function muat() {
  try {
    const r = await $fetch<{ data: { kelas: any[] } }>('/api/v1/guru/siswa')
    daftarKelas.value = r.data.kelas.map(k => ({
      ...k,
      siswa: k.siswa.map((s: any) => ({ ...s, namaKelas: k.kelas.nama, kelasId: k.kelas.id })),
    }))
  } catch {}

  // Pantau Karya (dulu di /guru/dashboard): daftar karya + lencana +
  // hitung refleksi. Satu kegagalan tidak boleh mengosongkan semuanya.
  memuat.value = true
  galatKarya.value = ''
  try {
    const r = await $fetch<{ data: { items: any[] } }>('/api/v1/works?limit=500')
    daftarKarya.value = (r.data.items || []).map(w => ({
      ...w,
      siswa: { nama_lengkap: w.users?.nama_lengkap ?? '—', kelas: w.kelas ?? null },
    }))
  } catch (e) {
    console.error('[panel] karya:', e)
    daftarKarya.value = []
    galatKarya.value = 'Karya belum bisa dimuat. Periksa koneksi lalu tekan Muat Ulang.'
  }
  try {
    const rl = await $fetch<{ data: { per_siswa: Record<string, string[]> } }>('/api/v1/guru/lencana')
    lencanaPerSiswa.value = rl.data.per_siswa || {}
  } catch (e) {
    console.error('[panel] lencana:', e)
    lencanaPerSiswa.value = {}
  }
  if (supabase) {
    try {
      const rr = await supabase.from('refleksi').select('id', { count: 'exact', head: true })
      if (rr.error) throw rr.error
      jmlRefleksi.value = rr.count ?? 0
    } catch (e) { console.error('[panel] refleksi:', e) }
  }
  memuat.value = false
}

const semuaSiswa = computed(() => daftarKelas.value.flatMap(k => k.siswa))
const siswaTampil = computed(() => semuaSiswa.value.filter(s => {
  const c = (s.nama_lengkap + s.username).toLowerCase().includes(cari.value.toLowerCase())
  const k = !filterKelas.value || s.kelasId === filterKelas.value
  return c && k
}))

const stats = computed(() => {
  const n = semuaSiswa.value.length
  const avg = n ? Math.round(semuaSiswa.value.reduce((a, s) => a + persen(s), 0) / n) : 0
  return [
    { label: 'Total Peserta Didik', nilai: n, sub: `${daftarKelas.value.length} kelas` },
    { label: 'Total Kelas', nilai: daftarKelas.value.length, sub: 'kelas aktif' },
    { label: 'Rata-rata Progres', nilai: avg + '%', sub: 'dari 40 tahap' },
    { label: 'Siap Pengayaan', nilai: semuaSiswa.value.filter(s => rekom(s).k === 'siap').length, sub: 'peserta didik' },
  ]
})

const progresFenomena = computed(() => FENOMENA.map(f => {
  const vals = semuaSiswa.value.map(s => new Set((s.progres || []).filter((p: any) => p.phenomenon_id === f.id).map((p: any) => p.stage_id)).size)
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 5 * 100) : 0
  return { id: f.id, nama: f.nama, persen: avg, hex: HEX_FENOMENA[f.warna] || '#0EA5E9' }
}))

// ── Pantau Karya (pindahan dari /guru/dashboard) ──
const statsKarya = computed(() => ({
  siswa: semuaSiswa.value.length,
  karya: daftarKarya.value.length,
  dinilai: daftarKarya.value.filter(k => k.nilai_guru !== null && k.nilai_guru !== undefined).length,
  belumDinilai: daftarKarya.value.filter(k => k.nilai_guru === null || k.nilai_guru === undefined).length,
  refleksi: jmlRefleksi.value,
}))

const namaKelasPantau = computed(() => {
  const set = new Set<string>()
  for (const s of semuaSiswa.value) if (s.namaKelas) set.add(s.namaKelas)
  return [...set].sort()
})

const karyaTampil = computed(() => {
  const q = cariNama.value.toLowerCase().trim()
  return daftarKarya.value.filter(k => {
    if (filterKelasKarya.value && (k.siswa?.kelas ?? '') !== filterKelasKarya.value) return false
    if (filterNilai.value === 'sudah' && (k.nilai_guru === null || k.nilai_guru === undefined)) return false
    if (filterNilai.value === 'belum' && (k.nilai_guru !== null && k.nilai_guru !== undefined)) return false
    if (q && !(k.siswa?.nama_lengkap ?? '').toLowerCase().includes(q)) return false
    return true
  })
})

const siswaPantau = computed(() => {
  const q = cariNama.value.toLowerCase().trim()
  return semuaSiswa.value
    .map(s => {
      const karya = daftarKarya.value.filter(k => k.user_id === s.id)
      const terakhir = karya.length
        ? karya.map(k => k.created_at).sort().reverse()[0]
        : null
      return { ...s, kelas: s.namaKelas ?? null, jmlKarya: karya.length, terakhir }
    })
    .filter(s => {
      if (filterKelasKarya.value && (s.kelas ?? '') !== filterKelasKarya.value) return false
      if (q && !(s.nama_lengkap ?? '').toLowerCase().includes(q)) return false
      return true
    })
})

function formatTanggal(s: string) {
  return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Nama lencana dari fenomenaId (untuk kolom LENCANA). */
function namaLencana(fenomenaId: string): string {
  return cariLencana(fenomenaId)?.nama ?? (fenomenaMap.value[fenomenaId] ?? fenomenaId)
}

const distribusi = computed(() => {
  const hit: Record<string, number> = { kosong: 0, awal: 0, jalan: 0, siap: 0 }
  semuaSiswa.value.forEach(s => hit[rekom(s).k]++)
  return [
    { label: 'Belum mulai', jumlah: hit.kosong, warna: 'bg-slate-300' },
    { label: 'Baru mulai', jumlah: hit.awal, warna: 'bg-amber-400' },
    { label: 'Sedang berkembang', jumlah: hit.jalan, warna: 'bg-sky-400' },
    { label: 'Siap pengayaan', jumlah: hit.siap, warna: 'bg-emerald-400' },
  ]
})

function totalTahap(s: any): number {
  return new Set((s.progres || []).map((p: any) => `${p.phenomenon_id}:${p.stage_id}`)).size
}
function persen(s: any): number { return Math.round(totalTahap(s) / 40 * 100) }
function rataKelas(k: any): number {
  if (!k.siswa.length) return 0
  return Math.round(k.siswa.reduce((a: number, s: any) => a + persen(s), 0) / k.siswa.length)
}
function namaFenomena(id: string) { return FENOMENA.find(f => f.id === id)?.nama || id }
function rekom(s: any): { k: string; label: string } {
  const t = totalTahap(s)
  if (t === 0) return { k: 'kosong', label: 'Belum mulai' }
  if (t < 10) return { k: 'awal', label: 'Baru mulai' }
  if (t < 30) return { k: 'jalan', label: 'Berkembang' }
  return { k: 'siap', label: 'Siap pengayaan' }
}
function warnaRekom(k: string) {
  return { kosong: 'bg-slate-100 text-slate-500', awal: 'bg-amber-100 text-amber-700', jalan: 'bg-sky-100 text-sky-700', siap: 'bg-emerald-100 text-emerald-700' }[k]
}

async function buatKelas() {
  membuat.value = true
  try {
    await $fetch('/api/v1/classes', { method: 'POST', body: { nama: namaKelas.value.trim() } })
    namaKelas.value = ''; tampilBuat.value = false
    await muat()
  } catch {} finally { membuat.value = false }
}
async function resetKode(id: string) {
  if (!confirm('Reset kode? Kode lama tidak bisa dipakai pendaftar baru.')) return
  try { await $fetch(`/api/v1/classes/${id}/reset-code`, { method: 'POST' }); await muat() } catch {}
}
function salinKode(kode: string) {
  navigator.clipboard?.writeText(kode)
  alert(`Kode ${kode} disalin!`)
}
async function lihatKarya(s: any) {
  try {
    const r = await $fetch<{ data: { items: any[] } }>('/api/v1/works?limit=100')
    karyaAktif.value = { nama: s.nama_lengkap, list: (r.data.items || []).filter((w: any) => w.user_id === s.id) }
  } catch { karyaAktif.value = { nama: s.nama_lengkap, list: [] } }
}
async function kirimNilai() {
  menyimpan.value = true
  pesanNilaiError.value = ''
  try {
    await $fetch('/api/v1/guru/evaluasi', {
      method: 'POST',
      body: { user_id: siswaDinilai.value.id, phenomenon_id: formFenomena.value, nilai: formNilai.value, komentar: formKomentar.value },
    })
    siswaDinilai.value = null; formNilai.value = ''; formKomentar.value = ''
    alert('Penilaian tersimpan.')
  } catch {
    // Jangan diam saat gagal (20 Nov 2026): kegagalan simpan sebelumnya
    // tidak terlihat sama sekali — modal tetap terbuka tanpa pesan apa pun.
    pesanNilaiError.value = 'Gagal menyimpan penilaian. Coba lagi ya!'
  } finally { menyimpan.value = false }
}
async function keluar() { await logout() }
</script>
