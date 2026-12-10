// Komponen app pasien (dari desain Stitch): header, navigasi bawah, gauge sudut, diagram kaki.
import { esc } from '../lib/util.js';
import { REP } from '../logic/config.js';

export const ikon = (nama, cls = '') => `<span class="material-symbols-outlined ${cls}" aria-hidden="true">${nama}</span>`;

const avatar = `<div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0" role="img" aria-label="Profil Pak Hendra">${ikon('person', 'text-on-primary text-[18px]')}</div>`;

/** Header utama (Beranda/Riwayat): ikon + judul kiri, avatar kanan. */
export function headerTab(judul) {
  return `<header class="fixed top-0 inset-x-0 z-30 bg-surface/90 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-margin max-w-[600px] mx-auto flex items-center justify-between">
      <div class="flex items-center gap-2">${ikon('accessibility_new', 'text-primary text-[28px]')}
        <p class="text-headline-md text-primary tracking-tight">${esc(judul)}</p></div>
      ${avatar}
    </div></header>`;
}

/** Header layar bertumpuk: tombol Kembali, judul tengah, avatar. */
export function headerStack(judul, { kembali = null } = {}) {
  const back = kembali
    ? `<a href="${esc(kembali)}" class="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-1 text-primary-container text-body-lg-bold active:opacity-75">${ikon('arrow_back_ios_new', 'text-[24px]')}<span>Kembali</span></a>`
    : '<div class="w-8"></div>';
  return `<header class="fixed top-0 inset-x-0 z-30 bg-surface/90 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-20 px-margin max-w-[600px] mx-auto flex items-center justify-between gap-2">
      ${back}<h1 class="text-headline-lg text-on-surface truncate flex-1 text-center">${esc(judul)}</h1>${avatar}
    </div></header>`;
}

export function navBawah(aktif) {
  const item = (id, ikonNama, label) => {
    const on = id === aktif;
    return `<a href="#/${id}" ${on ? 'aria-current="page"' : ''} class="flex flex-col items-center justify-center gap-1 min-h-[56px] ${on ? 'text-primary-container font-semibold' : 'text-muted hover:text-on-surface'}">
      ${ikon(ikonNama, 'text-[28px]')}<span class="text-body-md ${on ? 'font-semibold' : ''}">${label}</span></a>`;
  };
  return `<nav class="fixed bottom-0 inset-x-0 z-30 pb-safe bg-surface/95 backdrop-blur-xl shadow-[0_-2px_10px_rgba(0,0,0,0.04)]" aria-label="Navigasi utama">
    <div class="h-[72px] max-w-[600px] mx-auto grid grid-cols-2 px-margin">${item('beranda', 'home', 'Beranda')}${item('riwayat', 'calendar_month', 'Riwayat')}</div></nav>`;
}

export const tombolUtama = (isi, attrs = '') => `<button type="button" ${attrs}
  class="w-full h-[72px] rounded-xl bg-primary-container text-on-primary text-button-primary flex items-center justify-center gap-2.5 active:bg-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed">${isi}</button>`;

export const tombolKedua = (isi, attrs = '') => `<button type="button" ${attrs}
  class="w-full h-[64px] rounded-xl bg-white border-[1.5px] border-[#8A94A0] text-on-surface text-button-secondary flex items-center justify-center gap-2 active:bg-slate-100 transition-colors disabled:opacity-40">${isi}</button>`;

/** Status alat (titik + teks + baterai). Dipakai di Beranda dan Sesi. */
export function statusAlat(st) {
  const ok = st.connected;
  const warna = ok ? 'text-st-green' : 'text-st-red';
  const titik = ok ? 'bg-st-green' : 'bg-st-red';
  const bat = st.battery != null ? `<div class="flex items-center gap-1.5 text-on-surface">${ikon(st.battery > 20 ? 'battery_5_bar' : 'battery_1_bar', 'text-[20px] text-secondary')}<span class="text-body-md-bold">${esc(st.battery)}%</span></div>` : '';
  return `<div class="flex items-center justify-between gap-2" role="status">
    <div class="flex items-center gap-2 min-w-0 flex-wrap">${ikon('sensors', 'text-primary text-[20px]')}<span class="text-body-md text-on-surface whitespace-nowrap">Alat sensor</span>
      <span class="flex items-center gap-1.5 whitespace-nowrap"><span class="w-2 h-2 rounded-full ${titik} shrink-0"></span><span class="text-label-md ${warna}">${ok ? 'Tersambung' : esc(st.message || 'Terputus')}</span></span></div>${bat}</div>`;
}

// ---------- gauge sudut (setengah lingkaran, skala 0..REP.skalaGauge) ----------
const R = 120, CX = 150, CY = 140, PANJANG = Math.PI * R;
const titik = (frac, r) => { const a = Math.PI * (1 - frac); return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };

export function gauge(target) {
  const f = Math.min(1, target / REP.skalaGauge);
  const [x1, y1] = titik(f, 104), [x2, y2] = titik(f, 134), [lx, ly] = titik(f, 150);
  const anchor = f > 0.6 ? 'start' : f < 0.4 ? 'end' : 'middle';
  return `<div class="relative w-full max-w-[320px] mx-auto flex flex-col items-center">
    <svg class="w-full h-auto overflow-visible" viewBox="-40 0 380 180" role="img" aria-label="Pengukur sudut lutut, target ${target} derajat" data-gauge>
      <path d="M 30 140 A 120 120 0 0 1 270 140" fill="none" stroke="#d9e3f6" stroke-linecap="round" stroke-width="22"/>
      <path data-arc d="M 30 140 A 120 120 0 0 1 270 140" fill="none" stroke="#0f766e" stroke-linecap="round" stroke-width="22"
        stroke-dasharray="${PANJANG.toFixed(2)}" stroke-dashoffset="${PANJANG.toFixed(2)}" style="transition: stroke-dashoffset 90ms linear"/>
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>
      <text x="${lx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" text-anchor="${anchor}" fill="#0f766e" font-size="16" font-weight="700">target ${target}°</text>
    </svg>
    <div class="flex flex-col items-center -mt-16">
      <span data-sudut class="text-on-surface text-[64px] leading-none font-bold tracking-tight tabular-nums">0°</span>
      <span class="text-body-md mt-2 text-muted">sudut lutut saat ini</span>
    </div></div>`;
}

/** Perbarui gauge tanpa render ulang (simulasi 20x per detik, alat USB 2x per detik).
 *  Lama animasi busur = jarak antar data, jadi data jarang tetap terlihat mulus. */
let gaugeTerakhir = 0;
export function setGauge(root, sudut) {
  const f = Math.max(0, Math.min(1, sudut / REP.skalaGauge));
  const arc = root.querySelector('[data-arc]');
  if (arc) {
    const now = performance.now();
    arc.style.transitionDuration = `${Math.round(Math.min(600, Math.max(90, now - gaugeTerakhir)))}ms`;
    gaugeTerakhir = now;
    arc.setAttribute('stroke-dashoffset', (PANJANG * (1 - f)).toFixed(2));
  }
  const t = root.querySelector('[data-sudut]');
  if (t) t.textContent = `${Math.round(sudut)}°`;
}

// ---------- diagram kaki dari samping (posisi strap) ----------
export const diagramKaki = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 140" class="w-full max-h-[170px] h-auto mx-auto" role="img"
  aria-label="Diagram pemasangan: sensor 1 di sisi luar paha, sensor 2 di sisi luar betis, lutut di tengah">
  <defs><filter id="strap-shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-opacity="0.15"/></filter></defs>
  <path d="M 42 62 C 78 61, 116 63, 150 67 C 168 69, 178 74, 188 77 C 220 78, 252 82, 280 88 C 298 92, 305 98, 308 114 C 309 122, 304 130, 290 126 C 274 122, 268 113, 258 106 C 230 98, 196 95, 176 92 C 160 90, 150 84, 142 82 C 114 80, 78 81, 42 82 Z" fill="#e2e8f0" opacity="0.55" stroke="#8A94A0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 160 68 C 167 70, 173 74, 175 79 C 174 84, 169 87, 163 88" fill="none" stroke="#4B5563" stroke-width="2.5" stroke-linecap="round"/>
  <g filter="url(#strap-shadow)"><rect x="84" y="58" width="28" height="28" rx="5" fill="#0F766E"/><rect x="88" y="60" width="5" height="24" rx="2.5" fill="#14B8A6" opacity="0.7"/>
    <circle cx="98" cy="35" r="12" fill="#0F766E"/><text x="98" y="41" fill="#fff" font-size="16" font-weight="700" text-anchor="middle">1</text>
    <line x1="98" y1="47" x2="98" y2="58" stroke="#0F766E" stroke-width="2" stroke-dasharray="2 2"/><text x="98" y="16" fill="#0F766E" font-size="15" font-weight="600" text-anchor="middle">Sensor paha</text></g>
  <g filter="url(#strap-shadow)"><rect x="222" y="75" width="28" height="28" rx="5" fill="#0F766E"/><rect x="226" y="77" width="5" height="24" rx="2.5" fill="#14B8A6" opacity="0.7"/>
    <circle cx="236" cy="42" r="12" fill="#0F766E"/><text x="236" y="48" fill="#fff" font-size="16" font-weight="700" text-anchor="middle">2</text>
    <line x1="236" y1="54" x2="236" y2="75" stroke="#0F766E" stroke-width="2" stroke-dasharray="2 2"/><text x="236" y="23" fill="#0F766E" font-size="15" font-weight="600" text-anchor="middle">Sensor betis</text></g>
  <g opacity="0.8"><circle cx="168" cy="78" r="14" fill="none" stroke="#005C55" stroke-width="1.5" stroke-dasharray="3 3"/><text x="168" y="113" fill="#4B5563" font-size="15" font-weight="600" text-anchor="middle">Lutut</text></g>
</svg>`;

export const TEKS_POSISI = 'Pasang sensor 1 di sisi luar paha dan sensor 2 di sisi luar betis.';

/** Kotak feedback berwarna (status pesan). nada: netral | amber | hijau | merah */
const NADA = {
  netral: { bg: 'bg-surface-container-low', fg: 'text-on-surface', sub: 'text-muted', ikon: 'text-primary-container' },
  amber: { bg: 'bg-st-amber-bg', fg: 'text-st-amber', sub: 'text-st-amber', ikon: 'text-st-amber' },
  hijau: { bg: 'bg-st-green-bg', fg: 'text-st-green', sub: 'text-st-green', ikon: 'text-st-green' },
  merah: { bg: 'bg-st-red-bg', fg: 'text-st-red', sub: 'text-on-error-container', ikon: 'text-st-red' },
};
export function kotakPesan({ nada = 'netral', ikonNama = 'info', judul, sub = '', aksi = '' }) {
  const n = NADA[nada];
  return `<div class="w-full rounded-xl p-5 flex items-start gap-4 ${n.bg}" role="status" aria-live="polite">
    ${ikon(ikonNama, `text-[28px] shrink-0 mt-0.5 ${n.ikon}`)}
    <div class="flex flex-col min-w-0 flex-1"><p class="text-headline-md ${n.fg}">${esc(judul)}</p>
      ${sub ? `<p class="text-body-lg mt-1 ${n.sub}">${esc(sub)}</p>` : ''}${aksi}</div></div>`;
}
