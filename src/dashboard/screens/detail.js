// Detail Pasien (T20, T21): saran sistem, tren sudut 14 hari, kalender kepatuhan, log nyeri.
import { topbar, ikon, badgeStatus, badgeNyeri, grafikSudut, grafikNyeri, teksTitikSudut, toast } from '../../components/dashboard.js';
import { esc, fmtTgl } from '../../lib/util.js';
import { saranSistem, kapan, HASIL_TINDAK_LANJUT } from '../../logic/rules.js';
import { getPasien, getRiwayatSudut, getKepatuhan, getNyeriList, tandaiNyeriDilihat, getTindakLanjut, simpanTindakLanjut, getRiwayatProgram, teksPerubahan } from '../../data/pasienData.js';
import { LATIHAN } from '../../data/dummy.js';
import { subscribe, hariIni } from '../../lib/store.js';

const SESI_IKON = {
  0: { ikon: 'close', cls: 'bg-surface-container-low text-outline', label: 'terlewat' },
  1: { ikon: 'check', cls: 'bg-primary-container text-on-primary', label: '1 sesi' },
  2: { ikon: 'done_all', cls: 'bg-primary text-on-primary', label: '2 sesi' },
  henti: { ikon: 'pause', cls: 'bg-st-amber-bg text-st-amber ring-2 ring-st-amber', label: 'dihentikan karena nyeri' },
};

export function detail(el, { id }) {
  // Panel "Hubungi & catat tindak lanjut": isian disimpan di sini supaya tidak hilang saat layar
  // digambar ulang (data baru dari app pasien / sinkron).
  let panelTerbuka = false;
  const isian = { hasil: null, catatan: '' };

  function panelHubungi(p) {
    if (!panelTerbuka) return '';
    const opsi = Object.entries(HASIL_TINDAK_LANJUT).map(([k, h]) => `<label class="flex items-center gap-3 min-h-[44px] px-4 rounded-lg border ${isian.hasil === k ? 'border-2 border-primary-container bg-primary-fixed/30' : 'border-outline-variant'} cursor-pointer">
        <input type="radio" name="hasil" value="${k}" ${isian.hasil === k ? 'checked' : ''} class="w-5 h-5 accent-[#0f766e]"><span class="text-d-body-lg text-on-surface">${esc(h.label)}</span></label>`).join('');
    const pemicu = p.status === 'sesuai' ? '' : `<p class="text-d-body-md text-on-surface-variant">Status sekarang: <b class="text-on-surface">${esc(p.alasanAsli ?? p.alasan)}</b>. Hasil "sudah dihubungi" menandai status ini sebagai sudah ditangani sampai ada data baru.</p>`;
    return `<section class="bg-white rounded-xl border border-outline-variant p-6 flex flex-col gap-5" aria-labelledby="judul-hubungi">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div><h2 id="judul-hubungi" class="text-d-headline-sm text-on-surface">Hubungi ${esc(p.nama)}</h2>
          <p class="text-d-body-lg mt-1"><span class="font-semibold text-on-surface tabular-nums">${esc(p.telepon)}</span> <span class="text-on-surface-variant">· nomor contoh (data demo)</span></p></div>
        <button type="button" data-act="salin" class="h-11 px-4 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-d-label-lg font-medium inline-flex items-center gap-2">${ikon('content_copy', 'text-[18px]')}Salin nomor</button>
      </div>
      ${pemicu}
      <fieldset class="flex flex-col gap-2"><legend class="text-d-label-lg font-semibold text-on-surface mb-2">Hasil menghubungi</legend>${opsi}</fieldset>
      <label class="flex flex-col gap-2"><span class="text-d-label-lg font-semibold text-on-surface">Catatan (opsional)</span>
        <textarea data-catatan maxlength="300" rows="3" placeholder="Misal: nyeri karena kursi terlalu rendah, intensitas diturunkan" class="w-full px-4 py-3 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container">${esc(isian.catatan)}</textarea></label>
      <div class="flex flex-wrap justify-end gap-3">
        <button type="button" data-act="tutup" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
        <button type="button" data-act="simpan-tl" ${isian.hasil ? '' : 'disabled'} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${ikon('check', 'text-[20px]')}Simpan tindak lanjut</button>
      </div>
    </section>`;
  }

  function render() {
    const p = getPasien(id);
    if (!p) { location.replace('#/'); return; }
    const semuaNyeri = getNyeriList(id);
    const nyeri = semuaNyeri.slice(0, 5);
    // Nyeri tertinggi per hari ikut ke tooltip titik sudut (kalau sesi itu sendiri tidak membawa nyeri).
    const nyeriHari = new Map();
    for (const n of semuaNyeri) nyeriHari.set(n.tanggal, Math.max(nyeriHari.get(n.tanggal) ?? -1, n.skala));
    const riwayat = getRiwayatSudut(id).slice(-14).map((d) => (nyeriHari.has(d.tanggal) ? { ...d, nyeri: nyeriHari.get(d.tanggal) } : d));
    const kepatuhan = getKepatuhan(id);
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

    const tindak = getTindakLanjut(id).slice(0, 5);
    const logTindak = tindak.map((t, i) => `<div class="py-3 px-2 ${i < tindak.length - 1 ? 'border-b border-surface-container-high' : ''}">
        <div class="text-d-body-md font-medium text-on-surface">${esc(fmtTgl(t.tanggal))} · ${esc(t.waktu)} · ${esc(HASIL_TINDAK_LANJUT[t.hasil]?.label ?? t.hasil)}</div>
        ${t.catatan ? `<p class="text-d-body-md text-on-surface mt-0.5">${esc(t.catatan)}</p>` : ''}
        ${t.alasan ? `<p class="text-d-caption text-on-surface-variant mt-0.5">Saat itu: ${esc(t.alasan)}</p>` : ''}</div>`).join('')
      || '<p class="text-d-body-md text-on-surface-variant py-2">Belum ada. Catat lewat tombol Hubungi.</p>';
    const wajar = riwayat.filter((r) => !r.meragukan);
    const kenaikan = wajar.length ? wajar.at(-1).sudutMaks - wajar[0].sudutMaks : 0;
    const ragu = riwayat.filter((r) => r.meragukan);
    const titikAkhir = wajar.at(-1);
    const op = p.tanggalOperasi ? ` · operasi ${fmtTgl(p.tanggalOperasi)} ${p.tanggalOperasi.slice(0, 4)}, minggu ${p.minggu}` : ` · minggu ${p.minggu}`;
    const da = p.dataAlat;
    const kapanAlat = da ? `${kapan(da.tanggal, hariIni())}${da.waktu ? ` ${da.waktu}` : ''}` : '';
    const barisAlat = da ? `<p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-d-body-md text-on-surface-variant">${ikon('sensors', 'text-[18px]')}
        <span>Data alat terakhir masuk <b class="text-on-surface font-medium">${esc(kapanAlat)}</b>${da.alat ? ` · ${esc(da.alat)}` : ''}</span>${da.kalibrasi === true
          ? `<span class="inline-flex items-center gap-1 text-st-green font-medium">${ikon('check_circle', 'text-[16px]')}kalibrasi berhasil</span>`
          : da.kalibrasi === false ? `<span class="inline-flex items-center gap-1 text-st-amber font-semibold">${ikon('warning', 'text-[16px]')}kalibrasi tidak tercatat, cek posisi alat</span>` : ''}</p>` : '';
    const prog = getRiwayatProgram(id).slice(0, 5);
    const logProgram = prog.map((r, i) => `<div class="py-3 px-2 ${i < prog.length - 1 ? 'border-b border-surface-container-high' : ''}">
        <div class="text-d-body-md font-medium text-on-surface">${esc(fmtTgl(r.tanggal))} · ${esc(r.waktu)} · ${esc(r.oleh)}</div>
        ${r.perubahan.length ? `<p class="text-d-body-md text-on-surface mt-0.5">${esc(teksPerubahan(r.perubahan))}</p>` : ''}
        ${r.pesan ? `<p class="text-d-body-md text-on-surface-variant mt-0.5">Pesan: "${esc(r.pesan)}"</p>` : ''}</div>`).join('')
      || '<p class="text-d-body-md text-on-surface-variant py-2">Belum ada perubahan sejak program awal.</p>';
    const catatanRagu = ragu.length
      ? `<p class="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-3 text-d-body-md text-on-surface">${ikon('help', 'text-[20px] text-on-surface-variant mt-0.5')}
          <span><b>Perlu dicek:</b> ${ragu.map((r) => `${r.sudutMaks}° (${esc(fmtTgl(r.tanggal))})`).join(', ')} di luar rentang wajar atau loncat terlalu jauh dari sesi sebelumnya. Kemungkinan alat bergeser atau kalibrasi salah. Titik abu-abu ini tidak dipakai untuk status, saran, dan kenaikan total.</span></p>`
      : '';

    const nt = p.status === 'ditangani' ? null : p.nyeriTinggi;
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
            <p class="text-d-body-lg text-on-surface-variant">${esc(p.diagnosis || `Pasca ${p.operasi} ${p.sisi}`)} ${esc(op)} · ${p.usia} tahun</p>
            ${barisAlat}
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" aria-expanded="${panelTerbuka}" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${ikon('call', 'text-[20px]')}Hubungi</button>
            <a href="#/pasien/${esc(id)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${ikon('tune', 'text-[20px]')}Atur program</a>
          </div>
        </div>
        ${peringatanNyeri}
        ${panelHubungi(p)}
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
            ${titikAkhir ? `<p class="text-d-body-md text-on-surface">Titik terakhir: ${esc(teksTitikSudut(titikAkhir))} <span class="text-on-surface-variant">(arahkan kursor ke titik lain untuk detailnya)</span></p>` : ''}
            ${catatanRagu}
            <div class="mt-2 pt-4 border-t border-[#E5E7EB]">
              <h3 class="text-d-title-md text-on-surface">Nyeri per hari (0–10)</h3>
              <p class="text-d-caption text-on-surface-variant">Tanggal sejajar dengan grafik sudut di atas, jadi kenaikan nyeri setelah target naik bisa terlihat.</p>
              ${grafikNyeri(riwayat, semuaNyeri)}
            </div>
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
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Riwayat tindak lanjut</h2>
              <div class="flex flex-col">${logTindak}</div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Riwayat perubahan program</h2>
              <div class="flex flex-col">${logProgram}</div>
            </section>
          </div>
        </div>
      </div></main>`;

    // Fisioterapis sudah membuka laporan ini -> tanda "Laporan baru" di daftar hilang.
    if (p.nyeriBaru) tandaiNyeriDilihat(id);
  }

  el.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'hubungi') { panelTerbuka = !panelTerbuka; render(); if (panelTerbuka) el.querySelector('#judul-hubungi')?.scrollIntoView?.({ block: 'nearest' }); }
    if (act === 'tutup') { panelTerbuka = false; render(); el.querySelector('[data-act="hubungi"]')?.focus(); }
    if (act === 'salin') {
      const nomor = getPasien(id).telepon;
      Promise.resolve(navigator.clipboard?.writeText(nomor)).then(() => toast(`Nomor ${nomor} disalin.`), () => toast(`Nomor: ${nomor}`));
    }
    if (act === 'simpan-tl' && isian.hasil) {
      simpanTindakLanjut(id, isian);
      const label = HASIL_TINDAK_LANJUT[isian.hasil].label;
      panelTerbuka = false; isian.hasil = null; isian.catatan = '';
      render();
      toast(`Tindak lanjut tersimpan: ${label}.`);
    }
  });
  el.addEventListener('change', (e) => {
    if (e.target.name === 'hasil') { isian.hasil = e.target.value; render(); el.querySelector(`input[name="hasil"][value="${isian.hasil}"]`)?.focus(); }
  });
  el.addEventListener('input', (e) => {
    if (e.target.matches('[data-catatan]')) isian.catatan = e.target.value;
  });

  render();
  return subscribe(render);
}
