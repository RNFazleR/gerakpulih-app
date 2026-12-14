// Detail Pasien (T20, T21): saran sistem, tren sudut 14 hari, kalender kepatuhan, log nyeri.
import { topbar, ikon, badgeStatus, badgeNyeri, grafikSudut, toast } from '../../components/dashboard.js';
import { esc, fmtTgl } from '../../lib/util.js';
import { saranSistem, kapan } from '../../logic/rules.js';
import { getPasien, getRiwayatSudut, getKepatuhan, getNyeriList, tandaiNyeriDilihat } from '../../data/pasienData.js';
import { LATIHAN } from '../../data/dummy.js';
import { subscribe, hariIni } from '../../lib/store.js';

const SESI_IKON = {
  0: { ikon: 'close', cls: 'bg-surface-container-low text-outline', label: 'terlewat' },
  1: { ikon: 'check', cls: 'bg-primary-container text-on-primary', label: '1 sesi' },
  2: { ikon: 'done_all', cls: 'bg-primary text-on-primary', label: '2 sesi' },
  henti: { ikon: 'pause', cls: 'bg-st-amber-bg text-st-amber ring-2 ring-st-amber', label: 'dihentikan karena nyeri' },
};

export function detail(el, { id }) {
  function render() {
    const p = getPasien(id);
    if (!p) { location.replace('#/'); return; }
    const riwayat = getRiwayatSudut(id).slice(-14);
    const kepatuhan = getKepatuhan(id);
    const nyeri = getNyeriList(id).slice(0, 5);
    const hariLatihan = kepatuhan.filter((k) => k.sesi > 0).length;
    const hariHenti = kepatuhan.filter((k) => k.dihentikan > 0).length;

    const minggu = [kepatuhan.slice(0, 7), kepatuhan.slice(7, 14)].filter((m) => m.length);
    const kalender = minggu.map((m) => `<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 lg:flex-col lg:items-stretch lg:gap-1 xl:flex-row xl:items-center xl:gap-2">
      <span class="text-d-caption text-secondary shrink-0 sm:w-24 lg:w-auto xl:w-24">${fmtTgl(m[0].tanggal)}–${fmtTgl(m.at(-1).tanggal)}</span>
      <div class="flex items-center gap-2 flex-1 justify-between">${m.map((k) => {
        const s = k.dihentikan ? SESI_IKON.henti : SESI_IKON[Math.min(2, k.sesi)];
        const label = k.dihentikan
          ? `${k.sesi} sesi, ${k.dihentikan === k.sesi ? (k.sesi > 1 ? 'semua ' : '') : `${k.dihentikan} `}dihentikan karena nyeri`
          : s.label;
        return `<div class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${s.cls}" title="${fmtTgl(k.tanggal)}: ${label}" aria-label="${fmtTgl(k.tanggal)}: ${label}">${ikon(s.ikon, 'text-[18px]')}</div>`;
      }).join('')}</div></div>`).join('');

    const logNyeri = nyeri.map((n, i) => `<div class="h-14 flex items-center justify-between px-2 ${i < nyeri.length - 1 ? 'border-b border-surface-container-high' : ''}">
      <div class="flex items-center gap-2"><span class="text-d-body-md text-on-surface font-medium">${fmtTgl(n.tanggal)}${n.waktu ? ` · ${esc(n.waktu)}` : ''}</span>
        <span class="text-outline text-xs">·</span><span class="text-d-body-md text-on-surface-variant">${n.latihan ? esc(LATIHAN[n.latihan].nama) : 'Di luar sesi'}</span></div>
      ${badgeNyeri(n.skala)}</div>`).join('') || '<p class="text-d-body-md text-on-surface-variant py-4">Belum ada laporan nyeri.</p>';

    const wajar = riwayat.filter((r) => !r.meragukan);
    const kenaikan = wajar.length ? wajar.at(-1).sudutMaks - wajar[0].sudutMaks : 0;
    const ragu = riwayat.filter((r) => r.meragukan);
    const catatanRagu = ragu.length
      ? `<p class="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-3 text-d-body-md text-on-surface">${ikon('help', 'text-[20px] text-on-surface-variant mt-0.5')}
          <span><b>Perlu dicek:</b> ${ragu.map((r) => `${r.sudutMaks}° (${esc(fmtTgl(r.tanggal))})`).join(', ')} di luar rentang wajar atau loncat terlalu jauh dari sesi sebelumnya. Kemungkinan alat bergeser atau kalibrasi salah. Titik abu-abu ini tidak dipakai untuk status, saran, dan kenaikan total.</span></p>`
      : '';

    const nt = p.nyeriTinggi;
    const peringatanNyeri = nt
      ? `<section class="rounded-xl border-2 border-st-red-line bg-st-red-bg px-6 py-4 flex items-start gap-3" role="alert">
          ${ikon('warning', 'text-st-red text-[24px] mt-0.5')}
          <p class="text-d-body-lg text-on-surface"><b class="text-st-red">Laporan nyeri tinggi ${nt.skala}/10</b>
            · ${esc(kapan(nt.tanggal, hariIni()))}${nt.waktu ? ` pukul ${esc(nt.waktu)}` : ''} · ${nt.latihan ? esc(LATIHAN[nt.latihan].nama) : 'di luar sesi'}${nt.set ? ` (set ${nt.set})` : ''}.
            Di aplikasinya pasien diminta berhenti dan diberi tahu bahwa fisioterapis akan mendapat kabar.</p>
        </section>`
      : '';

    el.innerHTML = `${topbar()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${ikon('chevron_left', 'text-[18px] mr-1')}Semua pasien</a>
            <div class="flex flex-wrap items-center gap-3 mt-1"><h1 class="text-d-headline-lg text-on-surface">${esc(p.nama)}</h1>${badgeStatus(p.status)}</div>
            <p class="text-d-body-lg text-on-surface-variant">${esc(p.diagnosis || `Pasca ${p.operasi} ${p.sisi}`)} · minggu ${p.minggu} · ${p.usia} tahun</p>
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${ikon('call', 'text-[20px]')}Hubungi</button>
            <a href="#/pasien/${esc(id)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${ikon('tune', 'text-[20px]')}Atur program</a>
          </div>
        </div>
        ${peringatanNyeri}
        <section class="bg-st-blue-bg rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div class="flex items-start gap-3 flex-1">${ikon('auto_awesome', 'text-st-blue text-[22px] mt-0.5')}
            <p class="text-d-body-lg text-on-surface"><span class="text-st-blue font-semibold">Saran sistem</span> · ${esc(saranSistem(p, riwayat, kepatuhan, hariIni()))}</p></div>
          <span class="text-d-body-md text-on-surface-variant shrink-0">Keputusan tetap di tangan fisioterapis</span>
        </section>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white rounded-xl p-6 flex flex-col gap-3">
            <div class="flex items-center justify-between"><h2 class="text-d-headline-sm text-on-surface">Sudut lutut maksimal per sesi</h2>
              <span class="text-d-caption text-on-surface-variant">${riwayat.length} sesi terakhir</span></div>
            ${grafikSudut(riwayat, p.target)}
            <div class="flex flex-wrap items-center justify-between gap-2 text-d-caption text-on-surface-variant">
              <span>* Diukur sensor gerak tiap sesi mandiri di rumah.</span>
              <span class="font-medium text-primary-container">Kenaikan total: ${kenaikan >= 0 ? '+' : ''}${kenaikan}°</span></div>
            ${catatanRagu}
          </section>
          <div class="lg:col-span-5 flex flex-col gap-6">
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-4">Kepatuhan ${kepatuhan.length} hari</h2>
              <div class="flex flex-col gap-4">${kalender}</div>
              <div class="mt-4 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span class="text-d-title-md text-on-surface">${hariLatihan} dari ${kepatuhan.length} hari latihan${hariHenti
                  ? `<span class="block text-d-body-md font-semibold text-st-amber">${hariHenti} hari ada sesi dihentikan karena nyeri</span>` : ''}</span>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-d-caption text-secondary">
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${ikon('check', 'text-[16px] text-primary-container')}1 sesi</span>
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${ikon('done_all', 'text-[16px] text-primary')}2 sesi</span>
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${ikon('close', 'text-[16px] text-outline')}Terlewat</span>
                  ${hariHenti ? `<span class="inline-flex items-center gap-1 whitespace-nowrap">${ikon('pause', 'text-[16px] text-st-amber')}Dihentikan (nyeri)</span>` : ''}</div>
              </div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Laporan nyeri (skala 0–10)</h2>
              <div class="flex flex-col">${logNyeri}</div>
            </section>
          </div>
        </div>
      </div></main>`;

    // Fisioterapis sudah membuka laporan ini -> tanda "Laporan baru" di daftar hilang.
    if (p.nyeriBaru) tandaiNyeriDilihat(id);
  }

  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-act="hubungi"]')) toast(`Demo: panggilan ke ${getPasien(id).nama} belum tersambung ke telepon.`);
  });

  render();
  return subscribe(render);
}
