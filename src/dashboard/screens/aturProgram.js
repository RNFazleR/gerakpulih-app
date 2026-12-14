// Atur Program (T22): set, repetisi, target sudut per latihan, dengan batas rentang.
// Nilai di luar rentang ditolak (pesan merah + tombol Simpan mati). Simpan -> T23 (dikirim ke app pasien).
import { topbar, ikon } from '../../components/dashboard.js';
import { esc } from '../../lib/util.js';
import { BATAS, LATIHAN } from '../../data/dummy.js';
import { getPasien, getProgram, simpanProgram, bandingkanProgram } from '../../data/pasienData.js';

const KOLOM = {
  set: { label: 'Set', rentang: BATAS.set, langkah: 1, satuan: '' },
  repetisi: { label: 'Repetisi', rentang: BATAS.repetisi, langkah: 1, satuan: '' },
  target: { label: 'Target sudut', rentang: BATAS.target, langkah: BATAS.langkahTarget, satuan: '°' },
};

const judulKolom = (f) => (f === 'target' ? `Target sudut (${BATAS.target.join('–')}°)` : `${KOLOM[f].label} (${BATAS[f].join('–')})`);

export function aturProgram(el, { id }) {
  const p = getPasien(id);
  if (!p) { location.replace('#/'); return undefined; }
  const asli = getProgram(id);
  const draft = asli.map((x) => ({ ...x }));
  const teks = {}; // isian mentah yang belum valid, kunci "i:field"
  let pesan = '';   // pesan untuk pasien, ikut terkirim bersama program (B5 review fisioterapis)

  const valid = (field, v) => Number.isInteger(v) && v >= KOLOM[field].rentang[0] && v <= KOLOM[field].rentang[1];
  const adaGalat = () => Object.keys(teks).length > 0;

  function stepper(i, field) {
    const k = KOLOM[field], v = draft[i][field], key = `${i}:${field}`;
    const mentah = teks[key];
    const berubah = asli[i][field] !== v && mentah === undefined;
    const galat = mentah !== undefined;
    const nama = LATIHAN[draft[i].latihan].nama;
    const btn = (arah, dis) => `<button type="button" data-step="${arah}" data-i="${i}" data-f="${field}" ${dis ? 'disabled' : ''}
      aria-label="${arah === '+' ? 'Tambah' : 'Kurangi'} ${k.label.toLowerCase()} ${esc(nama)}"
      class="w-14 h-full flex items-center justify-center text-primary-container text-2xl font-bold hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed">${arah === '+' ? '+' : '−'}</button>`;
    const idGalat = `galat-${i}-${field}`;
    return `<div class="flex flex-col gap-1.5">
      <span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant" aria-hidden="true">${judulKolom(field)}</span>
      <div class="h-16 w-[220px] rounded-[10px] border ${galat ? 'border-2 border-st-red' : berubah ? 'border-2 border-primary-container' : 'border-[#8A94A0]'} bg-white flex items-stretch overflow-hidden focus-within:ring-2 focus-within:ring-primary-container focus-within:ring-offset-2">
        ${btn('-', galat || v <= k.rentang[0])}
        <label class="flex-1 flex items-center justify-center border-x border-[#8A94A0]">
          <span class="sr-only">${k.label} ${esc(nama)}</span>
          <input data-i="${i}" data-f="${field}" inputmode="numeric" value="${esc(mentah ?? v)}" aria-invalid="${galat}"${galat ? ` aria-describedby="${idGalat}"` : ''}
            class="w-16 text-center text-[22px] font-semibold text-on-surface bg-transparent focus:outline-none"><span class="text-[22px] font-semibold">${k.satuan}</span></label>
        ${btn('+', galat || v >= k.rentang[1])}
      </div>
      ${galat ? `<span id="${idGalat}" class="text-d-label-md font-semibold text-st-red" role="alert">Harus ${k.rentang[0]}–${k.rentang[1]}${k.satuan}</span>` : ''}
      ${berubah ? `<span class="text-d-label-md"><b class="text-primary-container">Diubah</b> <span class="text-on-surface-variant">· sebelumnya ${asli[i][field]}${k.satuan}</span></span>` : ''}
    </div>`;
  }

  function render() {
    const fokus = document.activeElement?.matches?.('input[data-i]') ? `${document.activeElement.dataset.i}:${document.activeElement.dataset.f}` : null;
    const rows = draft.map((x, i) => {
      const l = LATIHAN[x.latihan];
      const ket = l.keteranganTarget ? `<p class="mt-1.5 text-d-label-md text-on-surface-variant w-[220px]">${esc(l.keteranganTarget)}</p>` : '';
      const target = l.targetBisaDiubah ? stepper(i, 'target') + ket : `<div class="flex flex-col gap-1.5"><span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant">Target sudut</span><span class="text-d-body-lg text-on-surface-variant">${esc(l.targetTetapLabel)}</span></div>`;
      return `<tr class="flex flex-wrap gap-x-2 pb-4 lg:pb-0 lg:table-row ${i < draft.length - 1 ? 'border-b border-outline-variant' : ''}">
        <td class="w-full lg:w-auto px-6 pt-6 pb-2 lg:py-6 lg:pl-8 lg:pr-4 align-top"><div class="text-d-title-md text-on-surface">${esc(l.nama)}</div><div class="text-d-body-md text-on-surface-variant">${esc(l.deskripsi)}</div></td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${stepper(i, 'set')}</td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${stepper(i, 'repetisi')}</td>
        <td class="px-6 py-2 lg:py-6 lg:pl-4 lg:pr-8 align-top">${target}</td></tr>`;
    }).join('');
    const perubahan = bandingkanProgram(asli, draft).length;

    el.innerHTML = `${topbar()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/pasien/${esc(id)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${ikon('chevron_left', 'text-[18px] mr-1')}${esc(p.nama)}</a>
            <h1 class="text-d-headline-lg text-on-surface mt-1">Atur program latihan</h1>
            <p class="text-d-body-lg text-on-surface-variant">${esc(p.nama)} · Pasca ${esc(p.operasi)} ${esc(p.sisi)} · minggu ${p.minggu}</p>
          </div>
          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-outline-variant bg-white px-6 py-3 text-d-body-md">
            <dt class="text-d-label-md font-semibold uppercase tracking-wide text-on-surface-variant">Data terakhir</dt>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Sudut maks</dt><dd class="font-semibold">${p.sudutMaks}°</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Nyeri terakhir</dt><dd class="font-semibold">${p.nyeriTerakhir}/10</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Kepatuhan</dt><dd class="font-semibold">${p.kepatuhanMinggu}/7 hari</dd></div>
          </dl>
        </div>
        <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
          <table class="block lg:table w-full text-left border-collapse lg:min-w-[900px]">
            <thead class="hidden lg:table-header-group bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
              <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">${judulKolom('set')}</th>
              <th class="py-4 px-4">${judulKolom('repetisi')}</th><th class="py-4 pl-4 pr-8">${judulKolom('target')}</th></tr></thead>
            <tbody class="block lg:table-row-group">${rows}</tbody></table></div>
        <label class="bg-white border border-outline-variant rounded-xl px-6 py-5 flex flex-col gap-2">
          <span class="text-d-title-md text-on-surface">Pesan untuk ${esc(p.nama)} <span class="text-d-body-md text-on-surface-variant font-normal">(opsional)</span></span>
          <span class="text-d-body-md text-on-surface-variant">Muncul di Beranda aplikasi pasien bersama perubahan program. Pakai kalimat sederhana.</span>
          <textarea data-pesan maxlength="200" rows="2" placeholder="Misal: Pakai kursi yang lebih tinggi dulu. Berhenti kalau nyeri di atas 5."
            class="w-full px-4 py-3 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container">${esc(pesan)}</textarea>
        </label>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p class="flex items-start gap-2 text-d-body-lg text-on-surface-variant max-w-xl">${ikon('info', 'text-[22px] mt-0.5')}Berlaku mulai sesi berikutnya. ${esc(p.nama)} akan mendapat notifikasi di aplikasinya.</p>
          <div class="flex items-center gap-3">
            <button type="button" data-act="batal" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
            <button type="button" data-act="simpan" ${adaGalat() ? 'disabled' : ''} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${ikon('check', 'text-[20px]')}Simpan program${perubahan ? ` (${perubahan} perubahan)` : ''}</button>
          </div>
        </div>
      </div></main>`;

    if (fokus) {
      const [i, f] = fokus.split(':');
      const inp = el.querySelector(`input[data-i="${i}"][data-f="${f}"]`);
      if (inp) { inp.focus(); const n = inp.value.length; inp.setSelectionRange(n, n); }
    }
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step],[data-act]');
    if (!b || b.disabled) return;
    if (b.dataset.step) {
      const i = Number(b.dataset.i), f = b.dataset.f, k = KOLOM[f];
      const v = draft[i][f] + (b.dataset.step === '+' ? k.langkah : -k.langkah);
      draft[i][f] = Math.min(k.rentang[1], Math.max(k.rentang[0], v));
      render();
    }
    if (b.dataset.act === 'batal') {
      const berubah = bandingkanProgram(asli, draft).length || adaGalat() || pesan.trim();
      if (!berubah || confirm('Buang perubahan yang belum disimpan?')) location.hash = `/pasien/${id}`;
    }
    if (b.dataset.act === 'simpan' && !adaGalat()) {
      simpanProgram(id, draft, pesan);
      location.hash = `/pasien/${id}/tersimpan`;
    }
  });

  el.addEventListener('input', (e) => {
    if (e.target.matches('[data-pesan]')) { pesan = e.target.value; return; }
    const inp = e.target.closest('input[data-i]');
    if (!inp) return;
    const i = Number(inp.dataset.i), f = inp.dataset.f, key = `${i}:${f}`;
    const v = Number(inp.value.trim());
    if (inp.value.trim() !== '' && valid(f, v)) { draft[i][f] = v; delete teks[key]; } else teks[key] = inp.value;
    render();
  });

  render();
  return undefined;
}
