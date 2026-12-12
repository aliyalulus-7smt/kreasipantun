/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './plugins/**/*.{js,ts}'
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'cursive'],
        body: ['Nunito', 'sans-serif']
      },
      colors: {
        // Palet "Colorful Clean" (Stitch) — lihat stitch-export/colorful_clean/DESIGN.md
        primary: '#4d7c0f',
        psky: '#65a30d',
        'psky-light': '#84cc16',
        pfixed: '#d9f99d',
        panel: '#f7fee7',
        ink: '#111C29',
        canvas: '#fff9db',
        // Token permukaan persis referensi Stitch (surface-container*)
        conlow: '#f7fee7',
        con: '#ecfccb',
        conhigh: '#e2f9b8',
        convariant: '#d9f99d',
        secfix: '#fde047',
        onsecfix: '#713f12',
        onfixvar: '#3f6212',
        muted: '#64748B',
        onvariant: '#3E4850',
        inverse: '#26313F'
      }
    }
  },
  plugins: []
}
