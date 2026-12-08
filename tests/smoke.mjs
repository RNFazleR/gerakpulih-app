// Tes cepat tanpa browser: penghitung repetisi, parser sensor, aturan status,
// simpan program, dan render semua layar di jsdom.
//   npm install --no-save jsdom
//   node tests/smoke.mjs .
import { JSDOM } from 'jsdom';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || '.');
const imp = (p) => import(pathToFileURL(resolve(root, p)).href);

// ---------- lingkungan browser palsu ----------
const dom = new JSDOM('<!doctype html><body><div id="app"></div></body>', { url: 'http://localhost/pasien/', pretendToBeVisual: true });
const g = globalThis;
for (const k of ['window', 'document', 'localStorage', 'location', 'HTMLElement', 'Event', 'CustomEvent', 'Node']) {
  Object.defineProperty(g, k, { value: dom.window[k], configurable: true, writable: true });
}
Object.defineProperty(g, 'navigator', { value: dom.window.navigator, configurable: true });
dom.window.confirm = () => true;
g.confirm = () => true;
dom.window.scrollTo = () => {};

let gagal = 0, lulus = 0;
function cek(nama, kondisi, info = '') {
  if (kondisi) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const div = () => { const d = document.createElement('div'); document.body.appendChild(d); return d; };

// ---------- parser ----------
console.log('parser sensor');
const { parseLine } = await imp('src/sensor/protocol.js');
const a = parseLine('paha:-3.12,betis:-70.45,lutut:67.33');
cek('format plotter', a.paha === -3.12 && a.betis === -70.45 && a.lutut === 67.33, JSON.stringify(a));
const b = parseLine('a=67.3;r=6;b=80;ev=nyeri');
cek('format ringkas', b.lutut === 67.3 && b.rep === 6 && b.bat === 80 && b.ev === 'nyeri', JSON.stringify(b));
cek('info kalibrasi', parseLine('>> Kalibrasi selesai').ev === 'kal-ok');
cek('info plotter off', parseLine('>> Format plotter OFF').ev === 'plotter-off');
cek('baris kosong / sampah', parseLine('') === null && parseLine('halo dunia') === null);

// ---------- penghitung repetisi ----------
console.log('penghitung repetisi');
const { createRepCounter } = await imp('src/logic/repCounter.js');
function gerak(counter, puncak, durasiMs, t0) {
  const ev = [];
  const n = Math.round(durasiMs / 50);
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    const v = 2 + Math.sin(Math.PI * x) * (puncak - 2);
    const e = counter.push(v, t0 + i * 50);
    if (e) ev.push(e.type);
  }
  counter.push(2, t0 + durasiMs + 100);
  return ev;
}
const rc = createRepCounter({ target: 90 });
let t = 0;
for (let i = 0; i < 10; i++) { gerak(rc, 93, 4000, t); t += 5000; }
cek('10 gerakan normal = 10 repetisi', rc.count === 10, `count=${rc.count}`);
cek('sudut maks tercatat', Math.round(rc.maxSesi) === 93, `max=${rc.maxSesi}`);
const evCepat = gerak(rc, 93, 900, t); t += 2000;
cek('terlalu cepat tidak dihitung', evCepat.includes('terlalu-cepat') && rc.count === 10, evCepat.join());
const evDangkal = gerak(rc, 70, 4000, t);
cek('kurang dalam tidak dihitung', evDangkal.includes('kurang-dalam') && rc.count === 10, evDangkal.join());

// ---------- aturan status ----------
console.log('aturan status dashboard');
const data = await imp('src/data/pasienData.js');
const { urutkanPasien } = await imp('src/logic/rules.js');
const store = await imp('src/lib/store.js');
store.resetDemo();
const list = urutkanPasien(data.getPasienList());
const st = Object.fromEntries(list.map((p) => [p.id, p.status]));
cek('Pak Budi perlu dihubungi', st.budi === 'hubungi');
cek('Bu Sari & Pak Agus perhatian', st.sari === 'perhatian' && st.agus === 'perhatian');
cek('Pak Hendra siap naik program', st.hendra === 'siap', list.find((p) => p.id === 'hendra').alasan);
cek('Rina, Dwi, Maya sesuai', ['rina', 'dwi', 'maya'].every((id) => st[id] === 'sesuai'));
cek('urutan: Budi paling atas', list[0].id === 'budi' && list[3].id === 'hendra');
cek('alasan Budi "3 hari tidak latihan"', list[0].alasan === '3 hari tidak latihan', list[0].alasan);

// ---------- simpan program ----------
console.log('simpan program');
const prog = data.getProgram('hendra').map((x) => ({ ...x }));
prog[0].target = 100;
const { perubahan } = data.simpanProgram('hendra', prog);
cek('target heel slide jadi 100', data.getProgram('hendra')[0].target === 100);
cek('teks banner', data.teksPerubahan(perubahan) === 'Target heel slide naik dari 90° ke 100°.', data.teksPerubahan(perubahan));
cek('banner program baru belum dilihat', store.getState().programBaru.hendra?.dilihat === false);
cek('Pak Hendra jadi sesuai program setelah target naik', data.getPasien('hendra').status === 'sesuai');

// ---------- render layar ----------
console.log('render layar app pasien');
const { beranda } = await imp('src/pasien/screens/beranda.js');
const { pasang } = await imp('src/pasien/screens/pasang.js');
const { sesi } = await imp('src/pasien/screens/sesi.js');
const { nyeri } = await imp('src/pasien/screens/nyeri.js');
const { ringkasan } = await imp('src/pasien/screens/ringkasan.js');
const { riwayat } = await imp('src/pasien/screens/riwayat.js');
const sesiState = await imp('src/pasien/sesiState.js');
const { sensor } = await imp('src/sensor/index.js');
await sensor.pakai('mock');

let el = div(); const offB = beranda(el);
cek('Beranda: sapaan', el.textContent.includes('Halo, Pak Hendra'));
cek('Beranda: banner program baru', el.textContent.includes('Target heel slide naik dari 90° ke 100°'));
cek('Beranda: target 100° di daftar', el.textContent.includes('3 × 10 · target 100°'));
offB?.();

el = div(); const offP = pasang(el);
cek('Pasang Alat: tombol kalibrasi mati sebelum strap ditandai', el.querySelector('[data-act="kalibrasi"]')?.disabled === true);
el.querySelector('[data-act="paha"]').click(); el.querySelector('[data-act="betis"]').click();
cek('Pasang Alat: tombol kalibrasi aktif setelah strap ditandai', el.querySelector('[data-act="kalibrasi"]')?.disabled === false);
cek('Pasang Alat: belum ada tombol Lanjut', !el.querySelector('[data-act="lanjut"]'));
offP?.();

const s = sesiState.mulaiSesi(data.getProgram('hendra')[0]);
el = div(); const offS = sesi(el);
cek('Sesi: judul set', el.textContent.includes('Heel slide · set 1 dari 3'));
cek('Sesi: hitungan 0 / 10', el.querySelector('[data-rep]').textContent === '0 / 10');
window.dispatchEvent(new Event('gp:tambah-rep'));
cek('Sesi: +1 repetisi dari panel demo', el.querySelector('[data-rep]').textContent === '1 / 10');
window.dispatchEvent(new Event('gp:selesai-set'));
cek('Sesi: set 1 selesai -> istirahat', s.istirahat === true && s.repPerSet[0] === 10);
el.querySelector('[data-act="set-berikut"]').click();
cek('Sesi: lanjut set 2', el.textContent.includes('set 2 dari 3'));
offS?.();

el = div(); nyeri(el);
el.querySelector('[data-skala="3"]').click();
cek('Lapor Nyeri: skala 3 = Respons Normal', el.textContent.includes('Respons Normal'));
el.querySelector('[data-skala="7"]').click();
cek('Lapor Nyeri: skala 7 = sebaiknya berhenti', el.textContent.includes('Sebaiknya berhenti dulu.') && !!el.querySelector('[data-act="berhenti"]'));
el.querySelector('[data-act="berhenti"]').click();
cek('Lapor Nyeri: berhenti mengakhiri sesi', s.selesai && s.dihentikan && s.nyeri.skala === 7);

el = div(); ringkasan(el);
cek('Ringkasan: sesi dihentikan', el.textContent.includes('Sesi dihentikan'));
cek('Ringkasan: nyeri 7 / 10', el.textContent.includes('7 / 10'));
cek('Ringkasan: tersimpan ke store', store.getState().sesi.length === 1 && store.getState().nyeri.length === 1);

el = div(); const offR = riwayat(el);
cek('Riwayat: ada baris Hari ini', el.textContent.includes('Hari ini'));
offR?.();

console.log('render layar dashboard');
const { daftar } = await imp('src/dashboard/screens/daftar.js');
const { detail } = await imp('src/dashboard/screens/detail.js');
const { aturProgram } = await imp('src/dashboard/screens/aturProgram.js');
const { tersimpan } = await imp('src/dashboard/screens/tersimpan.js');

el = div(); const offD = daftar(el);
cek('Daftar: 7 baris pasien', el.querySelectorAll('tbody tr[data-id]').length === 7);
cek('Daftar: Pak Hendra latihan hari ini', el.querySelector('tr[data-id="hendra"]').textContent.includes('Hari ini'));
offD?.();

el = div(); const offDt = detail(el, { id: 'hendra' });
cek('Detail: saran sistem', el.textContent.includes('Saran sistem'));
cek('Detail: nyeri 7/10 dari app muncul', el.textContent.includes('7 / 10'));
cek('Detail: grafik', !!el.querySelector('svg[role="img"]'));
offDt?.();
el = div(); detail(el, { id: 'sari' });
cek('Detail pasien lain (data generate) jalan', el.textContent.includes('Bu Sari'));

el = div(); aturProgram(el, { id: 'hendra' });
const inp = el.querySelector('input[data-i="0"][data-f="set"]');
inp.value = '9'; inp.dispatchEvent(new Event('input', { bubbles: true }));
cek('Atur Program: nilai di luar rentang ditolak', el.textContent.includes('Harus 1–5') && el.querySelector('[data-act="simpan"]').disabled);
const inp2 = el.querySelector('input[data-i="0"][data-f="set"]');
inp2.value = '4'; inp2.dispatchEvent(new Event('input', { bubbles: true }));
cek('Atur Program: nilai valid diterima', !el.querySelector('[data-act="simpan"]').disabled);
el.querySelector('[data-act="simpan"]').click();
cek('Atur Program: tersimpan', data.getProgram('hendra')[0].set === 4);

el = div(); tersimpan(el, { id: 'hendra' });
cek('Program Tersimpan: pesan', el.textContent.includes('Program tersimpan dan dikirim'));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
