// Program Tersimpan (T23): konfirmasi program dikirim ke aplikasi pasien.
import { topbar, ikon } from '../../components/dashboard.js';
import { esc, fmtHariTglTahun, fmtJam } from '../../lib/util.js';
import { LATIHAN } from '../../data/dummy.js';
import { getPasien, getProgram, getProgramSebelumnya } from '../../data/pasienData.js';
import { getState, hariIni } from '../../lib/store.js';

export function tersimpan(el, { id }) {
  const p = getPasien(id);
  if (!p) { location.replace('#/'); return undefined; }
  const program = getProgram(id);
  const lama = getProgramSebelumnya(id) || program;
  const info = getState().programBaru[id];
  const waktu = info ? `${fmtHariTglTahun(info.tanggal)}, ${fmtJam(new Date(info.waktu))}` : fmtHariTglTahun(hariIni());

  const sel = (x, f) => {
    const l = lama.find((y) => y.latihan === x.latihan);
    const v = x[f], satuan = f === 'target' ? '°' : '';
    const chip = l && l[f] !== v
      ? `<span class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-st-green-bg text-primary text-d-label-md font-medium">● Diperbarui · dari ${l[f]}${satuan}</span>` : '';
    return `<span class="text-[22px] font-semibold text-on-surface">${v}${satuan}</span>${chip}`;
  };

  const rows = program.map((x, i) => {
    const l = LATIHAN[x.latihan];
    return `<tr class="${i < program.length - 1 ? 'border-b border-outline-variant' : ''}">
      <td class="py-6 pl-8 pr-4"><div class="text-d-title-md text-on-surface">${esc(l.nama)}</div><div class="text-d-body-md text-on-surface-variant">${esc(l.deskripsi)}</div>${l.keteranganTarget ? `<div class="text-d-label-md text-on-surface-variant mt-1">${esc(l.keteranganTarget)}</div>` : ''}</td>
      <td class="py-6 px-4">${sel(x, 'set')}</td><td class="py-6 px-4">${sel(x, 'repetisi')}</td>
      <td class="py-6 pl-4 pr-8">${l.targetBisaDiubah ? sel(x, 'target') : `<span class="text-d-body-lg text-on-surface-variant">${esc(l.targetTetapLabel)}</span>`}</td></tr>`;
  }).join('');

  el.innerHTML = `${topbar()}
    <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <a href="#/pasien/${esc(id)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${ikon('chevron_left', 'text-[18px] mr-1')}${esc(p.nama)}</a>
        <h1 class="text-d-headline-lg text-on-surface mt-1">Program latihan</h1>
        <p class="text-d-body-lg text-on-surface-variant">${esc(p.nama)} · Pasca ${esc(p.operasi)} ${esc(p.sisi)} · minggu ${p.minggu}</p>
      </div>
      <section class="rounded-xl border border-st-green-line bg-st-green-bg px-6 py-5 flex items-center gap-4" role="status">
        <div class="w-10 h-10 rounded-full bg-st-green flex items-center justify-center shrink-0">${ikon('check', 'text-white text-[22px]')}</div>
        <p class="text-d-body-lg text-st-green"><b>Program tersimpan dan dikirim ke aplikasi ${esc(p.nama)}.</b> · Berlaku mulai sesi berikutnya · ${esc(waktu)}</p>
      </section>
      <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
            <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set</th><th class="py-4 px-4">Repetisi</th><th class="py-4 pl-4 pr-8">Target sudut</th></tr></thead>
          <tbody>${rows}</tbody></table></div>
      ${info?.pesan ? `<section class="bg-white border border-outline-variant rounded-xl px-6 py-5">
        <h2 class="text-d-title-md text-on-surface">Pesan untuk pasien</h2>
        <p class="text-d-body-lg text-on-surface mt-1">"${esc(info.pesan)}"</p></section>` : ''}
      <div class="flex justify-end gap-3">
        <a href="#/pasien/${esc(id)}" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low inline-flex items-center">Lihat detail pasien</a>
        <a href="#/" class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center">Kembali ke daftar pasien</a>
      </div>
    </div></main>`;
  return undefined;
}
