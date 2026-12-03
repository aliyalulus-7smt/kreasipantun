<!-- /guru/dashboard sudah digabung ke /guru (Dashboard utama, 3 Des 2026).
     Halaman ini hanya mengalihkan agar tautan lama tidak mati. -->
<template>
  <div />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'app', middleware: 'auth-bff', redirect: '/guru' })
// Cadangan bila redirect di atas tidak jalan: alihkan lewat kode.
await navigateTo('/guru', { replace: true })
</script>
