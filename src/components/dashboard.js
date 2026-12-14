// Komponen dashboard fisioterapis: topbar, badge status, grafik garis, toast.
import { esc, fmtTgl, selisihHari } from '../lib/util.js';
import { STATUS_INFO } from '../logic/rules.js';
import { FISIOTERAPIS } from '../data/dummy.js';

import { ikon } from './pasien.js';
export { ikon };

export function topbar() {
  return `<header class="fixed top-0 inset-x-0 z-30 bg-white border-b border-outline-variant">
    <div class="h-16 px-8 max-w-[1440px] mx-auto flex items-center justify-between">
      <a href="#/" class="text-d-headline-sm text-primary-container tracking-tight hover:opacity-80">GerakPulih</a>
      <div class="flex items-center gap-3"><span class="text-d-body-md text-on-surface-variant">${esc(FISIOTERAPIS.nama)} · ${esc(FISIOTERAPIS.peran)}</span>
        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">${ikon('person', 'text-on-primary text-[18px]')}</div></div>
    </div></header>`;
}

export const WARNA = {
  red: { bg: 'bg-st-red-bg', fg: 'text-st-red', dot: 'bg-st-red', line: 'border-st-red-line' },
  amber: { bg: 'bg-st-amber-bg', fg: 'text-st-amber', dot: 'bg-st-amber', line: 'border-st-amber-line' },
  blue: { bg: 'bg-st-blue-bg', fg: 'text-st-blue', dot: 'bg-st-blue', line: 'border-st-blue-line' },
  green: { bg: 'bg-st-green-bg', fg: 'text-st-green', dot: 'bg-st-green', line: 'border-st-green-line' },
  neutral: { bg: 'bg-surface-container-low', fg: 'text-on-surface-variant', dot: 'bg-outline', line: 'border-outline-variant' },
};

export function badgeStatus(status) {
  const info = STATUS_INFO[status], w = WARNA[info.warna];
  return `<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap ${w.bg} ${w.fg} text-d-label-md font-medium">
    <span class="w-2 h-2 rounded-full ${w.dot}"></span>${esc(info.label)}</span>`;
}

/** Badge skala nyeri: 0-3 hijau, 4-6 amber, 7-10 merah. */
export function badgeNyeri(skala) {
  const w = skala >= 7 ? WARNA.red : skala >= 4 ? WARNA.amber : WARNA.green;
  return `<span class="px-3 py-1 rounded-full ${w.bg} ${w.fg} font-semibold text-sm whitespace-nowrap">${skala} / 10</span>`;
}

/** Isi tooltip titik grafik sudut (C1): sudut, repetisi capai target, nyeri sesi itu. */
export function teksTitikSudut(d) {
  const bagian = [`${fmtTgl(d.tanggal)}: ${d.sudutMaks}°`];
  if (typeof d.repetisi === 'number') bagian.push(`${d.repetisi}/${d.repTarget ?? '?'} repetisi`);
  const nyeri = typeof d.nyeriSesi === 'number' ? d.nyeriSesi : d.nyeri;
  if (typeof nyeri === 'number') bagian.push(`nyeri ${nyeri}/10`);
  if (d.dihentikan) bagian.push('sesi dihentikan');
  return bagian.join(' · ');
}

/**
 * Grafik nyeri kecil (C3) di bawah grafik sudut, sumbu waktu sama dengan grafik sudut
 * (posisi x mengikuti titik sudut; laporan di hari tanpa titik sudut diletakkan di antaranya).
 * nyeri: [{tanggal, skala}] -> per hari diambil yang tertinggi.
 */
export function grafikNyeri(sudut, nyeri) {
  const W = 760, H = 200, L = 64, R = 30, T = 18, B = 40;
  if (!sudut.length) return '';
  const n = sudut.length;
  const xi = (i) => L + (n === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
  const indeks = (tgl) => {
    const k = sudut.findIndex((d) => d.tanggal === tgl);
    if (k >= 0) return k;
    if (tgl < sudut[0].tanggal || tgl > sudut[n - 1].tanggal) return null;
    const j = sudut.findIndex((d) => d.tanggal > tgl);
    const a = sudut[j - 1].tanggal, b = sudut[j].tanggal;
    return j - 1 + selisihHari(a, tgl) / selisihHari(a, b);
  };
  const perHari = new Map();
  for (const x of nyeri) if (typeof x.skala === 'number') perHari.set(x.tanggal, Math.max(perHari.get(x.tanggal) ?? -1, x.skala));
  const titik = [...perHari].map(([tanggal, skala]) => ({ tanggal, skala, i: indeks(tanggal) }))
    .filter((t) => t.i !== null).sort((a, b) => a.i - b.i);
  const y = (v) => T + ((10 - v) * (H - T - B)) / 10;
  const warna = (v) => (v >= 7 ? '#b91c1c' : v >= 4 ? '#b45309' : '#15803d');
  const garis = titik.map((t, k) => `${k ? 'L' : 'M'} ${xi(t.i).toFixed(1)} ${y(t.skala).toFixed(1)}`).join(' ');
  const grid = [0, 5, 10].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#eef0f2"/><text x="${L - 12}" y="${y(v) + 5}" text-anchor="end" font-size="15" fill="#6e7977">${v}</text>`).join('');
  const xLabel = [...new Set([0, Math.floor((n - 1) / 2), n - 1])]
    .map((i) => `<text x="${xi(i)}" y="${H - 12}" text-anchor="middle" font-size="15" fill="#6e7977">${fmtTgl(sudut[i].tanggal)}</text>`).join('');
  const ambang = `<line x1="${L}" x2="${W - R}" y1="${y(7)}" y2="${y(7)}" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="5 5" opacity=".6"/>
    <text x="${W - R}" y="${y(7) - 6}" text-anchor="end" font-size="15" font-weight="600" fill="#b91c1c">7 = perlu dihubungi</text>`;
  const dots = titik.map((t) => `<circle cx="${xi(t.i).toFixed(1)}" cy="${y(t.skala).toFixed(1)}" r="7" fill="${warna(t.skala)}" stroke="#fff" stroke-width="2"><title>${fmtTgl(t.tanggal)}: nyeri ${t.skala}/10</title></circle>`).join('');
  const label = titik.length
    ? `Grafik nyeri ${titik.length} laporan: ${titik.map((t) => `${fmtTgl(t.tanggal)} ${t.skala}`).join(', ')}`
    : 'Grafik nyeri: belum ada laporan nyeri di rentang ini';
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="${esc(label)}">
    ${grid}${ambang}
    ${titik.length > 1 ? `<path d="${garis}" fill="none" stroke="#8A94A0" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
    ${dots}${xLabel}
    ${titik.length ? '' : `<text x="${(L + W - R) / 2}" y="${H / 2}" text-anchor="middle" font-size="15" fill="#6e7977">Belum ada laporan nyeri di rentang ini</text>`}
  </svg>`;
}

/**
 * Grafik garis sudut maksimal per sesi, dengan garis target putus-putus.
 * Titik meragukan (d.meragukan) digambar abu-abu bergaris, tidak ikut garis & skala,
 * dan ditempel di tepi atas/bawah kalau nilainya di luar skala.
 */
export function grafikSudut(data, target, pilih = null) {
  const W = 760, H = 330, L = 64, R = 30, T = 30, B = 46;
  const wajar = data.filter((d) => !d.meragukan);
  const nilai = wajar.map((d) => d.sudutMaks);
  const lo = Math.floor((Math.min(...nilai, target) - 8) / 20) * 20;
  const hi = Math.ceil((Math.max(...nilai, target) + 8) / 20) * 20;
  const x = (i) => L + (data.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (data.length - 1));
  const y = (v) => T + ((hi - Math.min(hi, Math.max(lo, v))) * (H - T - B)) / (hi - lo);

  let grid = '';
  for (let v = lo; v <= hi; v += 20) {
    grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e5e7eb"/><text x="${L - 12}" y="${y(v) + 5}" text-anchor="end" font-size="15" fill="#6e7977">${v}°</text>`;
  }
  const idxLabel = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
  const xLabel = idxLabel.map((i) => `<text x="${x(i)}" y="${H - 12}" text-anchor="middle" font-size="15" fill="#6e7977">${fmtTgl(data[i].tanggal)}</text>`).join('');
  const titikWajar = data.map((d, i) => ({ d, i })).filter(({ d }) => !d.meragukan);
  const garis = titikWajar.map(({ d, i }, k) => `${k ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(d.sudutMaks).toFixed(1)}`).join(' ');
  const iAkhir = titikWajar.at(-1)?.i;
  const titik = data.map((d, i) => {
    const cx = x(i).toFixed(1), cy = y(d.sudutMaks).toFixed(1);
    if (d.meragukan) {
      const atas = d.sudutMaks > hi;
      return `<g data-tgl="${d.tanggal}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="6" fill="#fff" stroke="#8A94A0" stroke-width="2" stroke-dasharray="3 2"/>
        <text x="${cx}" y="${atas ? Number(cy) + 26 : Number(cy) - 12}" text-anchor="middle" font-size="13" font-weight="600" fill="#5b6670">${d.sudutMaks}°?</text>
        <title>${fmtTgl(d.tanggal)}: ${d.sudutMaks}° — tidak wajar, perlu dicek</title></g>`;
    }
    const akhir = i === iAkhir;
    // Lingkaran transparan lebih besar = area klik (D3: klik titik -> rincian sesi hari itu).
    return `<g data-tgl="${d.tanggal}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/><circle cx="${cx}" cy="${cy}" r="${akhir ? 7 : 5.5}" fill="${akhir ? '#0f766e' : '#fff'}" stroke="#0f766e" stroke-width="2.5"/><title>${esc(teksTitikSudut(d))}</title></g>`;
  }).join('');
  const last = data[iAkhir];
  const badge = last
    ? `<rect x="${x(iAkhir) - 27}" y="${y(last.sudutMaks) - 44}" width="54" height="28" rx="6" fill="#0f766e"/><text x="${x(iAkhir)}" y="${y(last.sudutMaks) - 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${last.sudutMaks}°</text>`
    : '';
  const ragu = data.length - wajar.length;
  const ty = y(target);
  const ip = pilih ? data.findIndex((d) => d.tanggal === pilih) : -1;
  const garisPilih = ip >= 0 ? `<line x1="${x(ip)}" x2="${x(ip)}" y1="${T}" y2="${H - B}" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>` : '';
  const label = wajar.length
    ? `Grafik sudut lutut maksimal ${data.length} sesi, dari ${wajar[0].sudutMaks} ke ${last.sudutMaks} derajat, target ${target} derajat${ragu ? `, ${ragu} titik tidak wajar ditandai abu-abu` : ''}`
    : `Grafik sudut lutut maksimal, semua ${data.length} titik tidak wajar`;
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="${label}">
    ${grid}${garisPilih}
    <line x1="${L}" x2="${W - R}" y1="${ty}" y2="${ty}" stroke="#005c55" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="${L + 14}" y="${ty - 25}" width="96" height="24" rx="5" fill="#e7f5ec"/><text x="${L + 62}" y="${ty - 8}" text-anchor="middle" font-size="15" font-weight="600" fill="#005c55">Target ${target}°</text>
    <path d="${garis}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${titik}
    ${badge}
    ${xLabel}
  </svg>`;
}

let toastTimer = 0;
export function toast(teks) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    el.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-on-surface text-white text-d-body-lg shadow-xl transition-opacity';
    document.body.appendChild(el);
  }
  el.textContent = teks;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2600);
}
