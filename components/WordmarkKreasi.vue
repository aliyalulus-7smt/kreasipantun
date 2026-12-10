<template>
  <!-- Wordmark KREASI — sama seperti cover halaman login: font Fredoka bold,
       warna per huruf, huruf masuk satu-satu lalu bergoyang pelan.
       Ukuran font diwarisi dari class yang diberikan pemakai. -->
  <span class="font-fredoka font-bold leading-none select-none kreasi-logo" aria-label="Kreasi">
    <span class="kreasi-letter" style="--i:0;color:#2980B9">K</span>
    <span class="kreasi-letter" style="--i:1;color:#27AE60">R</span>
    <span class="kreasi-letter" style="--i:2;color:#F39C12">E</span>
    <span class="kreasi-letter" style="--i:3;color:#E74C3C">A</span>
    <span class="kreasi-letter" style="--i:4;color:#2980B9">S</span>
    <span class="kreasi-letter" style="--i:5;color:#27AE60">I</span>
  </span>
</template>

<style scoped>
.font-fredoka { font-family: Fredoka, sans-serif; }
.kreasi-logo { align-items: center; animation: kreasiFloat 4s ease-in-out 3s infinite; display: inline-flex; justify-content: center; }
.kreasi-letter {
  animation: kreasiLetterIn .65s cubic-bezier(.34,1.56,.64,1) forwards, kreasiLetterIdle 3s ease-in-out 3.2s infinite;
  animation-delay: calc(var(--i) * .12s), calc(3.2s + var(--i) * .04s);
  display: inline-block;
  opacity: 0;
  transform: translateY(25px) scale(.7);
}
@keyframes kreasiLetterIn {
  0% { opacity: 0; transform: translateY(25px) scale(.7); }
  60% { opacity: 1; transform: translateY(-7px) scale(1.08); }
  80% { transform: translateY(3px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes kreasiLetterIdle {
  0%, to { transform: translateY(0) rotate(0); }
  50% { transform: translateY(-3px) rotate(-1deg); }
}
@keyframes kreasiFloat {
  0%, to { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
@media (prefers-reduced-motion: reduce) {
  .kreasi-letter, .kreasi-logo { animation: none !important; }
  .kreasi-letter { opacity: 1; transform: none; }
}
</style>
