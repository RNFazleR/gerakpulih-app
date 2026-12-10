// ============================================================
// PANEL DEMO (pojok kanan bawah app pasien). Untuk presentasi tanpa alat:
// pilih sumber sensor, ganti skenario simulasi, picu nyeri / putus koneksi,
// +1 repetisi, selesaikan set. Sembunyikan dengan ?demo=0 di URL.
// ============================================================
import { ikon } from '../components/pasien.js';
import { esc } from '../lib/util.js';
import { sensor, SUMBER } from '../sensor/index.js';
import { SKENARIO } from '../sensor/mockSensor.js';
import { resetDemo, getSinkron, subscribe } from '../lib/store.js';

// Status sinkron online (Firebase): teks dan warna.
const SINKRON = {
  mati: ['Data cuma tersimpan di perangkat ini (Firebase belum diisi).', 'text-muted'],
  menyambung: ['Menyambung ke database online...', 'text-muted'],
  aktif: ['Tersinkron online dengan dashboard.', 'text-st-green'],
  offline: ['Offline: data disimpan dulu, dikirim begitu ada internet.', 'text-st-red'],
  gagal: ['Sinkron online gagal', 'text-st-red'],
};

export function pasangDemoPanel() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let buka = false, galat = '', status = sensor.getStatus();

  const chip = (on, attrs, isi) => `<button type="button" ${attrs} aria-pressed="${on}"
    class="min-h-[44px] px-3 rounded-lg text-[15px] font-semibold border ${on ? 'bg-primary-container text-white border-primary-container' : 'bg-white text-on-surface border-outline-variant'} disabled:opacity-40">${isi}</button>`;

  function render() {
    const src = sensor.sumber;
    const mock = sensor.kind === 'mock';
    // Ada nav bawah: tombol bulat di atas nav. Tanpa nav (tombol besar di bawah): tab sempit di tepi kiri layar.
    const adaNav = /^#\/(beranda|riwayat)?$/.test(location.hash || '#/');
    const tombolBuka = adaNav
      ? `<button type="button" data-act="toggle" aria-expanded="${buka}" aria-controls="panel-demo" aria-label="Panel demo" title="Panel demo"
      class="fixed left-2 bottom-[84px] w-11 h-11 rounded-full z-40 bg-on-surface/70 text-white shadow-lg flex items-center justify-center">${ikon('tune', 'text-[22px]')}</button>`
      : `<button type="button" data-act="toggle" aria-expanded="${buka}" aria-controls="panel-demo" aria-label="Panel demo" title="Panel demo"
      class="fixed left-0 top-[40%] w-11 h-12 z-40 flex items-center"><span class="w-7 h-12 rounded-r-full pr-0.5 bg-on-surface/70 text-white shadow-lg flex items-center justify-center">${ikon('tune', 'text-[18px]')}</span></button>`;
    document.getElementById('app').inert = buka;
    if (!buka) { host.innerHTML = tombolBuka; return; }

    const sumber = Object.entries(SUMBER).map(([k, v]) => chip(sensor.kind === k, `data-sumber="${k}"`, esc(v.label))).join('');
    const skenario = mock ? `<div class="flex flex-col gap-2"><span class="text-[13px] font-semibold uppercase tracking-wide text-muted">Skenario gerakan</span>
        <div class="flex flex-wrap gap-2">${SKENARIO.map((x) => chip(src.skenario === x.id, `data-skenario="${x.id}"`, esc(x.label))).join('')}</div>
        ${src.skenario === 'manual' ? `<label class="flex items-center gap-3 mt-1"><span class="text-[15px] w-24">Sudut <b data-manual-val>0°</b></span>
          <input type="range" min="0" max="130" value="0" data-manual class="flex-1 accent-[#0f766e]" aria-label="Sudut lutut manual"></label>` : ''}
      </div>` : '';

    host.innerHTML = `${tombolBuka}
      <div class="fixed inset-0 z-40 bg-black/30" data-act="toggle"></div>
      <section id="panel-demo" role="dialog" aria-modal="true" aria-label="Panel demo" class="fixed inset-x-0 bottom-0 z-50 max-w-[600px] mx-auto bg-white rounded-t-2xl shadow-2xl p-5 pb-8 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        <div class="flex items-center justify-between"><h2 class="text-headline-md">Panel demo</h2>
          <button type="button" data-act="toggle" class="min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Tutup panel">${ikon('close')}</button></div>
        <div class="flex flex-col gap-2"><span class="text-[13px] font-semibold uppercase tracking-wide text-muted">Sumber sensor</span>
          <div class="flex flex-wrap gap-2">${sumber}</div>
          <p class="text-[14px] ${status.connected ? 'text-st-green' : 'text-st-red'}">${esc(status.message || '')}${status.calibrated ? ' · terkalibrasi' : ''}</p>
          ${galat ? `<p class="text-[14px] text-st-red">${esc(galat)}</p>` : ''}
          ${sensor.kind === 'ble' ? '<p class="text-[13px] text-muted">Pilih perangkat "GerakPulih". Alat perlu firmware versi BLE (firmware/gerakpulih_ble).</p>' : ''}
        </div>
        ${skenario}
        <div class="flex flex-col gap-2"><span class="text-[13px] font-semibold uppercase tracking-wide text-muted">Kejadian</span>
          <div class="flex flex-wrap gap-2">
            ${chip(false, `data-act="nyeri" ${mock ? '' : 'disabled'}`, 'Ketuk alat 2× (nyeri)')}
            ${status.connected ? chip(false, `data-act="putus" ${mock ? '' : 'disabled'}`, 'Putuskan sensor') : chip(false, 'data-act="sambung"', 'Sambungkan lagi')}
          </div></div>
        <div class="flex flex-col gap-2"><span class="text-[13px] font-semibold uppercase tracking-wide text-muted">Sesi (di layar Sesi Latihan)</span>
          <div class="flex flex-wrap gap-2">${chip(false, 'data-act="tambah"', '+1 repetisi')}${chip(false, 'data-act="selesai-set"', 'Selesaikan set')}</div></div>
        <p class="text-[14px] ${SINKRON[getSinkron().status][1]}">${esc(SINKRON[getSinkron().status][0])}${getSinkron().pesan ? ` (${esc(getSinkron().pesan)})` : ''}</p>
        <div class="flex flex-wrap gap-2 pt-2 border-t border-surface-variant">
          <a href="../dashboard/" target="_blank" rel="noopener" class="min-h-[44px] px-3 rounded-lg text-[15px] font-semibold border border-outline-variant flex items-center gap-1">${ikon('open_in_new', 'text-[18px]')}Buka dashboard</a>
          ${chip(false, 'data-act="reset"', 'Reset data demo')}
        </div>
      </section>`;
  }

  const kunciFokus = (b) => ['act', 'sumber', 'skenario'].filter((k) => b.dataset[k]).map((k) => `[data-${k}="${b.dataset[k]}"]`).join('');
  // Setelah render ulang: panel baru dibuka -> tombol Tutup; ditutup -> tombol Panel demo; selain itu tombol yang sama.
  function pulihkanFokus(tadiBuka, kunci) {
    const el = !buka ? host.querySelector('[aria-controls="panel-demo"]')
      : !tadiBuka ? host.querySelector('[aria-label="Tutup panel"]')
        : host.querySelector(`#panel-demo ${kunci}`) || host.querySelector('[aria-label="Tutup panel"]');
    el?.focus();
  }

  host.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act],[data-sumber],[data-skenario]');
    if (!b) return;
    const tadiBuka = buka, kunci = kunciFokus(b);
    galat = '';
    try {
      if (b.dataset.sumber) await sensor.pakai(b.dataset.sumber);
      if (b.dataset.skenario) sensor.sumber.setSkenario(b.dataset.skenario);
      switch (b.dataset.act) {
        case 'toggle': buka = !buka; break;
        case 'nyeri': sensor.sumber.tekanNyeri?.(); buka = false; break;
        case 'putus': sensor.sumber.putus?.(); break;
        case 'sambung': await sensor.sambungUlang(); break;
        case 'tambah': window.dispatchEvent(new Event('gp:tambah-rep')); break;
        case 'selesai-set': window.dispatchEvent(new Event('gp:selesai-set')); break;
        case 'reset':
          if (confirm('Hapus semua data demo (sesi, nyeri, program yang diubah)?')) { resetDemo(); location.hash = '/beranda'; buka = false; }
          break;
        default:
      }
    } catch (err) {
      galat = err?.name === 'NotFoundError' ? 'Tidak ada perangkat yang dipilih.' : (err?.message || String(err));
    }
    render();
    if (tadiBuka || buka) pulihkanFokus(tadiBuka, kunci);
  });

  // Esc menutup panel; Tab berputar di dalam panel.
  document.addEventListener('keydown', (e) => {
    if (!buka) return;
    if (e.key === 'Escape') { buka = false; render(); pulihkanFokus(true, ''); return; }
    if (e.key !== 'Tab') return;
    const fokus = [...host.querySelectorAll('#panel-demo :is(button, a, input):not([disabled])')];
    const awal = fokus[0], akhir = fokus.at(-1);
    if (!host.querySelector('#panel-demo').contains(document.activeElement)) { e.preventDefault(); awal.focus(); }
    else if (e.shiftKey && document.activeElement === awal) { e.preventDefault(); akhir.focus(); }
    else if (!e.shiftKey && document.activeElement === akhir) { e.preventDefault(); awal.focus(); }
  });

  host.addEventListener('input', (e) => {
    if (!e.target.matches('[data-manual]')) return;
    const v = Number(e.target.value);
    sensor.sumber.setManual?.(v);
    const lbl = host.querySelector('[data-manual-val]'); if (lbl) lbl.textContent = `${v}°`;
  });

  sensor.onStatus((st) => { status = st; if (buka) render(); });
  let sinkronTerakhir = getSinkron().status;
  subscribe(() => { if (getSinkron().status !== sinkronTerakhir) { sinkronTerakhir = getSinkron().status; if (buka) render(); } });
  window.addEventListener('hashchange', render);
  render();
}
