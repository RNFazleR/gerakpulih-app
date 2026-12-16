// Layar Ringkasan Sesi (T16): sudut maks vs kemarin, repetisi, nyeri. Disimpan otomatis
// (localStorage) dan langsung muncul di dashboard fisioterapis.
import { headerStack, ikon, tombolUtama } from '../../components/pasien.js';
import { esc } from '../../lib/util.js';
import { LATIHAN, FISIOTERAPIS } from '../../data/dummy.js';
import { simpanSesi, getRiwayatSudut } from '../../data/pasienData.js';
import { PASIEN_APP_ID } from '../../data/dummy.js';
import { hariIni } from '../../lib/store.js';
import { pitaNyeri } from '../../logic/config.js';
import { getSesi, totalRepetisi, hapusSesi } from '../sesiState.js';
import { sensor, SUMBER } from '../../sensor/index.js';

export function ringkasan(el) {
  const s = getSesi();
  if (!s || !s.selesai) { location.replace('#/beranda'); return undefined; }

  // Ambil pembanding "kemarin" SEBELUM sesi ini disimpan.
  const kemarin = getRiwayatSudut(PASIEN_APP_ID, s.latihan).filter((x) => x.tanggal < hariIni() && !x.meragukan).at(-1);
  const sudutMaks = Math.round(s.counter.maxSesi);
  const repTotal = totalRepetisi(s);
  const repTarget = s.setTotal * s.repetisi;
  const setTercapai = s.repPerSet.filter((n) => n >= s.repetisi).length;

  if (!s.tersimpan) {
    s.tersimpan = simpanSesi({
      latihan: s.latihan, waktu: s.selesaiJam, mulai: s.mulai,
      setSelesai: setTercapai, setTotal: s.setTotal, repetisi: repTotal, repTarget,
      sudutMaks, target: s.target, nyeri: s.nyeri?.skala ?? null, nyeriWaktu: s.nyeri?.waktu ?? null,
      dihentikan: s.dihentikan,
      // Untuk baris "Data alat terakhir" di dashboard (C5 review fisioterapis).
      alat: SUMBER[sensor.kind]?.label ?? null, kalibrasi: !!sensor.getStatus().calibrated,
      // D review fisioterapis: ekstensi (kaki paling lurus) + gerakan yang tidak dihitung.
      sudutLurus: Number.isFinite(s.counter.minSesi) ? Math.max(0, Math.round(s.counter.minSesi)) : null,
      terlaluCepat: s.terlaluCepat ?? 0, kurangDalam: s.kurangDalam ?? 0,
    });
  }

  let banding = '';
  if (kemarin) {
    const d = sudutMaks - kemarin.sudutMaks;
    if (d > 0) banding = `<div class="inline-flex items-center gap-1.5 bg-st-green-bg border border-st-green-line px-3.5 py-1.5 rounded-full">${ikon('arrow_upward', 'text-st-green text-[18px]')}<span class="text-label-md text-st-green">${d}° lebih jauh dari kemarin (${kemarin.sudutMaks}°)</span></div>`;
    else if (d === 0) banding = `<div class="inline-flex items-center gap-1.5 bg-surface-container-low px-3.5 py-1.5 rounded-full"><span class="text-label-md text-muted">Sama dengan kemarin (${kemarin.sudutMaks}°)</span></div>`;
    else banding = `<div class="inline-flex items-center gap-1.5 bg-surface-container-low px-3.5 py-1.5 rounded-full"><span class="text-label-md text-muted">${-d}° di bawah kemarin (${kemarin.sudutMaks}°). Tidak apa-apa, tiap hari bisa beda.</span></div>`;
  }

  const persen = Math.min(100, Math.round((sudutMaks / s.target) * 100));
  // Berhenti karena nyeri tinggi: yang utama keselamatan, bukan progres.
  const pita = s.nyeri ? pitaNyeri(s.nyeri.skala) : null;
  const nyeriTinggi = s.dihentikan && pita?.level === 'tinggi';
  const judul = s.dihentikan ? 'Sesi dihentikan' : 'Sesi selesai';
  const sub = s.dihentikan
    ? `${LATIHAN[s.latihan].nama} · berhenti di set ${s.setKe} · ${s.selesaiJam}`
    : `${LATIHAN[s.latihan].nama} · ${s.setTotal} set selesai · ${s.selesaiJam}`;

  const kepala = `<section class="flex flex-col items-center text-center pt-2">
        <div class="w-14 h-14 rounded-full ${nyeriTinggi ? 'bg-st-red' : s.dihentikan ? 'bg-st-amber' : 'bg-st-green'} flex items-center justify-center mb-3">${ikon(nyeriTinggi ? 'healing' : s.dihentikan ? 'pause' : 'check', 'text-white text-[32px]')}</div>
        <h2 class="text-headline-lg text-[#1F2937] tracking-tight">${judul}</h2>
        <p class="text-body-lg text-muted mt-1">${esc(sub)}</p>
      </section>`;
  const terkirim = (teks) => `<section class="flex items-center gap-3 py-1">
        <div class="w-10 h-10 rounded-full bg-st-blue-bg flex items-center justify-center shrink-0">${ikon('send', 'text-st-blue text-[20px]')}</div>
        <p class="text-body-lg text-muted leading-tight">${teks}</p>
      </section>`;
  const fisio = `<span class="text-body-lg-bold text-[#1F2937]">Fisioterapis ${esc(FISIOTERAPIS.nama)}</span>`;

  if (nyeriTinggi) {
    el.innerHTML = `${headerStack('Ringkasan sesi')}
    <main class="w-full max-w-[600px] mx-auto px-margin pt-header-stack pb-10 flex flex-col gap-6">
      ${kepala}
      <section class="rounded-xl bg-st-red-bg p-5 flex flex-col gap-3" role="status">
        <div class="flex items-center justify-between gap-3">
          <p class="text-headline-md text-st-red">Nyeri ${s.nyeri.skala} / 10</p>
          <span class="text-label-md text-on-error-container">dilaporkan ${esc(s.nyeri.waktu)}</span>
        </div>
        <div><p class="text-body-lg-bold text-on-error-container">Yang bisa dilakukan sekarang</p>
          <p class="text-body-lg text-on-error-container mt-0.5">${esc(pita.protokol)}</p></div>
      </section>
      ${terkirim(`${fisio} sudah diberi tahu dan akan menghubungi kalau perlu.`)}
      <dl class="flex flex-col border-t border-[#EDF0F3]">
        <div class="flex justify-between py-3 border-b border-[#EDF0F3]"><dt class="text-body-lg text-muted">Sudut maksimal</dt><dd class="text-body-lg-bold text-[#1F2937] tabular-nums">${sudutMaks}°</dd></div>
        <div class="flex justify-between py-3 border-b border-[#EDF0F3]"><dt class="text-body-lg text-muted">Repetisi</dt><dd class="text-body-lg-bold text-[#1F2937] tabular-nums">${repTotal} / ${repTarget}</dd></div>
      </dl>
      <div class="pt-2">${tombolUtama('Selesai', 'data-act="selesai"')}</div>
    </main>`;
  } else {
  el.innerHTML = `${headerStack('Ringkasan sesi')}
    <main class="w-full max-w-[600px] mx-auto px-margin pt-header-stack pb-10 flex flex-col gap-6">
      ${kepala}
      <section class="flex flex-col items-center text-center">
        <span class="text-body-lg-bold text-[#1F2937]">Sudut maksimal</span>
        <span class="my-2 text-[64px] leading-[68px] font-bold text-primary-container tracking-tight tabular-nums">${sudutMaks}°</span>
        <div class="mb-6">${banding}</div>
        <div class="w-full flex flex-col gap-2">
          <div class="w-full bg-[#EDF0F3] h-2.5 rounded-full overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="${s.target}" aria-valuenow="${sudutMaks}" aria-label="Sudut maksimal dibanding target">
            <div class="bg-primary-container h-full rounded-full" style="width:${persen}%"></div></div>
          <div class="flex justify-between text-label-md text-muted"><span>0°</span><span>Target ${s.target}°</span></div>
        </div>
      </section>
      <section class="flex items-center justify-between py-2">
        <div class="flex-1 flex flex-col items-center text-center pr-4">
          <span class="text-body-md text-muted">Repetisi</span>
          <span class="my-1 text-[26px] leading-[32px] font-bold text-[#1F2937] tabular-nums">${repTotal} / ${repTarget}</span>
          <span class="inline-flex items-center gap-1 text-label-md ${setTercapai === s.setTotal ? 'text-st-green' : 'text-muted'}">${setTercapai === s.setTotal ? ikon('task_alt', 'text-[18px]') : ''}${setTercapai} dari ${s.setTotal} set tercapai</span>
        </div>
        <div class="w-px h-14 bg-[#EDF0F3] shrink-0"></div>
        <div class="flex-1 flex flex-col items-center text-center pl-4">
          <span class="text-body-md text-muted">Nyeri</span>
          <span class="my-1 text-[26px] leading-[32px] font-bold text-[#1F2937]">${s.nyeri ? `${s.nyeri.skala} / 10` : '–'}</span>
          <span class="text-label-md text-muted">${s.nyeri ? `dilaporkan ${esc(s.nyeri.waktu)}` : 'tidak ada laporan'}</span>
        </div>
      </section>
      ${terkirim(`Hasil ini sudah otomatis terkirim ke ${fisio}.`)}
      <div class="pt-2">${tombolUtama('Selesai', 'data-act="selesai"')}</div>
    </main>`;
  }

  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-act="selesai"]')) { hapusSesi(); location.hash = '/beranda'; }
  });
  return undefined;
}
