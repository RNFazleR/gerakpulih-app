// Layar Pasang Alat (T13): langkah pasang strap, kalibrasi kaki lurus 3 detik.
// Tombol "Lanjut ke latihan" baru aktif setelah kalibrasi selesai.
import { headerStack, ikon, tombolUtama, diagramKaki, TEKS_POSISI } from '../../components/pasien.js';
import { esc } from '../../lib/util.js';
import { sensor } from '../../sensor/index.js';
import { getProgram } from '../../data/pasienData.js';
import { PASIEN_APP_ID } from '../../data/dummy.js';
import { mulaiSesi } from '../sesiState.js';
import { ucapkan } from '../../lib/suara.js';

const DURASI_MS = 3000;

export function pasang(el) {
  const langkah = { paha: false, betis: false };
  let kal = 'siap'; // siap | jalan | selesai
  let persen = 0, anim = null, status = sensor.getStatus();

  function barisLangkah(no, judul, selesai, aksi, label) {
    const bulat = selesai
      ? `<div class="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center shrink-0">${ikon('check', 'text-on-primary text-[20px] icon-fill')}</div>`
      : `<div class="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-[inset_0_0_0_2.5px_#0f766e]"><span class="text-body-lg-bold">${no}</span></div>`;
    const kanan = aksi
      ? `<button type="button" data-act="${aksi}" aria-pressed="${selesai}" class="min-h-[44px] px-3 rounded-lg text-label-md ${selesai ? 'text-primary' : 'text-primary-container border border-primary-container'}">${selesai ? 'Selesai' : 'Tandai selesai'}</button>`
      : `<span class="text-label-md ${selesai ? 'text-primary font-bold' : 'text-primary-container'}">${esc(label)}</span>`;
    return `<div class="flex items-center justify-between min-h-[52px] gap-3"><div class="flex items-center gap-3">${bulat}<span class="text-body-lg-bold text-on-surface">${esc(judul)}</span></div>${kanan}</div>`;
  }

  function render() {
    const strapOk = langkah.paha && langkah.betis;
    const labelKal = kal === 'selesai' ? 'Berhasil' : kal === 'jalan' ? 'Tahan lurus…' : strapOk ? 'Siap kalibrasi' : 'Menunggu';
    let bawah;
    if (kal === 'selesai') {
      bawah = `<div class="bg-surface-container-low rounded-lg p-4 flex items-center gap-3 mt-1" role="status">
          <div class="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center shrink-0">${ikon('task_alt', 'text-on-primary text-[18px] icon-fill')}</div>
          <p class="text-body-lg-bold text-primary">Kalibrasi selesai · lampu hijau alat menyala</p></div>`;
    } else if (!status.connected) {
      bawah = `<div class="bg-st-red-bg rounded-lg p-4 flex items-start gap-3 mt-1" role="alert">${ikon('sensors_off', 'text-st-red text-[24px] shrink-0')}
          <div><p class="text-body-lg-bold text-st-red">Alat belum tersambung</p><p class="text-body-md text-on-error-container">${esc(status.message || '')}. Nyalakan alat lalu tekan Sambungkan.</p>
          <button type="button" data-act="sambung" class="mt-2 min-h-[44px] px-4 rounded-lg bg-white border border-st-red-line text-st-red text-label-md">Sambungkan</button></div></div>`;
    } else {
      bawah = `<p class="text-body-lg text-muted mt-1">${strapOk ? 'Tekan tombol, lalu tahan kaki tetap lurus.' : 'Tandai dulu kedua strap sudah terpasang.'}</p>`;
    }

    const tombol = kal === 'selesai'
      ? tombolUtama(`<span>Lanjut ke latihan</span>${ikon('arrow_forward', 'text-[24px]')}`, 'data-act="lanjut"')
      : tombolUtama(`${ikon('play_arrow', 'text-[26px]')}<span>${kal === 'jalan' ? 'Mengkalibrasi…' : 'Mulai kalibrasi'}</span>`,
        `data-act="kalibrasi" ${!strapOk || kal === 'jalan' || !status.connected ? 'disabled' : ''}`);

    el.innerHTML = `${headerStack('Pasang Alat', { kembali: '#/beranda' })}
      <main class="w-full max-w-[600px] mx-auto px-margin pt-header-stack pb-10 flex flex-col gap-5">
        <section class="bg-white rounded-xl p-4 shadow-sm flex flex-col items-center">
          <div class="w-full bg-surface-container-low rounded-lg p-2 flex items-center justify-center min-h-[140px]">${diagramKaki}</div>
          <div class="flex items-start gap-2 w-full px-1 mt-3">${ikon('info', 'text-primary-container text-[20px] shrink-0 mt-0.5')}<p class="text-body-lg leading-snug text-muted">${TEKS_POSISI}</p></div>
        </section>
        <section>
          <h2 class="text-headline-md text-on-surface mb-3">Langkah pemasangan</h2>
          <div class="flex flex-col divide-y divide-surface-variant">
            ${barisLangkah(1, 'Pasang strap di paha', langkah.paha, 'paha')}
            ${barisLangkah(2, 'Pasang strap di betis', langkah.betis, 'betis')}
            ${barisLangkah(3, 'Luruskan kaki 3 detik', kal === 'selesai', null, labelKal)}
          </div>
        </section>
        <section class="flex flex-col gap-2 border-t border-surface-variant pt-4">
          <div class="flex justify-between items-center"><span class="text-body-md-bold text-muted">Progres kalibrasi</span>
            <span data-persen class="text-body-md-bold ${kal === 'selesai' ? 'text-primary-container' : 'text-muted'}">${persen}%</span></div>
          <div class="w-full h-3 rounded-full bg-surface-container overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${persen}" aria-label="Progres kalibrasi">
            <div data-bar class="h-full bg-primary-container rounded-full" style="width:${persen}%"></div></div>
          ${bawah}
        </section>
        <div class="pt-1">${tombol}</div>
      </main>`;
  }

  function setPersen(p) {
    persen = p;
    const bar = el.querySelector('[data-bar]'); if (bar) bar.style.width = `${p}%`;
    const t = el.querySelector('[data-persen]'); if (t) t.textContent = `${p}%`;
    el.querySelector('[role=progressbar]')?.setAttribute('aria-valuenow', String(p));
  }

  async function kalibrasi() {
    kal = 'jalan'; persen = 0; render();
    ucapkan('Luruskan kaki dan tahan tiga detik');
    const t0 = Date.now();
    anim = setInterval(() => setPersen(Math.min(95, Math.round(((Date.now() - t0) / DURASI_MS) * 95))), 100);
    await sensor.calibrate();
    clearInterval(anim);
    if (!el.isConnected) return;
    kal = 'selesai'; persen = 100; render();
    ucapkan('Kalibrasi selesai');
  }

  el.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'paha' || act === 'betis') { langkah[act] = !langkah[act]; render(); }
    if (act === 'kalibrasi') kalibrasi();
    if (act === 'sambung') { try { await sensor.sambungUlang(); } catch (err) { status = { ...status, message: err.message }; render(); } }
    if (act === 'lanjut') {
      const heel = getProgram(PASIEN_APP_ID).find((p) => p.latihan === 'heel_slide');
      mulaiSesi(heel);
      location.hash = '/sesi';
    }
  });

  render();
  const off = sensor.onStatus((st) => {
    const berubah = st.connected !== status.connected;
    status = st;
    if (berubah && kal !== 'jalan') render();
  });
  return () => { off(); clearInterval(anim); };
}
