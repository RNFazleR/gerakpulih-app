// Layar Beranda: sapaan, banner program baru, latihan hari ini, status alat, Mulai latihan.
import { headerTab, navBawah, ikon, statusAlat, tombolUtama, TEKS_POSISI } from '../../components/pasien.js';
import { esc, fmtHariTgl } from '../../lib/util.js';
import { getState, subscribe, hariIni } from '../../lib/store.js';
import { getProgram, getPasienDasar, teksPerubahan, tandaiBannerDilihat } from '../../data/pasienData.js';
import { LATIHAN, PASIEN_APP_ID, FISIOTERAPIS } from '../../data/dummy.js';
import { sensor } from '../../sensor/index.js';

export function beranda(el) {
  const pasien = getPasienDasar(PASIEN_APP_ID);

  function render() {
    const s = getState();
    const program = getProgram(PASIEN_APP_ID);
    const baru = s.programBaru[PASIEN_APP_ID];
    const sesiHariIni = s.sesi.filter((x) => x.pasien === PASIEN_APP_ID && x.tanggal === hariIni());

    const banner = baru && !baru.dilihat ? `
      <section class="w-full bg-st-blue-bg border border-st-blue-line rounded-xl p-[18px] mb-4 flex items-start gap-3.5" role="status">
        ${ikon('info', 'text-st-blue text-[24px] shrink-0 mt-0.5')}
        <div class="flex flex-col min-w-0 flex-1">
          <h2 class="text-body-lg-bold text-st-blue leading-snug">${baru.perubahan.length ? 'Program baru' : 'Pesan'} dari Fisioterapis ${esc(FISIOTERAPIS.nama)}</h2>
          ${baru.perubahan.length ? `<p class="text-body-lg text-[#1E40AF] mt-1">${esc(teksPerubahan(baru.perubahan))} Mulai hari ini.</p>` : ''}
          ${baru.pesan ? `<p class="text-body-lg text-[#1E40AF] mt-1">${baru.perubahan.length ? '<b>Pesan:</b> ' : ''}${esc(baru.pesan)}</p>` : ''}
          <button type="button" data-act="oke" class="self-start mt-2 min-h-[44px] px-4 rounded-lg text-st-blue text-label-md border border-st-blue-line bg-white/60">Oke, mengerti</button>
        </div></section>` : '';

    const baris = program.map((p, i) => {
      const l = LATIHAN[p.latihan];
      // Sesuai desain: target sudut cuma ditampilkan untuk heel slide (satu-satunya yang dihitung otomatis).
      const target = p.latihan === 'heel_slide' ? `<span class="text-label-md text-muted whitespace-nowrap">target ${p.target}°</span>` : '';
      const sudah = p.latihan === 'heel_slide' && sesiHariIni.length
        ? `<span class="flex items-center gap-1 text-st-green text-label-md mt-0.5">${ikon('task_alt', 'text-[18px]')}Selesai hari ini</span>` : '';
      return `<div class="flex items-center justify-between py-4 ${i < program.length - 1 ? 'border-b border-[#E5E7EB]' : ''}">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary-container shrink-0">${ikon(l.icon, 'text-[22px]')}</div>
          <div class="flex flex-col min-w-0"><span class="text-body-lg-bold text-on-surface truncate">${esc(l.nama)}</span>
            <span class="text-body-lg text-muted">${esc(l.fokus)}</span>${sudah}</div></div>
        <div class="flex flex-col items-end shrink-0 pl-2"><span class="text-label-md text-muted whitespace-nowrap">${p.set} × ${p.repetisi}</span>${target}</div></div>`;
    }).join('');

    el.innerHTML = `${headerTab('Beranda')}
      <main class="w-full max-w-[600px] mx-auto px-margin pt-header-tab pb-28">
        <section class="flex flex-col mb-4">
          <span class="text-label-md text-muted">${esc(fmtHariTgl(hariIni()))}</span>
          <h1 class="text-headline-lg text-on-surface mt-1 tracking-tight">Halo, ${esc(pasien.nama)}</h1>
        </section>
        ${banner}
        <section class="w-full mb-6">
          <div class="flex items-center justify-between mb-2"><h2 class="text-headline-md text-on-surface">Latihan hari ini</h2>
            <span class="text-label-md text-primary-container bg-st-blue-bg px-3 py-1 rounded-lg">${program.length} latihan</span></div>
          <div class="flex flex-col">${baris}</div>
        </section>
        <section class="w-full mb-4 px-1" data-status></section>
        <section class="w-full">
          ${tombolUtama(`${ikon('play_circle', 'text-[28px]')}<span>Mulai latihan</span>`, 'data-act="mulai"')}
          <p class="text-body-lg text-center mt-2.5 text-muted">${TEKS_POSISI}</p>
        </section>
      </main>${navBawah('beranda')}`;
    renderStatus(sensor.getStatus());
  }

  const renderStatus = (st) => { const box = el.querySelector('[data-status]'); if (box) box.innerHTML = statusAlat(st); };

  el.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'oke') tandaiBannerDilihat(PASIEN_APP_ID);
    if (act === 'mulai') location.hash = '/pasang';
  });

  render();
  const off1 = subscribe(render);
  const off2 = sensor.onStatus(renderStatus);
  return () => { off1(); off2(); };
}
