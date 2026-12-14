// Daftar Pasien (T19): urut dari yang paling perlu perhatian, alasan tertulis, filter & cari.
import { topbar, ikon, badgeStatus, badgeNyeri, WARNA } from '../../components/dashboard.js';
import { esc, fmtTgl, fmtHariTglTahun } from '../../lib/util.js';
import { STATUS_INFO, urutkanPasien, kapan } from '../../logic/rules.js';
import { getPasienList } from '../../data/pasienData.js';
import { subscribe, hariIni } from '../../lib/store.js';

const FILTER = [
  { id: 'perhatian', warna: 'red', label: (n) => `${n} perlu perhatian` },
  { id: 'siap', warna: 'blue', label: (n) => `${n} siap naik program` },
  { id: 'sesuai', warna: 'green', label: (n) => `${n} sesuai program` },
  { id: 'ditangani', warna: 'neutral', label: (n) => `${n} sudah ditangani`, sembunyiKalauNol: true },
];

export function daftar(el) {
  let filter = null, cari = '';

  function barisPasien(p) {
    const info = STATUS_INFO[p.status], w = WARNA[info.warna];
    const persen = (p.kepatuhanMinggu / 7) * 100;
    const warnaBar = p.status === 'hubungi' ? 'bg-st-red' : p.status === 'perhatian' ? 'bg-st-amber' : 'bg-[#15803D]';
    let alasan;
    if (p.status === 'ditangani') {
      alasan = `<span class="block text-d-body-md text-on-surface-variant">${esc(p.alasanAsli)}</span>
        <span class="inline-flex items-center gap-1 text-d-label-md font-semibold text-on-surface">${ikon('task_alt', 'text-[16px]')}Ditangani ${esc(kapan(p.ditangani.tanggal, hariIni()))} ${esc(p.ditangani.waktu)}</span>`;
    } else if (p.status === 'sesuai') {
      alasan = '<span class="text-d-body-md text-on-surface-variant" aria-label="Tidak ada masalah">—</span>';
    } else {
      alasan = `<span class="text-d-label-lg font-bold ${w.fg}">${esc(p.alasan)}</span>`;
    }
    const terakhir = p.latihanTerakhir === hariIni() ? 'Hari ini' : fmtTgl(p.latihanTerakhir);
    return `<tr data-id="${esc(p.id)}" tabindex="0" role="link" aria-label="Lihat detail ${esc(p.nama)}"
      class="h-[72px] border-b border-surface-container-high cursor-pointer hover:bg-primary-fixed/30 focus:bg-primary-fixed/30 transition-colors">
      <td class="pl-6 pr-4">${badgeStatus(p.status)}</td>
      <td class="px-4 whitespace-nowrap"><div class="flex items-center gap-2"><span class="text-d-title-md text-on-surface">${esc(p.nama)}</span>${p.nyeriBaru
        ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-st-red text-white text-[13px] font-semibold">${ikon('notifications', 'text-[14px]')}Laporan baru</span>` : ''}</div>
        <div class="text-d-caption text-on-surface-variant">${esc(p.operasi)} · minggu ${p.minggu}</div></td>
      <td class="px-4">${alasan}</td>
      <td class="px-4 whitespace-nowrap"><span class="text-d-title-md text-on-surface tabular-nums">${p.sudutMaks}°</span><span class="text-d-body-md text-on-surface-variant tabular-nums"> / ${p.target}°</span>
        <div class="text-d-caption text-on-surface-variant">heel slide</div></td>
      <td class="px-4 whitespace-nowrap">${badgeNyeri(p.nyeriTerakhir)}</td>
      <td class="pl-4 pr-6 whitespace-nowrap"><div class="flex items-center gap-3">
        <div class="w-24 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full ${warnaBar}" style="width:${persen.toFixed(1)}%"></div></div>
        <span class="text-d-label-lg font-bold text-on-surface">${p.kepatuhanMinggu}/7</span></div>
        <div class="text-d-caption text-on-surface-variant mt-0.5">Terakhir: ${esc(terakhir)}</div></td>
      <td class="pr-6 text-right">${ikon('chevron_right', 'text-primary-container text-[22px] align-middle')}</td></tr>`;
  }

  function render() {
    const semua = urutkanPasien(getPasienList());
    const jumlah = (g) => semua.filter((p) => STATUS_INFO[p.status].grup === g).length;
    const tampil = semua.filter((p) => (!filter || STATUS_INFO[p.status].grup === filter) && p.nama.toLowerCase().includes(cari.toLowerCase()));
    const chips = FILTER.filter((f) => !f.sembunyiKalauNol || jumlah(f.id) > 0 || filter === f.id).map((f) => {
      const w = WARNA[f.warna], on = filter === f.id;
      return `<button type="button" data-filter="${f.id}" aria-pressed="${on}"
        class="h-[52px] px-4 rounded-xl border flex items-center gap-2.5 text-[17px] font-bold ${w.fg} ${w.bg} ${on ? `ring-2 ring-offset-2 ring-current` : w.line}">
        <span class="w-2.5 h-2.5 rounded-full ${w.dot}"></span><span>${f.label(jumlah(f.id))}</span></button>`;
    }).join('');

    el.innerHTML = `${topbar()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8">
        <h1 class="text-d-headline-lg text-on-surface">Pasien</h1>
        <p class="text-d-body-md text-on-surface-variant mt-1">Diurutkan dari yang paling perlu perhatian · ${esc(fmtHariTglTahun(hariIni()))} · ${semua.length} pasien aktif</p>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3" role="group" aria-label="Filter status pasien">${chips}</div>
          <div class="flex flex-col gap-2 w-full sm:w-72"><label class="text-d-label-md font-medium text-on-surface" for="cari">Cari pasien</label>
            <input id="cari" type="search" value="${esc(cari)}" placeholder="Nama pasien" autocomplete="off"
              class="w-full h-12 px-4 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container"></div>
        </div>
        <div class="mt-6 bg-white border border-outline-variant rounded-xl overflow-hidden"><div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-outline-variant text-d-label-md font-medium text-on-surface-variant">
              <th class="py-3.5 pl-6 pr-4">Status</th><th class="py-3.5 px-4">Pasien</th><th class="py-3.5 px-4">Alasan</th>
              <th class="py-3.5 px-4">Sudut / target</th><th class="py-3.5 px-4">Nyeri terakhir</th>
              <th class="py-3.5 pl-4 pr-6">Kepatuhan minggu ini</th><th class="w-10" aria-label="Aksi"></th></tr></thead>
            <tbody>${tampil.map(barisPasien).join('') || '<tr><td colspan="7" class="px-6 py-8 text-center text-d-body-lg text-on-surface-variant">Tidak ada pasien yang cocok.</td></tr>'}</tbody>
          </table></div></div>
        <p class="mt-4 text-d-caption text-on-surface-variant">Urutan dan alasan dibuat sistem dari data alat; keputusan tetap di tangan fisioterapis.</p>
      </div></main>`;
  }

  el.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) { filter = filter === f.dataset.filter ? null : f.dataset.filter; render(); return; }
    const tr = e.target.closest('tr[data-id]');
    if (tr) location.hash = `/pasien/${tr.dataset.id}`;
  });
  el.addEventListener('keydown', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = `/pasien/${tr.dataset.id}`; }
  });
  el.addEventListener('input', (e) => {
    if (e.target.id !== 'cari') return;
    cari = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = el.querySelector('#cari'); inp.focus(); inp.setSelectionRange(pos, pos);
  });

  render();
  return subscribe(render);
}
