// Layar Lapor Nyeri (T15): skala 0-10 tombol besar, pita ringan/sedang/tinggi dari config.js.
// Nyeri tinggi (>= 7) menyarankan berhenti dan mengakhiri sesi.
import { headerStack, ikon, tombolUtama, tombolKedua } from '../../components/pasien.js';
import { esc, fmtJam } from '../../lib/util.js';
import { pitaNyeri } from '../../logic/config.js';
import { LATIHAN } from '../../data/dummy.js';
import { simpanNyeri } from '../../data/pasienData.js';
import { getSesi, sesiAktif, akhiriSesi } from '../sesiState.js';
import { ucapkan } from '../../lib/suara.js';

export function nyeri(el) {
  const s = sesiAktif() ? getSesi() : null;
  const jam = fmtJam();
  const konteks = s ? `${LATIHAN[s.latihan].nama} · set ${s.setKe} · ${jam}` : `Di luar sesi · ${jam}`;
  let skala = null;

  function tombolAngka(n) {
    const pilih = n === skala;
    const tinggi = pilih && pitaNyeri(n).level === 'tinggi';
    const cls = pilih
      ? (tinggi ? 'bg-st-red border-st-red text-white' : 'bg-primary-container border-primary-container text-white')
      : 'bg-white border-[#8A94A0] text-on-surface active:bg-slate-100';
    return `<button type="button" data-skala="${n}" aria-pressed="${pilih}" aria-label="Skala ${n}${pilih ? ' terpilih' : ''}"
      class="h-14 rounded-xl border-[1.5px] text-[22px] font-bold flex items-center justify-center transition-colors ${cls}">${n}</button>`;
  }

  function kartuPita() {
    if (skala == null) return `<section class="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">${ikon('touch_app', 'text-primary-container text-[24px] shrink-0')}
      <p class="text-body-lg text-muted">Pilih satu angka yang paling sesuai dengan rasa nyeri saat ini.</p></section>`;
    const p = pitaNyeri(skala);
    if (p.level === 'tinggi') {
      return `<section class="rounded-xl p-5 flex items-start gap-4 bg-st-red-bg" role="alert">
        <div class="w-12 h-12 rounded-xl bg-error/15 flex items-center justify-center shrink-0 text-error">${ikon('warning', 'text-[28px] icon-fill')}</div>
        <div class="flex flex-col gap-1.5 min-w-0"><h3 class="text-headline-md text-on-error-container">${esc(p.judul)}</h3>
          <p class="text-body-md text-on-error-container">${esc(p.teks)}</p>
          <p class="text-body-md text-on-error-container pt-1"><span class="font-bold">Yang bisa dilakukan:</span> ${esc(p.protokol)}</p></div></section>`;
    }
    const amber = p.level === 'sedang';
    return `<section class="rounded-xl p-4 flex items-start gap-3 ${amber ? 'bg-st-amber-bg' : 'bg-surface-container-low'}" role="status">
      <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 ${amber ? 'text-st-amber' : 'text-primary-container'}">${ikon(amber ? 'self_improvement' : 'verified', 'text-[24px]')}</div>
      <div class="flex flex-col"><span class="text-body-md-bold ${amber ? 'text-st-amber' : 'text-on-surface'}">${esc(p.judul)}</span>
        <p class="text-body-lg text-muted leading-snug mt-0.5">${esc(p.teks)}</p></div></section>`;
  }

  function tombolAksi() {
    if (skala == null) return tombolUtama(`${ikon('save', 'text-[24px]')}<span>Pilih angka dulu</span>`, 'disabled');
    const p = pitaNyeri(skala);
    if (!p.bolehLanjut) {
      return `<button type="button" data-act="berhenti" class="w-full h-[72px] bg-error text-on-error rounded-xl text-button-primary flex items-center justify-center gap-2 active:bg-on-error-container">${ikon('stop_circle', 'text-[26px]')}<span>Simpan &amp; berhenti</span></button>`;
    }
    if (!s) return tombolUtama(`${ikon('save', 'text-[24px]')}<span>Simpan</span>`, 'data-act="simpan"');
    return `${tombolUtama(`${ikon('bed', 'text-[24px]')}<span>Simpan &amp; istirahat</span>`, 'data-act="istirahat"')}
      ${tombolKedua(`${ikon('play_arrow', 'text-[22px]')}<span>Lanjut latihan</span>`, 'data-act="lanjut"')}`;
  }

  function render() {
    const badge = skala == null ? '' : (() => {
      const lv = pitaNyeri(skala).level;
      const cls = { ringan: 'bg-st-green-bg text-st-green', sedang: 'bg-st-amber-bg text-st-amber', tinggi: 'bg-st-red-bg text-st-red' }[lv];
      return `<span class="px-3 py-1 rounded-full text-label-md ${cls}">${lv[0].toUpperCase()}${lv.slice(1)}</span>`;
    })();
    el.innerHTML = `${headerStack('Lapor nyeri', { kembali: s ? '#/sesi' : '#/beranda' })}
      <main class="w-full max-w-[600px] mx-auto px-margin pt-24 pb-10 flex flex-col gap-5">
        <section class="flex flex-col gap-1"><h2 class="text-headline-lg text-on-surface leading-tight">Seberapa nyeri lututnya?</h2>
          <p class="text-body-md text-muted">${esc(konteks)}</p></section>
        <section class="flex flex-col gap-3">
          <div class="flex items-center justify-between"><span class="text-body-lg-bold text-on-surface">Skala Nyeri (NRS)</span>${badge}</div>
          <div class="grid grid-cols-6 gap-2">${[0, 1, 2, 3, 4, 5].map(tombolAngka).join('')}</div>
          <div class="grid grid-cols-5 gap-2 px-[8%]">${[6, 7, 8, 9, 10].map(tombolAngka).join('')}</div>
          <div class="flex items-center justify-between pt-1 text-muted">
            <span class="flex items-center gap-1.5">${ikon('sentiment_satisfied', 'text-[18px]')}<span class="text-body-md">0 = tidak nyeri</span></span>
            <span class="flex items-center gap-1.5">${ikon('sentiment_very_dissatisfied', 'text-[18px]')}<span class="text-body-md">10 = sangat nyeri</span></span></div>
        </section>
        ${kartuPita()}
        <div class="pt-1 flex flex-col gap-3">${tombolAksi()}</div>
      </main>`;
  }

  function simpan() {
    const rec = simpanNyeri({ latihan: s?.latihan ?? null, set: s?.setKe ?? null, skala, waktu: jam });
    if (s) s.nyeri = { skala, waktu: rec.waktu };
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-skala],[data-act]');
    if (!b) return;
    if (b.dataset.skala != null) {
      skala = Number(b.dataset.skala);
      render();
      if (pitaNyeri(skala).level === 'tinggi') ucapkan('Sebaiknya berhenti dulu.');
      return;
    }
    const act = b.dataset.act;
    if (act === 'simpan') { simpan(); location.hash = '/beranda'; }
    if (act === 'istirahat') { simpan(); s.dijeda = true; location.hash = '/sesi'; }
    if (act === 'lanjut') { simpan(); s.dijeda = false; location.hash = '/sesi'; }
    if (act === 'berhenti') {
      simpan();
      if (s) { akhiriSesi({ dihentikan: true }); location.hash = '/ringkasan'; } else location.hash = '/beranda';
    }
  });

  render();
  return undefined;
}
