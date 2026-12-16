// Layar Riwayat (T16): sudut maksimal 7 hari terakhir (batang horizontal) + catatan progres.
import { headerTab, navBawah, ikon } from '../../components/pasien.js';
import { esc, fmtTgl } from '../../lib/util.js';
import { REP } from '../../logic/config.js';
import { subscribe, hariIni } from '../../lib/store.js';
import { getRiwayatSudut, getProgram } from '../../data/pasienData.js';
import { PASIEN_APP_ID } from '../../data/dummy.js';

export function riwayat(el) {
  function render() {
    const target = getProgram(PASIEN_APP_ID).find((p) => p.latihan === 'heel_slide').target;
    const data = getRiwayatSudut(PASIEN_APP_ID).slice(-7);
    const baris = [...data].reverse();
    const skala = REP.skalaGauge;
    const posTarget = Math.min(1, target / skala);

    const rows = baris.map((d) => {
      const label = d.tanggal === hariIni() ? 'Hari ini' : fmtTgl(d.tanggal);
      const capai = d.sudutMaks >= target;
      return `<div class="flex items-center gap-2.5 h-11">
        <span class="w-[70px] shrink-0 text-body-md ${d.tanggal === hariIni() ? 'font-semibold text-on-surface' : 'text-muted'}">${label}</span>
        <div class="flex-1 h-4 rounded-full bg-surface-container overflow-hidden"><div class="h-full rounded-full ${capai ? 'bg-primary' : 'bg-primary-container'}" style="width:${((d.sudutMaks / skala) * 100).toFixed(2)}%"></div></div>
        <span class="w-[50px] shrink-0 text-right text-body-md-bold text-on-surface tabular-nums">${d.sudutMaks}°</span></div>`;
    }).join('');

    const awal = data[0], akhir = data.at(-1);
    const naik = akhir.sudutMaks - awal.sudutMaks;
    const sisa = target - akhir.sudutMaks;
    const labelAkhir = akhir.tanggal === hariIni() ? 'hari ini' : `pada ${fmtTgl(akhir.tanggal)}`;
    const judulCatatan = naik > 0 ? `Naik ${naik}° dalam ${data.length} hari. Terus pertahankan!` : naik === 0 ? `Stabil dalam ${data.length} hari.` : `Turun ${-naik}° dalam ${data.length} hari.`;
    const teksCatatan = `Dari ${awal.sudutMaks}° pada ${fmtTgl(awal.tanggal)} menjadi ${akhir.sudutMaks}° ${labelAkhir}. `
      + (sisa > 0 ? `Hanya ${sisa}° lagi mencapai target ${target}°.` : `Target ${target}° sudah tercapai.`);

    el.innerHTML = `${headerTab('Riwayat')}
      <main class="w-full max-w-[600px] mx-auto px-margin pt-header-tab pb-28 flex flex-col gap-5">
        <div><h1 class="text-headline-lg text-on-surface">Riwayat</h1><p class="text-body-lg text-muted">Sudut maksimal tiap hari · target ${target}°</p></div>
        <section class="bg-white rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between mb-2"><span class="text-body-lg-bold text-on-surface">${data.length} Hari Terakhir</span>
            <span class="flex items-center gap-1 text-label-md text-primary-container">${ikon('flag', 'text-[18px]')}Target ${target}°</span></div>
          <div class="relative">
            <div class="absolute top-0 bottom-0 border-l-2 border-dashed border-primary-container/70" aria-hidden="true"
              style="left: calc(70px + 0.625rem + ${posTarget.toFixed(4)} * (100% - 70px - 50px - 1.25rem));"></div>
            ${rows}
          </div>
        </section>
        <section class="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">
          <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 text-primary-container">${ikon(naik >= 0 ? 'trending_up' : 'trending_down', 'text-[24px]')}</div>
          <div><h2 class="text-body-lg-bold text-on-surface">${esc(judulCatatan)}</h2><p class="text-body-lg text-muted mt-0.5">${esc(teksCatatan)}</p></div>
        </section>
      </main>${navBawah('riwayat')}`;
  }
  render();
  return subscribe(render);
}
