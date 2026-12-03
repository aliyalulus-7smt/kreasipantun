<template>
  <div class="mb-8">
    <span class="pill bg-violet-100 text-violet-700">👩‍🏫 DASHBOARD GURU</span>
    <h1 class="page-title mt-2">Pantau Karya Siswa 📊</h1>
    <p class="page-sub">Lihat semua karya pantun, filter per kelas, dan pantau progres siswa.</p>
  </div>

  <div v-if="!supabaseReady" class="card p-8 text-center max-w-xl mx-auto">
    <p class="font-bold text-slate-500">Dashboard membutuhkan koneksi Supabase.</p>
  </div>

  <div v-else>
    <!-- Kartu statistik -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
      <div class="card p-4 md:p-5 text-center">
        <div class="text-3xl mb-1">🧑‍🎓</div>
        <p class="font-display text-2xl md:text-3xl font-extrabold text-slate-800">{{ stats.siswa }}</p>
        <p class="text-xs font-bold text-slate-400">SISWA</p>
      </div>
      <div class="card p-4 md:p-5 text-center">
        <div class="text-3xl mb-1">📜</div>
        <p class="font-display text-2xl md:text-3xl font-extrabold text-slate-800">{{ stats.karya }}</p>
        <p class="text-xs font-bold text-slate-400">TOTAL KARYA</p>
      </div>
      <div class="card p-4 md:p-5 text-center">
        <div class="text-3xl mb-1">✅</div>
        <p class="font-display text-2xl md:text-3xl font-extrabold text-violet-600">{{ stats.dinilai }}</p>
        <p class="text-xs font-bold text-slate-400">SUDAH DINILAI</p>
      </div>
      <div class="card p-4 md:p-5 text-center">
        <div class="text-3xl mb-1">⏳</div>
        <p class="font-display text-2xl md:text-3xl font-extrabold text-amber-600">{{ stats.belumDinilai }}</p>
        <p class="text-xs font-bold text-slate-400">BELUM DINILAI</p>
      </div>
      <div class="card p-4 md:p-5 text-center col-span-2 lg:col-span-1">
        <div class="text-3xl mb-1">🪞</div>
        <p class="font-display text-2xl md:text-3xl font-extrabold text-violet-600">{{ stats.refleksi }}</p>
        <p class="text-xs font-bold text-slate-400">REFLEKSI</p>
      </div>
    </div>

    <!-- Filter -->
    <div class="card p-4 md:p-5 mb-6">
      <div class="grid sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-xs font-bold text-slate-500 mb-1.5">KELAS</label>
          <select v-model="filterKelas" class="input-cute">
            <option value="">Semua kelas</option>
            <option v-for="k in daftarKelas" :key="k" :value="k">{{ k }}</option>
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
          <input v-model="cariNama" class="input-cute" placeholder="Ketik nama siswa..." autocomplete="off" />
        </div>
      </div>
      <div class="flex items-center justify-between mt-4">
        <p class="text-sm font-bold text-slate-500">Menampilkan {{ karyaTampil.length }} karya</p>
        <button class="btn-soft !px-4 !py-2 text-sm" @click="muatSemua" :disabled="memuat">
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
              <th class="pb-2 pr-3 font-bold">SISWA</th>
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
                <p class="text-xs font-bold text-slate-400 mt-0.5 truncate">{{ k.siswa?.kelas ?? '—' }} • {{ fenomenaMap[k.fenomena_id] ?? '—' }}</p>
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
      <p class="font-display font-bold text-lg text-slate-700 mb-4">🧑‍🎓 Daftar Siswa</p>
      <div v-if="memuat && !siswaTampil.length" class="space-y-3">
        <div v-for="i in 4" :key="i" class="flex items-center gap-4 py-2">
          <SkeletonBlock height="2.5rem" width="2.5rem" borderRadius="9999px" />
          <div class="flex-1 space-y-2">
            <SkeletonBlock height="1rem" width="35%" />
            <SkeletonBlock height="0.75rem" width="55%" />
          </div>
        </div>
      </div>
      <div v-else-if="!siswaTampil.length" class="text-center text-slate-400 font-bold py-8">
        Belum ada siswa terdaftar.
      </div>
      <div v-else>
        <!-- Desktop: tabel -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-sm min-w-[720px]">
          <thead>
            <tr class="text-left text-xs text-slate-400 border-b border-slate-100">
              <th class="pb-2 pr-3 font-bold">NAMA</th>
              <th class="pb-2 pr-3 font-bold">KELAS</th>
              <th class="pb-2 pr-3 font-bold">NO. ABSEN</th>
              <th class="pb-2 pr-3 font-bold">JML KARYA</th>
              <th class="pb-2 pr-3 font-bold">LENCANA</th>
              <th class="pb-2 font-bold">TERAKHIR AKTIF</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in siswaTampil" :key="s.id" class="border-b border-slate-50 last:border-0">
              <td class="py-2.5 pr-3 font-bold text-slate-700">{{ s.nama_lengkap }}</td>
              <td class="py-2.5 pr-3 font-semibold text-slate-500">{{ s.kelas || '—' }}</td>
              <td class="py-2.5 pr-3 font-semibold text-slate-500">{{ s.no_absen || '—' }}</td>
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
          <div v-for="s in siswaTampil" :key="'ms-' + s.id" class="rounded-2xl border border-slate-100 bg-panel p-4">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="font-extrabold text-slate-700 truncate">{{ s.nama_lengkap }}</p>
                <p class="text-xs font-bold text-slate-400 mt-0.5">Kelas {{ s.kelas || '—' }} • No. absen {{ s.no_absen || '—' }}</p>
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
</template>

<script setup lang="ts">
import { FENOMENA } from '~/data/fenomena'
import { cariLencana } from '~/data/lencana'

definePageMeta({ layout: 'app', middleware: 'auth-bff' })

const supabase = useSupabase()
const supabaseReady = useSupabaseReady()

const memuat = ref(false)
const daftarSiswa = ref<any[]>([])
const daftarKarya = ref<any[]>([])
const lencanaPerSiswa = ref<Record<string, string[]>>({})
// Nama fenomena dari data lokal (phenomenon_id works berupa slug teks).
const fenomenaMap = ref<Record<string, string>>(
  Object.fromEntries(FENOMENA.map(f => [f.id, f.nama])),
)
const jmlRefleksi = ref(0)
const galatKarya = ref('')

const filterKelas = ref('')
const filterNilai = ref('')
const cariNama = ref('')

const stats = computed(() => ({
  siswa: daftarSiswa.value.length,
  karya: daftarKarya.value.length,
  dinilai: daftarKarya.value.filter(k => k.nilai_guru !== null && k.nilai_guru !== undefined).length,
  belumDinilai: daftarKarya.value.filter(k => k.nilai_guru === null || k.nilai_guru === undefined).length,
  refleksi: jmlRefleksi.value,
}))

const daftarKelas = computed(() => {
  const set = new Set<string>()
  for (const s of daftarSiswa.value) if (s.kelas) set.add(s.kelas)
  return [...set].sort()
})

const karyaTampil = computed(() => {
  const q = cariNama.value.toLowerCase().trim()
  return daftarKarya.value.filter(k => {
    if (filterKelas.value && (k.siswa?.kelas ?? '') !== filterKelas.value) return false
    if (filterNilai.value === 'sudah' && (k.nilai_guru === null || k.nilai_guru === undefined)) return false
    if (filterNilai.value === 'belum' && (k.nilai_guru !== null && k.nilai_guru !== undefined)) return false
    if (q && !(k.siswa?.nama_lengkap ?? '').toLowerCase().includes(q)) return false
    return true
  })
})

const siswaTampil = computed(() => {
  const q = cariNama.value.toLowerCase().trim()
  return daftarSiswa.value
    .map(s => {
      const karya = daftarKarya.value.filter(k => k.user_id === s.id)
      const terakhir = karya.length
        ? karya.map(k => k.created_at).sort().reverse()[0]
        : null
      return { ...s, jmlKarya: karya.length, terakhir }
    })
    .filter(s => {
      if (filterKelas.value && (s.kelas ?? '') !== filterKelas.value) return false
      if (q && !(s.nama_lengkap ?? '').toLowerCase().includes(q)) return false
      return true
    })
})

function formatTanggal(s: string) {
  return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Nama lencana dari fenomenaId (untuk kolom perolehan lencana). */
function namaLencana(fenomenaId: string): string {
  return cariLencana(fenomenaId)?.nama ?? (fenomenaMap.value[fenomenaId] ?? fenomenaId)
}

async function muatSemua() {
  memuat.value = true
  galatKarya.value = ''
  // Daftar karya dari tabel works via BFF (role guru: karya siswa di
  // kelasnya, hanya pantun valid). Gagal -> pesan ramah, bukan crash.
  try {
    const r = await $fetch<{ data: { items: any[] } }>('/api/v1/works?limit=500')
    daftarKarya.value = (r.data.items || []).map(w => ({
      ...w,
      siswa: { nama_lengkap: w.users?.nama_lengkap ?? '—', kelas: w.kelas ?? null },
    }))
  } catch (e) {
    console.error('[dashboard] karya:', e)
    daftarKarya.value = []
    galatKarya.value = 'Karya belum bisa dimuat. Periksa koneksi lalu tekan Muat Ulang.'
  }

  // Daftar siswa dari BFF (users + class_members, per kelas guru).
  // DULU query langsung ke tabel lawas `siswa` — tabel itu tidak ada di
  // DB ini, jadi daftar selalu kosong. Endpoint ini sudah ada (dipakai
  // panel guru): { data: { kelas: [{ kelas, siswa: [...] }] } }.
  // Satu kegagalan tidak boleh mengosongkan semuanya.
  try {
    const r = await $fetch<{ data: { kelas: Array<{ kelas: { nama: string }, siswa: any[] }> } }>('/api/v1/guru/siswa')
    daftarSiswa.value = (r.data.kelas || []).flatMap(g =>
      (g.siswa || []).map((s: any) => ({
        id: s.id,
        nama_lengkap: s.nama_lengkap ?? '—',
        no_absen: s.no_absen ?? null,
        kelas: g.kelas?.nama ?? null,
      })),
    )
  } catch (e) { console.error('[dashboard] siswa:', e) }

  if (supabase) {
    try {
      const rr = await supabase.from('refleksi').select('id', { count: 'exact', head: true })
      if (rr.error) throw rr.error
      jmlRefleksi.value = rr.count ?? 0
    } catch (e) { console.error('[dashboard] refleksi:', e) }
  }

  // Perolehan lencana per siswa (server, dari stage ekspresikan) untuk
  // kolom LENCANA di tabel siswa. Gagal -> kolom tampil '—', bukan crash.
  try {
    const rl = await $fetch<{ data: { per_siswa: Record<string, string[]> } }>('/api/v1/guru/lencana')
    lencanaPerSiswa.value = rl.data.per_siswa || {}
  } catch (e) {
    console.error('[dashboard] lencana:', e)
    lencanaPerSiswa.value = {}
  }

  memuat.value = false
}

onMounted(muatSemua)
</script>
