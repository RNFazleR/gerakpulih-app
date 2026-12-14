// Layar Sesi Latihan (T14): gauge sudut, hitungan repetisi otomatis, feedback, Nyeri & Jeda.
// Repetisi dihitung dari aliran sudut sensor (logic/repCounter.js).
import { ikon, gauge, setGauge, kotakPesan } from '../../components/pasien.js';
import { esc } from '../../lib/util.js';
import { LATIHAN } from '../../data/dummy.js';
import { sensor } from '../../sensor/index.js';
import { getSesi, tutupSet, lanjutSetBerikutnya, akhiriSesi } from '../sesiState.js';
import { ucapkan, angkaKata, suaraAktif, suaraDidukung, setSuara } from '../../lib/suara.js';

const ISTIRAHAT_DETIK = 10;
// Getar di HP (bukan di alat: alat tidak punya motor getar, umpan baliknya LED oranye & buzzer).
const getar = (pola) => { try { navigator.vibrate?.(pola); } catch { /* tidak didukung */ } };

export function sesi(el) {
  const s = getSesi();
  if (!s || s.selesai) { location.replace('#/beranda'); return undefined; }
  const nama = LATIHAN[s.latihan].nama;
  // Dianggap tersambung dulu, supaya kalau ternyata putus, pesan "Sensor terputus" langsung muncul.
  let status = { ...sensor.getStatus(), connected: true };
  let timerIstirahat = null, sisa = 0;
  let pesan = s.dijeda ? pesanJeda() : { nada: 'netral', ikonNama: 'info', judul: 'Mulai tekuk lutut perlahan', sub: `Tekuk sampai ${s.target}°, lalu luruskan lagi.` };

  function pesanJeda() { return { nada: 'netral', ikonNama: 'pause_circle', judul: 'Latihan dijeda', sub: 'Tekan Lanjut saat siap melanjutkan.' }; }

  el.innerHTML = `<main class="w-full max-w-[600px] mx-auto px-margin pt-safe pb-10">
    <div class="flex items-center justify-between pt-3 gap-2">
      <button type="button" data-act="akhiri" class="min-h-[44px] -ml-2 px-2 flex items-center gap-1 text-label-md text-muted">${ikon('close', 'text-[22px]')}Akhiri</button>
      <div data-status class="flex items-center gap-2 text-label-md"></div>
      <button type="button" data-act="suara" class="min-h-[44px] min-w-[44px] flex items-center justify-center text-muted ${suaraDidukung() ? '' : 'invisible'}"></button>
    </div>
    <div class="flex items-start justify-between gap-4 pt-2">
      <div class="flex flex-col min-w-0"><p data-judul class="text-body-lg-bold text-on-surface truncate"></p>
        <p class="text-body-lg text-muted">Tekuk lutut sampai ${s.target}°</p></div>
      <div class="flex flex-col items-end shrink-0"><p data-rep class="text-headline-lg text-on-surface leading-none tabular-nums" aria-live="polite"></p>
        <p class="text-body-md mt-1 text-muted">repetisi</p></div>
    </div>
    <div class="py-4">${gauge(s.target)}</div>
    <div data-pesan></div>
    <p class="text-body-lg text-center px-2 text-muted mt-5">Repetisi dihitung otomatis dari gerakan — tidak perlu menekan apa pun.</p>
    <div class="grid grid-cols-2 gap-4 w-full mt-5">
      <button type="button" data-act="nyeri" class="h-[72px] w-full rounded-xl bg-error text-on-error text-button-primary flex items-center justify-center gap-2.5 active:opacity-90">${ikon('warning', 'text-[26px]')}<span>Nyeri</span></button>
      <button type="button" data-act="jeda" class="h-[72px] w-full rounded-xl bg-white text-on-surface text-button-primary shadow-sm border border-surface-variant flex items-center justify-center gap-2.5 active:bg-surface-container-low"></button>
    </div></main>`;

  const $ = (sel) => el.querySelector(sel);

  function gambarHeader() {
    $('[data-judul]').textContent = `${nama} · set ${s.setKe} dari ${s.setTotal}`;
    const n = s.istirahat ? s.repetisi : s.counter.count;
    $('[data-rep]').textContent = `${n} / ${s.repetisi}`;
  }
  function gambarPesan() { $('[data-pesan]').innerHTML = kotakPesan(pesan); }
  function gambarJeda() {
    $('[data-act="jeda"]').innerHTML = s.dijeda ? `${ikon('play_arrow', 'text-[26px]')}<span>Lanjut</span>` : `${ikon('pause', 'text-[26px]')}<span>Jeda</span>`;
  }
  function gambarSuara() {
    const on = suaraAktif();
    const b = $('[data-act="suara"]');
    b.innerHTML = ikon(on ? 'volume_up' : 'volume_off', 'text-[26px]');
    b.setAttribute('aria-label', on ? 'Matikan panduan suara' : 'Nyalakan panduan suara');
    b.setAttribute('aria-pressed', String(on));
  }
  function gambarStatus() {
    const ok = status.connected;
    $('[data-status]').innerHTML = `<span class="w-2 h-2 rounded-full ${ok ? 'bg-st-green' : 'bg-st-red'}"></span>
      <span class="${ok ? 'text-st-green' : 'text-st-red'}">${ok ? 'Tersambung' : 'Terputus'}</span>
      ${ok && status.battery != null ? `<span class="text-muted">· ${esc(status.battery)}%</span>` : ''}`;
  }
  const setPesan = (p) => { pesan = p; gambarPesan(); };

  // ---------- alur set ----------
  function selesaiSet() {
    const terakhir = tutupSet(s);
    getar(400);
    gambarHeader();
    if (terakhir) {
      akhiriSesi();
      setPesan({ nada: 'hijau', ikonNama: 'task_alt', judul: 'Semua set selesai', sub: 'Hebat! Membuka ringkasan sesi…' });
      ucapkan('Semua set selesai. Hebat!');
      setTimeout(() => { location.hash = '/ringkasan'; }, 1500);
      return;
    }
    s.istirahat = true;
    sisa = ISTIRAHAT_DETIK;
    ucapkan(`Set ${angkaKata(s.setKe)} selesai. Istirahat sebentar.`);
    const gambarIstirahat = () => setPesan({
      nada: 'hijau', ikonNama: 'task_alt', judul: `Set ${s.setKe} selesai · lampu oranye alat menyala panjang`,
      sub: `Istirahat sebentar. Set ${s.setKe + 1} mulai dalam ${sisa} detik.`,
      aksi: `<button type="button" data-act="set-berikut" class="self-start mt-3 min-h-[48px] px-4 rounded-lg bg-white border border-st-green-line text-st-green text-label-md">Mulai set ${s.setKe + 1} sekarang</button>`,
    });
    gambarIstirahat();
    timerIstirahat = setInterval(() => {
      if (s.dijeda) return;
      sisa -= 1;
      if (sisa <= 0) mulaiSetBerikut(); else gambarIstirahat();
    }, 1000);
  }

  function mulaiSetBerikut() {
    clearInterval(timerIstirahat);
    lanjutSetBerikutnya(s);
    gambarHeader();
    setPesan({ nada: 'netral', ikonNama: 'play_circle', judul: `Set ${s.setKe} dimulai`, sub: `Tekuk sampai ${s.target}°, lalu luruskan lagi.` });
    ucapkan(`Set ${angkaKata(s.setKe)}. Mulai.`);
  }

  // ---------- event dari penghitung repetisi ----------
  function tanganiEvent(ev) {
    switch (ev.type) {
      case 'mulai':
        setPesan({ nada: 'amber', ikonNama: 'info', judul: 'Tekuk sedikit lagi', sub: 'Lampu oranye alat berkedip saat target tercapai' });
        break;
      case 'target':
        getar(150);
        setPesan({ nada: 'hijau', ikonNama: 'lightbulb', judul: 'Target tercapai', sub: 'Lampu oranye berkedip 3× · luruskan kaki perlahan' });
        break;
      case 'rep':
        gambarHeader();
        setPesan({ nada: 'hijau', ikonNama: 'check_circle', judul: `Bagus! Repetisi ke-${ev.count}`, sub: ev.manual ? 'Ditambah dari panel Demo' : `Puncak ${Math.round(ev.puncak)}°` });
        ucapkan(angkaKata(ev.count));
        if (ev.count >= s.repetisi) selesaiSet();
        break;
      case 'terlalu-cepat':
        s.terlaluCepat += 1;
        getar([80, 80, 80]);
        setPesan({ nada: 'amber', ikonNama: 'speed', judul: 'Terlalu cepat', sub: 'Gerakkan lebih pelan, sekitar 2 detik naik. Repetisi ini tidak dihitung.' });
        ucapkan('Terlalu cepat. Pelan-pelan saja.');
        break;
      case 'kurang-dalam':
        s.kurangDalam += 1;
        setPesan({ nada: 'amber', ikonNama: 'info', judul: 'Kurang dalam', sub: `Puncak ${Math.round(ev.puncak)}°, tekuk sampai ${s.target}°. Repetisi ini tidak dihitung.` });
        ucapkan('Tekuk sedikit lagi.');
        break;
      default:
    }
  }

  const bolehHitung = () => !s.dijeda && !s.istirahat && !s.selesai && status.connected;

  const offSample = sensor.onSample((smp) => {
    if (typeof smp.lutut !== 'number') return;
    setGauge(el, smp.lutut);
    if (!bolehHitung()) return;
    const ev = s.counter.push(smp.lutut, smp.t);
    if (ev) tanganiEvent(ev);
  });

  const offStatus = sensor.onStatus((st) => {
    const putus = status.connected && !st.connected;
    const balik = !status.connected && st.connected;
    status = st;
    gambarStatus();
    if (putus) {
      setPesan({ nada: 'merah', ikonNama: 'sensors_off', judul: 'Sensor terputus', sub: 'Dekatkan alat ke HP. Repetisi berhenti dihitung sampai tersambung lagi.',
        aksi: '<button type="button" data-act="sambung" class="self-start mt-3 min-h-[48px] px-4 rounded-lg bg-white border border-st-red-line text-st-red text-label-md">Sambungkan lagi</button>' });
      ucapkan('Sensor terputus.');
      getar([200, 100, 200]);
    } else if (balik && !s.selesai) {
      setPesan({ nada: 'netral', ikonNama: 'sensors', judul: 'Tersambung lagi', sub: `Lanjutkan, tekuk sampai ${s.target}°.` });
    }
  });

  // ---------- tombol ----------
  el.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'nyeri') { s.dijeda = true; location.hash = '/nyeri'; }
    if (act === 'jeda') {
      s.dijeda = !s.dijeda;
      gambarJeda();
      setPesan(s.dijeda ? pesanJeda() : { nada: 'netral', ikonNama: 'play_circle', judul: 'Lanjut latihan', sub: `Tekuk sampai ${s.target}°, lalu luruskan lagi.` });
    }
    if (act === 'set-berikut') mulaiSetBerikut();
    if (act === 'sambung') { try { await sensor.sambungUlang(); } catch (err) { setPesan({ ...pesan, sub: err.message }); } }
    if (act === 'suara') { setSuara(!suaraAktif()); gambarSuara(); }
    if (act === 'akhiri' && confirm('Akhiri sesi sekarang? Repetisi yang sudah dihitung tetap disimpan.')) {
      akhiriSesi({ dihentikan: true });
      location.hash = '/ringkasan';
    }
  });

  // ---------- tombol panel Demo ----------
  const onTambah = () => { if (!s.istirahat && !s.selesai) tanganiEvent(s.counter.tambah()); };
  const onSelesaiSet = () => {
    if (s.istirahat || s.selesai) return;
    while (s.counter.count < s.repetisi - 1) s.counter.tambah();
    tanganiEvent(s.counter.tambah());
  };
  window.addEventListener('gp:tambah-rep', onTambah);
  window.addEventListener('gp:selesai-set', onSelesaiSet);

  gambarHeader(); gambarPesan(); gambarJeda(); gambarSuara(); gambarStatus();
  if (s.istirahat) mulaiSetBerikut(); // kembali dari Lapor Nyeri saat jeda antar set

  return () => {
    offSample(); offStatus(); clearInterval(timerIstirahat);
    window.removeEventListener('gp:tambah-rep', onTambah);
    window.removeEventListener('gp:selesai-set', onSelesaiSet);
  };
}
